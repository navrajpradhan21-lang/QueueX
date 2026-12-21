
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Loader2,
  Store,
  BriefcaseBusiness,
} from "lucide-react";

import { businessApi, serviceApi, authApi, queueApi } from "@/lib/api";
import socket from "@/lib/socket";
import QueueManagement from "@/components/business/QueueManagement";
import ServiceManagement from "@/components/business/ServiceManagement";

const initialForm = {
  name: "",
  description: "",
  duration: "",
  price: "",
};

export default function Business() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("overview");

  // Business state
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusiness, setSelectedBusiness] = useState("");
  const [loading, setLoading] = useState(true);
  const [businessError, setBusinessError] = useState("");

  // Service state
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // Queue state 
  const [queueService, setQueueService] = useState("");
  const [queueDate, setQueueDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [queueSaving, setQueueSaving] = useState(false);
  const [queueMessage, setQueueMessage] = useState("");

  const [MyQueues, setMyQueues] = useState([]);
  const [queuesLoading, setQueuesLoading] = useState(false);
  const [queuesError, setQueuesError] = useState("");
  const [queueActionLoading, setQueueActionLoading] = useState("");
  const [queueActionMessages, setQueueActionMessages] = useState({});

  // Delete state
  const [deletingService, setDeletingService] = useState("");

  // Fetch owner's businesses
  useEffect(() => {
    const loadBusinesses = async () => {
      try {
        setLoading(true);
        setBusinessError("");

        const response = await businessApi.getMyBusinesses();
        const businessList = response.businesses || [];

        setBusinesses(businessList);

        if (businessList.length > 0) {
          setSelectedBusiness(businessList[0]._id);
        }
      } catch (err) {
        setBusinessError(
          err.message || "Failed to load your businesses."
        );
      } finally {
        setLoading(false);
      }
    };

    loadBusinesses();
  }, []);



  // Fetch services whenever selected business changes
  useEffect(() => {
    if (!selectedBusiness) {
      setServices([]);
      return;
    }

    let cancelled = false;

    const loadServices = async () => {
      try {
        setServicesLoading(true);
        setServices([]);
        setError("");

        const response = await serviceApi.getBybusiness(
          selectedBusiness
        );

        if (!cancelled) {
          setServices(response.services || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load services.");
        }
      } finally {
        if (!cancelled) {
          setServicesLoading(false);
        }
      }
    };

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [selectedBusiness]);

  // Reset service form
  const resetForm = () => {
    setForm(initialForm);
    setEditingService(null);
    setShowForm(false);
    setError("");
  };

  // Open edit form
  const handleEdit = (service) => {
    setEditingService(service);

    setForm({
      name: service.name || "",
      description: service.description || "",
      duration: String(service.duration ?? ""),
      price: String(service.price ?? ""),
    });

    setShowForm(true);
    setError("");
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create or update service
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter a service name.");
      return;
    }

    const duration = Number(form.duration);
    const price = Number(form.price);

    if (!Number.isInteger(duration) || duration < 5) {
      setError("Duration must be at least 5 minutes.");
      return;
    }

    if (
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid non-negative price.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      duration,
      price,
    };

    try {
      setSaving(true);

      if (editingService) {
        await serviceApi.update(
          selectedBusiness,
          editingService._id,
          payload
        );
      } else {
        await serviceApi.create(selectedBusiness, payload);
      }

      const response = await serviceApi.getBybusiness(
        selectedBusiness
      );

      setServices(response.services || []);
      resetForm();
    } catch (err) {
      setError(err.message || "Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  // Delete service
  const handleDelete = async (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    try {
      setDeletingService(serviceId);
      setError("");

      await serviceApi.remove(selectedBusiness, serviceId);

      setServices((prev) =>
        prev.filter((service) => service._id !== serviceId)
      );
    } catch (err) {
      setError(err.message || "Failed to delete service.");
    } finally {
      setDeletingService("");
    }
  };


  // Create Queue handler 
  const handleCreateQueue = async (e) => {
    e.preventDefault();

    if (!selectedBusiness) {
      setQueueMessage("Please select a business.");
      return;
    }
    if (!queueService) {
      setQueueMessage("Please select a service.");
      return;
    }
    if (!queueDate) {
      setQueueMessage("Please select a queue date ");
      return;
    }


    try {
      setQueueSaving(true);
      setQueueMessage("");

      const response = await queueApi.create({
        businessId: selectedBusiness,
        serviceId: queueService,
        dateKey: queueDate,
      });

      setQueueMessage(response.message || "Queue created successfully");
      setQueueService("");
      await fetchMyQueues();

    } catch (error) {
      setQueueMessage(
        error.message || "Failed to create a queue."
      );
    } finally {
      setQueueSaving(false);
    }
  };

  // Getting all the queues own by owner 
  const fetchMyQueues = useCallback(async () => {
    if (!selectedBusiness) return;
    try {
      setQueuesLoading(true);
      setQueuesError("");

      const response = await queueApi.getMyQueues(selectedBusiness);
      setMyQueues(response.queues || []);

    } catch (error) {
      setQueuesError(error.message || "Failed to load queues");
    } finally {
      setQueuesLoading(false);
    }
  }, [selectedBusiness]);

  useEffect(() => {
    fetchMyQueues();
  }, [fetchMyQueues]);

  // Subscribe to the owner's queues and refresh when a customer joins.
  const queueIdsKey = MyQueues.map((queue) => queue._id).join(",");
  useEffect(() => {
    if (!selectedBusiness) return;

    const queueIds = queueIdsKey ? queueIdsKey.split(",") : [];
    const subscribeToQueues = () => {
      queueIds.forEach((queueId) => {
        socket.emit("queue:subscribe", { queueId });
      });
    };
    const handleQueueUpdate = ({ queueId } = {}) => {
      if (queueIds.includes(String(queueId))) {
        fetchMyQueues();
      }
    };

    socket.on("connect", subscribeToQueues);
    socket.on("queue:updated", handleQueueUpdate);

    if (socket.connected) {
      subscribeToQueues();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", subscribeToQueues);
      socket.off("queue:updated", handleQueueUpdate);
      if (socket.connected) {
        queueIds.forEach((queueId) => {
          socket.emit("queue:unsubscribe", { queueId });
        });
      }
    };
  }, [selectedBusiness, queueIdsKey, fetchMyQueues]);

  useEffect(() => () => socket.disconnect(), []);

  // -------------
  const handleQueueAction = async (queueId, action) => {
    try {
      setQueueActionLoading(`${queueId}-${action}`);
      setQueueActionMessages((messages) => ({
        ...messages,
        [queueId]: "",
      }));

      let response;

      switch (action) {
        case "pause":
          response = await queueApi.pause(queueId);
          break;

        case "resume":
          response = await queueApi.resume(queueId);
          break;

        case "callNext":
          response = await queueApi.callNext(queueId);
          break;

        case "complete":
          response = await queueApi.complete(queueId);
          break;

        default:
          throw new Error("Invalid queue action");

      }

      setQueueActionMessages((messages) => ({
        ...messages,
        [queueId]: response.message || "Queue updated successfully",
      }));

      // Refresh the dashboard with latest queue information.
      await fetchMyQueues();
    } catch (error) {
      setQueueActionMessages((messages) => ({
        ...messages,
        [queueId]: error.message || "Queue action failed",
      }));
    } finally {
      setQueueActionLoading("");
    }
  };


  // Logout
  const handleLogout = async () => {
    try {
      await authApi.logout();
      navigate("/signin", { replace: true });
    } catch (err) {
      setError(err.message || "Logout failed.");
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  // Business loading error
  if (businessError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 p-6">
        <p className="text-red-600">{businessError}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
        >
          Retry
        </button>
      </div>
    );
  }

  // No business found
  if (businesses.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <div className="mb-5 rounded-2xl bg-indigo-100 p-5">
          <Store className="h-10 w-10 text-indigo-600" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          No business found
        </h1>

        <p className="mt-2 max-w-md text-slate-500">
          Create your business to start managing services and queues
          with QueueX.
        </p>

        <button
          onClick={() => navigate("/create-business")}
          className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
        >
          Create your business
        </button>
      </div>
    );
  }

  const currentBusiness = businesses.find(
    (business) => business._id === selectedBusiness
  );

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900">

      {/* Main layout */}
      <div className="flex h-full">

        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">

          {/* Logo */}
          <div className="mb-10 flex items-center gap-2">
            <div className="rounded-lg bg-indigo-600 p-2">
              <BriefcaseBusiness className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Queue<span className="text-indigo-600">X</span>
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            <button
              onClick={() => {
                document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
                setActiveSection("overview");
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${activeSection === "overview" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <LayoutDashboard size={19} />
              Overview
            </button>

            <button
              onClick={() => {
                document.getElementById("my-queues")?.scrollIntoView({ behavior: "smooth", block: "start" })
                setActiveSection("my-queues");
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${activeSection === "my-queues" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <Users size={19} />
              My Queues
            </button>

            <button
              disabled
              className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-400"
            >
              <Users size={19} />
              Customers
            </button>

            <button
              disabled
              className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-400"
            >
              <BarChart3 size={19} />
              Analytics
            </button>

            <button
              disabled
              className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-400"
            >
              <Settings size={19} />
              Settings
            </button>
          </nav>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Logout
          </button>
        </aside>

        {/* Main content */}
        <main
          onScroll={(event) => {
            const queuesSection = event.currentTarget.querySelector("#my-queues");
            if (queuesSection && queuesSection.getBoundingClientRect().top <= window.innerHeight * 0.45) {
              setActiveSection("my-queues");
            } else {
              setActiveSection("overview");
            }
          }}
          className="h-full min-w-0 flex-1 overflow-y-auto p-5 sm:p-8 lg:p-10"
        >

          {/* Header */}
          <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

            <div>
              <p className="text-sm font-medium text-indigo-600">
                BUSINESS DASHBOARD
              </p>

              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                Overview
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage your business and services.
              </p>
            </div>

            {/* Business selector */}
            <div className="flex flex-wrap items-center gap-3">
              {businesses.length > 1 && (
                <select
                  value={selectedBusiness}
                  onChange={(e) =>
                    setSelectedBusiness(e.target.value)
                  }
                  className="max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  {businesses.map((business) => (
                    <option key={business._id} value={business._id}>
                      {business.name}
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={() => navigate("/create-business")}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium transition hover:bg-slate-100"
              >
                + Add Business
              </button>
            </div>
          </header>

          {/* Business information */}
          {currentBusiness && (
            <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm text-slate-500">
                    Currently managing
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {currentBusiness.name}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {currentBusiness.category} &middot; {currentBusiness.address}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Active
                </span>
              </div>
            </section>
          )}

          <ServiceManagement
            resetForm={resetForm}
            setShowForm={setShowForm}
            showForm={showForm}
            editingService={editingService}
            saving={saving}
            form={form}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
            error={error}
            servicesLoading={servicesLoading}
            services={services}
            handleEdit={handleEdit}
            deletingService={deletingService}
            handleDelete={handleDelete}
          />
          <QueueManagement
            services={services}
            queueService={queueService}
            onQueueServiceChange={setQueueService}
            queueDate={queueDate}
            onQueueDateChange={setQueueDate}
            queueSaving={queueSaving}
            queueMessage={queueMessage}
            onCreateQueue={handleCreateQueue}
            queues={MyQueues}
            queuesLoading={queuesLoading}
            queuesError={queuesError}
            onRefresh={fetchMyQueues}
            actionLoading={queueActionLoading}
            actionMessages={queueActionMessages}
            onQueueAction={handleQueueAction}
          />
          {/* Footer */}
          <footer className="mt-8 text-center text-xs text-slate-400">
            QueueX Business Dashboard
          </footer>
        </main>
      </div>
    </div>
  );
}
