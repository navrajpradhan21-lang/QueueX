import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
    Search,
    MapPin,
    Clock3,
    ArrowRight,
    Store,
    LayoutDashboard,
    Ticket,
    History,
    LogOut,
    Loader2,
    X,
    ArrowLeft
} from "lucide-react";

import { authApi, businessApi, queueApi, serviceApi } from "@/lib/api";
import MyQueues from "@/pages/MyQueues";

const Customer = () => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.user.user);
    const [activeView, setActiveView] = useState("discover");

    const [businesses, setBusinesses] = useState([]);
    const [selectedBusiness, setSelectedBusiness] = useState(null);
    const [services, setServices] = useState([]);
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [servicesLoading, setServicesLoading] = useState(false);
    const [error, setError] = useState("");
    const [myTickets, setMyTickets] = useState([]);
    const [myTicketsLoading, setMyTicketsLoading] = useState(true);
    const [myTicketsLoaded, setMyTicketsLoaded] = useState(false);
    const [myTicketsError, setMyTicketsError] = useState("");
    const [cancelingTicketId, setCancelingTicketId] = useState("");
    const [deletingHistoryTicketId, setDeletingHistoryTicketId] = useState("");
    const [clearingHistory, setClearingHistory] = useState(false);

    const loadMyTickets = useCallback(async () => {
        try {
            setMyTicketsLoading(true);
            setMyTicketsError("");
            const response = await queueApi.getMine();
            setMyTickets(response.tickets || []);
        } catch (err) {
            setMyTicketsError(err.message || "Unable to load your queue tickets.");
        } finally {
            setMyTicketsLoading(false);
            setMyTicketsLoaded(true);
        }
    }, []);

    const openTicketView = (view) => {
        setActiveView(view);
        if (!myTicketsLoaded) loadMyTickets();
    };

    const handleCancelTicket = async (ticketId) => {
        try {
            setCancelingTicketId(ticketId);
            setMyTicketsError("");
            await queueApi.cancelTicket(ticketId);
            await loadMyTickets();
        } catch (err) {
            setMyTicketsError(err.message || "Unable to cancel this ticket.");
        } finally {
            setCancelingTicketId("");
        }
    };

    const handleDeleteHistoryTicket = async (ticketId) => {
        if (!window.confirm("Remove this ticket from your history?")) return;
        try {
            setDeletingHistoryTicketId(ticketId);
            setMyTicketsError("");
            await queueApi.hideHistoryTicket(ticketId);
            await loadMyTickets();
        } catch (err) {
            setMyTicketsError(err.message || "Unable to remove this ticket.");
        } finally {
            setDeletingHistoryTicketId("");
        }
    };

    const handleClearHistory = async () => {
        if (!window.confirm("Clear all completed and cancelled tickets from your history?")) return;
        try {
            setClearingHistory(true);
            setMyTicketsError("");
            await queueApi.clearMyHistory();
            await loadMyTickets();
        } catch (err) {
            setMyTicketsError(err.message || "Unable to clear queue history.");
        } finally {
            setClearingHistory(false);
        }
    };

    // Load businesses
    useEffect(() => {
        const loadBusinesses = async () => {
            try {
                const data = await businessApi.getAll();
                const items = data.businesses || [];

                setBusinesses(items);
                if (items.length > 0) {
                    setSelectedBusiness(items[0]);
                }

            } catch (error) {
                setError(error.message || "Unable to load businesses");
            } finally {
                setLoading(false);
            }
        };
        loadBusinesses();
    }, []);

    // Load service when customer select business
    useEffect(() => {
        if (!selectedBusiness?._id) {
            return;
        }
        const loadServices = async () => {
            setServicesLoading(true);
            setServices([]);
            setError("");
            try {
                const data = await serviceApi.getBybusiness(selectedBusiness._id);
                setServices(data.services || []);
            } catch (err) {
                setError(err.message || "Unable to load services.");
            } finally {
                setServicesLoading(false);
            }
        }
        loadServices();
    }, [selectedBusiness])


    // Build category list
    const categories = useMemo(() => {
        const values = businesses
            .map((business) => business.category)
            .filter(Boolean);

        return ["All", ...new Set(values)];
    }, [businesses]);

    // Search and category filtering
    const filteredBusinesses = useMemo(() => {
        return businesses.filter((business) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                business.name?.toLowerCase().includes(searchText) ||
                business.category?.toLowerCase().includes(searchText) ||
                business.address?.toLowerCase().includes(searchText);

            const matchesCategory =
                activeCategory === "All" ||
                business.category === activeCategory;

            return matchesSearch && matchesCategory;
        });
    }, [businesses, search, activeCategory]);


    const handleLogout = async () => {
        try {
            await authApi.logout();
            navigate("/signin", { replace: true });
        } catch (err) {
            setError(err.message || "Logout failed");
        }
    };

    return (
        <div className='min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900 md:flex'>
            {/* SideBar */}
            <aside className='flex w-full flex-col border-b border-slate-200 bg-white px-5 py-5 md:fixed md:inset-y-0 md:z-10 md:w-70 md:border-b-0 md:border-r'>
                <h1 className='flex items-center gap-2 text-2xl font-bold tracking-tight'>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        aria-label="Go to home page"
                        className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                        <ArrowLeft className="size-5" />
                    </button>
                    QueueX
                </h1>

                <div className='mt-8 flex items-center gap-3 rounded-xl bg-slate-50 p-3'>
                    {user?.photoURL ? (
                        <img
                            src={user.photoURL}
                            alt='Profile'
                            className="size-10 rounded-full object-cover"
                        />
                    ) : (
                        <div className="flex size-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                    )}
                    <div className='min-w-0'>
                        <p className='truncate text-sm font-semibold'>
                            {user?.name || "Customer"}
                        </p>
                        <p className='truncate text-xs text-slate-500'>
                            Customer account
                        </p>
                    </div>
                </div>
                <nav className="mt-7 flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
                    <button
                        onClick={() => setActiveView("discover")}
                        className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left font-semibold ${activeView === "discover" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                        <LayoutDashboard className='size-5' />
                        Discover
                    </button>
                    <button
                        onClick={() => openTicketView("my-queues")}
                        className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left font-semibold ${activeView === "my-queues" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                        <Ticket className='size-5' />
                        My tokens
                        {myTickets.some((ticket) => ticket.isActive) && (
                            <span className="ml-auto rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                                {myTickets.filter((ticket) => ticket.isActive).length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => openTicketView("history")}
                        className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left font-semibold ${activeView === "history" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                        <History className="size-5" />
                        History
                    </button>
                </nav>
                <button
                    onClick={handleLogout}
                    className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-slate-500 hover:bg-slate-50 md:mt-auto"
                >
                    <LogOut className="size-5" />
                    Logout
                </button>
            </aside>
            {/* Main */}
            <main className="min-w-0 flex-1 px-5 py-8 sm:px-7 md:ml-70 md:px-10 md:py-10">
                {activeView === "discover" ? (
                <>
                <header>
                    <p className='text-sm font-medium text-indigo-600'>CUSTOMER DASHBOARD</p>
                    <h2 className='mt-2 text-3xl font-semibold tracking-tight sm:text-4xl'>Find a service near you</h2>
                    <p className='mt-3 text-slate-500'>Choose a business, pick a service, and join an open queue.</p>
                </header>
                {/* Search */}
                <div className='mt-8 flex h-14 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100'>
                    <Search className='size-5 shrink-0 text-slate-400' />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder='Search business, categories or location...'
                        className='w-full bg-transparent text-sm outline-none placeholder:text-slate-400'
                    />
                    {search && (
                        <button onClick={() => setSearch("")}>
                            <X className='size-4 text-slate-400' />
                        </button>
                    )}
                </div>

                {/* Categories */}
                <div className='mt-6 flex gap-2 overflow-x-auto pb-2'>
                    {categories.map((category) => (
                        <button key={category} onClick={() => setActiveCategory(category)}
                            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${activeCategory === category
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
                                }`}>
                            {category}
                        </button>
                    ))}
                </div>

                {/* Error */}
                {error && (
                    <div className="mt-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                        {error}
                        <button onClick={() => setError("")}>
                            <X className="size-4" />
                        </button>
                    </div>
                )}
                {/* Business Discovary */}
                <div className='mt-9'>
                    <div className='mb-5 flex items-center justify-between'>
                        <div>
                            <h3 className='text-xl font-semibold'>
                                Explore businesses
                            </h3>
                            <p className='mt-1 text-sm text-slate-500'>
                                {filteredBusinesses.length} businesses available
                            </p>
                        </div>
                    </div>


                    {loading ? (
                        <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-16">
                            <Loader2 className="size-7 animate-spin text-indigo-600" />
                        </div>
                    ) : filteredBusinesses.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                            <Store className="mx-auto size-10 text-slate-300" />
                            <h4 className="mt-4 font-semibold">
                                No businesses found
                            </h4>
                            <p className="mt-2 text-sm text-slate-500">
                                Try another search or category.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredBusinesses.map((business) => {
                                const isSelected =
                                    selectedBusiness?._id === business._id;

                                return (
                                    <button
                                        key={business._id}
                                        onClick={() => {
                                            setSelectedBusiness(business);
                                            document.getElementById("selected-services")?.scrollIntoView({
                                                behavior: "smooth",
                                                block: "start",
                                            });
                                        }}
                                        className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md ${isSelected
                                            ? "border-indigo-500 ring-2 ring-indigo-100"
                                            : "border-slate-200"
                                            }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                                <Store className="size-6" />
                                            </div>

                                            {isSelected && (
                                                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                                    Selected
                                                </span>
                                            )}
                                        </div>

                                        <h4 className="mt-5 text-lg font-semibold">
                                            {business.name}
                                        </h4>

                                        <p className="mt-1 text-sm font-medium text-indigo-600">
                                            {business.category || "Business"}
                                        </p>

                                        <div className="mt-4 flex items-start gap-2 text-sm text-slate-500">
                                            <MapPin className="mt-0.5 size-4 shrink-0" />
                                            <span>{business.address}</span>
                                        </div>

                                        {business.description && (
                                            <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                                                {business.description}
                                            </p>
                                        )}

                                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-medium text-indigo-600">
                                            View services
                                            <ArrowRight className="size-4" />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
                {/* Selected business services */}
                {selectedBusiness && (
                    <section id="selected-services" className="mt-10 scroll-mt-8">
                        <div className="mb-5">
                            <p className="text-sm font-medium text-indigo-600">
                                SELECTED BUSINESS
                            </p>
                            <h3 className="mt-2 text-2xl font-semibold">
                                {selectedBusiness.name}
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Choose a service to see its details.
                            </p>
                        </div>

                        {servicesLoading ? (
                            <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-12">
                                <Loader2 className="size-6 animate-spin text-indigo-600" />
                            </div>
                        ) : services.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                                <p className="font-medium">No services available yet</p>
                                <p className="mt-2 text-sm text-slate-500">
                                    This business hasn't added any active services.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {services.map((service) => (
                                    <article
                                        key={service._id}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                    >
                                        <h4 className="text-lg font-semibold">
                                            {service.name}
                                        </h4>

                                        {service.description && (
                                            <p className="mt-2 text-sm text-slate-500">
                                                {service.description}
                                            </p>
                                        )}

                                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                            <span className="flex items-center gap-2 text-sm text-slate-500">
                                                <Clock3 className="size-4" />
                                                {service.duration} min
                                            </span>

                                            <span className="text-lg font-semibold text-slate-900">
                                                ₹{Number(service.price).toLocaleString("en-IN")}
                                            </span>
                                        </div>

                                        <button
                                            onClick={() => navigate(`/queues/${selectedBusiness._id}?serviceId=${service._id}`)}
                                            title={`View ${service.name} queues`}
                                            className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                        >
                                            View {service.name} queues
                                            <ArrowRight className="ml-2 inline size-4" />
                                        </button>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}
                </>
                ) : (
                    <MyQueues
                        tickets={myTickets}
                        loading={myTicketsLoading}
                        error={myTicketsError}
                        history={activeView === "history"}
                        onRefresh={loadMyTickets}
                        onCancel={handleCancelTicket}
                        cancelingTicketId={cancelingTicketId}
                        onDeleteTicket={handleDeleteHistoryTicket}
                        onClearHistory={handleClearHistory}
                        deletingTicketId={deletingHistoryTicketId}
                        clearingHistory={clearingHistory}
                    />
                )}
            </main>
        </div>
    )
}

export default Customer;

