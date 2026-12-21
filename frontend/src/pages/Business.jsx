
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Clock,
  IndianRupee,
  Loader2,
  X,
  Store,
  BriefcaseBusiness,
} from "lucide-react";

import { businessApi, serviceApi, authApi, queueApi } from "@/lib/api";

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
  const fetchMyQueues = async () => {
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
  };

  // Queues Refreshed whenever the owner changes the selected business
  useEffect(() => {
    fetchMyQueues();
  }, [selectedBusiness])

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
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${activeSection === "overview" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50"}`}
            >
              <LayoutDashboard size={19} />
              Overview
            </button>

            <button
              onClick={() =>{
                document.getElementById("my-queues")?.scrollIntoView({behavior:"smooth",block:"start"})
                setActiveSection("my-queues");
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${activeSection === "my-queues" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50"}`}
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
                    {currentBusiness.category} · {currentBusiness.address}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Active
                </span>
              </div>
            </section>
          )}

          {/* Service heading */}
          <section className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">
                Your Services
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add and manage the services offered by your business.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={18} />
              Add Service
            </button>
          </section>

          {/* Service form */}
          {showForm && (
            <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingService ? "Edit Service" : "Create New Service"}
                </h3>

                <button
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Service Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Haircut"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your service..."
                    rows={3}
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Duration (minutes) *
                    </label>

                    <input
                      type="number"
                      name="duration"
                      min="5"
                      step="1"
                      value={form.duration}
                      onChange={handleChange}
                      placeholder="30"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Price (₹) *
                    </label>

                    <input
                      type="number"
                      name="price"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="200"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving && (
                      <Loader2 size={17} className="animate-spin" />
                    )}
                    {saving
                      ? "Saving..."
                      : editingService
                        ? "Update Service"
                        : "Create Service"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Service error */}
          {error && !showForm && (
            <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Services table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 px-6 py-5">
              <h3 className="font-semibold">Service List</h3>
              <p className="mt-1 text-sm text-slate-500">
                {services.length} service(s) added
              </p>
            </div>

            {servicesLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              </div>
            ) : services.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="mb-4 rounded-2xl bg-indigo-50 p-4">
                  <BriefcaseBusiness className="h-8 w-8 text-indigo-600" />
                </div>

                <h3 className="font-semibold text-slate-900">
                  No services yet
                </h3>

                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Add your first service so customers can see what
                  your business offers.
                </p>

                <button
                  onClick={() => setShowForm(true)}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={17} />
                  Add your first service
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Service
                      </th>
                      <th className="px-6 py-4 font-semibold">
                        Duration
                      </th>
                      <th className="px-6 py-4 font-semibold">
                        Price
                      </th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {services.map((service) => (
                      <tr
                        key={service._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-900">
                            {service.name}
                          </p>
                          <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                            {service.description || "No description"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className="flex items-center gap-2 text-slate-600">
                            <Clock size={15} />
                            {service.duration} min
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <IndianRupee size={15} />
                            {Number(service.price).toFixed(2)}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(service)}
                              disabled={Boolean(deletingService)}
                              title="Edit service"
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(service._id)}
                              disabled={Boolean(deletingService)}
                              title="Delete service"
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              {deletingService === service._id ? (
                                <Loader2 size={17} className="animate-spin" />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>


          {/* CREATE QUEUE SECTION  */}
          <div className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm ">
            <div className="mb-6">
              <h2 className="text-xl font-semibold texty-gray-900">Create Queue</h2>
              <p className="mt-1 text-sm text-gray-500">Create a new queue for one of your services.</p>
            </div>

            <form onSubmit={handleCreateQueue} className="space-y-5">
              {/* SERVICE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Select Service
                </label>

                <select
                  value={queueService}
                  onChange={(e) =>
                    setQueueService(e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                  required
                >
                  <option value="" disabled >Choose a service</option>
                  {services.map((service) => (
                    <option key={service._id} value={service._id}>
                      {service.name}
                    </option>
                  ))}
                </select>
                {services.length === 0 && (
                  <p className="mt-2 text-sm text-amber-600">
                    Create a service before creating a queue.
                  </p>
                )}
              </div>

              {/* DATE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Queue Date
                </label>
                <input type="date"
                  value={queueDate}
                  min={new Date().toLocaleDateString("en-CA")}
                  onChange={(e) => setQueueDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gary-300 px-4 py-3 outline-none
                focus:border-indigo-500"
                />
              </div>
              {/* MESSAGE */}
              {queueMessage && (
                <div className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
                  {queueMessage}
                </div>
              )}


              <button type="submit"
                disabled={queueSaving || services.length === 0 || !selectedBusiness}
                className="rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white transition
                 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {queueSaving ? "Creating Queue .. " : "Create Queue"}
              </button>

            </form>
          </div>



          {/* MY QUEUES */}
          <div id="my-queues" className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  My Queues
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage queues created for your business.
                </p>
              </div>

              <button
                onClick={fetchMyQueues}
                disabled={queuesLoading}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
              >
                {queuesLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {queuesError && (
              <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {queuesError}
              </p>
            )}

            {queuesLoading ? (
              <p className="py-8 text-center text-gray-500">
                Loading queues...
              </p>
            ) : MyQueues.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
                <h3 className="font-semibold text-gray-800">
                  No queues created yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Create a queue for one of your services to see it here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">

                {MyQueues.map((queue) => (
                  <div
                    key={queue._id}
                    className="rounded-xl border border-gray-200 p-5 transition hover:border-indigo-200"
                  >

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {queue.service?.name || "Unknown Service"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Queue date: {new Date(
                            `${queue.dateKey}T00:00:00`
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${queue.status === "active"
                            ? "bg-green-100 text-green-700"
                            : queue.status === "paused"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                      >
                        {queue.status}
                      </span>

                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">Waiting</p>
                        <p className="mt-1 text-xl font-semibold text-gray-900">
                          {queue.stats?.waitingCount ?? 0}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">Serving</p>
                        <p className="mt-1 text-xl font-semibold text-gray-900">
                          {queue.stats?.servingCount ?? 0}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">Completed</p>
                        <p className="mt-1 text-xl font-semibold text-gray-900">
                          {queue.stats?.completedCount ?? 0}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">Current Token</p>
                        <p className="mt-1 text-xl font-semibold text-gray-900">
                          {queue.currentServingNumber}
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500">
                      Next token: #{queue.nextTokenNumber}
                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>


          {/* Footer */}
          <footer className="mt-8 text-center text-xs text-slate-400">
            QueueX Business Dashboard
          </footer>
        </main>
      </div>
    </div>
  );
}
