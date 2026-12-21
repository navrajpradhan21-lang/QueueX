import { useEffect, useMemo, useState } from "react";
import { BarChart3, Loader2, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { businessApi, queueApi } from "@/lib/api";
import BusinessSidebar from "@/components/business/BusinessSidebar";

const emptyStats = {
  queues: 0,
  activeQueues: 0,
  waiting: 0,
  serving: 0,
  completed: 0,
  cancelled: 0,
};

function MetricCard({ label, value, note }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </article>
  );
}

export default function BusinessAnalytics() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [queues, setQueues] = useState([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [loadingQueues, setLoadingQueues] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    businessApi.getMyBusinesses()
      .then((response) => {
        if (cancelled) return;
        const ownedBusinesses = response.businesses || [];
        setBusinesses(ownedBusinesses);
        setSelectedBusinessId(ownedBusinesses[0]?._id || "");
        setLoadingQueues(Boolean(ownedBusinesses[0]));
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Failed to load businesses.");
      })
      .finally(() => {
        if (!cancelled) setLoadingBusinesses(false);
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!selectedBusinessId) return undefined;
    let cancelled = false;
    queueApi.getMyQueues(selectedBusinessId)
      .then((response) => {
        if (!cancelled) setQueues(response.queues || []);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Failed to load queue analytics.");
      })
      .finally(() => {
        if (!cancelled) setLoadingQueues(false);
      });

    return () => { cancelled = true; };
  }, [selectedBusinessId]);

  const stats = useMemo(() => queues.reduce((result, queue) => ({
    queues: result.queues + 1,
    activeQueues: result.activeQueues + (queue.status === "active" ? 1 : 0),
    waiting: result.waiting + (queue.stats?.waitingCount ?? 0),
    serving: result.serving + (queue.stats?.servingCount ?? 0),
    completed: result.completed + (queue.stats?.completedCount ?? 0),
    cancelled: result.cancelled + (queue.stats?.cancelledCount ?? 0),
  }), emptyStats), [queues]);

  const totalTickets = stats.waiting + stats.serving + stats.completed + stats.cancelled;
  const currentBusiness = businesses.find((business) => business._id === selectedBusinessId);

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900">
      <div className="flex h-full flex-col md:flex-row">
        <BusinessSidebar
          activeSection="analytics"
          onOverview={() => navigate("/mybusiness")}
          onQueues={() => navigate("/mybusiness")}
        />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-5 sm:p-8 lg:p-10">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-indigo-600">BUSINESS DASHBOARD</p>
              <h1 className="mt-1 text-3xl font-bold">Analytics</h1>
              <p className="mt-2 text-sm text-slate-500">Queue activity for {currentBusiness?.name || "your business"}.</p>
            </div>
            {businesses.length > 1 && (
              <label className="text-sm font-medium text-slate-600">
                Business
                <select value={selectedBusinessId} onChange={(event) => { setError(""); setLoadingQueues(true); setSelectedBusinessId(event.target.value); }} className="mt-1 block min-w-56 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 outline-none focus:border-indigo-500">
                  {businesses.map((business) => <option key={business._id} value={business._id}>{business.name}</option>)}
                </select>
              </label>
            )}
          </header>

          {error && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
          {loadingBusinesses || loadingQueues ? (
            <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-16"><Loader2 className="size-7 animate-spin text-indigo-600" /></div>
          ) : (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <MetricCard label="Queues created" value={stats.queues} note="All queue dates" />
                <MetricCard label="Open queues" value={stats.activeQueues} note="Currently accepting customers" />
                <MetricCard label="Customers waiting" value={stats.waiting} note="Across all your queues" />
                <MetricCard label="Customers being served" value={stats.serving} note="Current service in progress" />
                <MetricCard label="Completed tickets" value={stats.completed} note={`Of ${totalTickets} total tickets`} />
                <MetricCard label="Cancelled tickets" value={stats.cancelled} note="Customer cancellations" />
              </section>

              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><BarChart3 className="size-5" /></span>
                  <div>
                    <h2 className="font-semibold">Queue activity</h2>
                    <p className="text-sm text-slate-500">Ticket counts by service and queue date</p>
                  </div>
                </div>
                {queues.length === 0 ? (
                  <div className="py-12 text-center">
                    <Users className="mx-auto size-9 text-slate-300" />
                    <p className="mt-3 font-medium">No queue data yet</p>
                    <p className="mt-1 text-sm text-slate-500">Create a queue to see its activity here.</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {queues.map((queue) => {
                      const queueTotal = (queue.stats?.waitingCount ?? 0) + (queue.stats?.servingCount ?? 0) + (queue.stats?.completedCount ?? 0) + (queue.stats?.cancelledCount ?? 0);
                      const completedWidth = queueTotal ? (queue.stats?.completedCount ?? 0) / queueTotal * 100 : 0;
                      return (
                        <article key={queue._id}>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <div>
                              <p className="font-semibold text-slate-800">{queue.service?.name || "Service"}</p>
                              <p className="text-xs text-slate-500">{queue.dateKey} · {queue.status}</p>
                            </div>
                            <p className="text-slate-500">{queueTotal} {queueTotal === 1 ? "ticket" : "tickets"}</p>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${completedWidth}%` }} />
                          </div>
                          <p className="mt-1 text-xs text-slate-500">{queue.stats?.completedCount ?? 0} completed · {queue.stats?.waitingCount ?? 0} waiting · {queue.stats?.cancelledCount ?? 0} cancelled</p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
