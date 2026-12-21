import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Loader2, RefreshCw, Ticket, Trash2, XCircle } from "lucide-react";
import socket from "@/lib/socket";

function formatQueueDate(dateKey) {
  if (!dateKey) return "Date unavailable";
  const date = new Date(`${dateKey}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? dateKey
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function TicketCard({ ticket, history, onCancel, onDeleteTicket, cancelingTicketId, deletingTicketId }) {
  const canCancel = ticket.isActive && ticket.status === "waiting";
  const canHide = history && !ticket.isActive;
  const statusClasses = {
    waiting: "bg-amber-50 text-amber-700",
    serving: "bg-indigo-50 text-indigo-700",
    completed: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-rose-50 text-rose-700",
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-indigo-600">
            {ticket.business?.name || "Business"}
          </p>
          <h3 className="mt-1 truncate text-xl font-semibold text-slate-900">
            {ticket.service?.name || "Service"}
          </h3>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays className="size-4" />
            {formatQueueDate(ticket.queue?.dateKey)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClasses[ticket.status] || "bg-slate-100 text-slate-600"}`}>
          {ticket.status}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-indigo-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Your token</p>
          <p className="mt-1 text-3xl font-bold text-indigo-900">#{ticket.tokenNumber}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Now serving</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {ticket.currentServingToken ? `#${ticket.currentServingToken}` : "—"}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {ticket.status === "serving" ? "Your turn" : "People ahead"}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {ticket.status === "serving" ? "Now" : ticket.isActive ? ticket.peopleAhead : "—"}
          </p>
        </div>
      </div>

      {ticket.status === "waiting" && ticket.isActive && (
        <p className="mt-4 text-sm text-slate-500">
          {ticket.peopleAhead === 0
            ? "You are next. Please stay nearby."
            : `${ticket.peopleAhead} ${ticket.peopleAhead === 1 ? "person is" : "people are"} ahead of you.`}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <Clock3 className="size-4" />
          Joined {new Date(ticket.joinedAt).toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        {canCancel && (
          <button
            type="button"
            onClick={() => onCancel(ticket._id)}
            disabled={Boolean(cancelingTicketId)}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelingTicketId === ticket._id ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <XCircle className="size-4" />
            )}
            Cancel ticket
          </button>
        )}
        {canHide && (
          <button
            type="button"
            onClick={() => onDeleteTicket(ticket._id)}
            disabled={Boolean(deletingTicketId)}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deletingTicketId === ticket._id ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            Remove from history
          </button>
        )}
      </div>
    </article>
  );
}

export default function MyQueues({
  tickets,
  loading,
  error,
  history = false,
  onRefresh,
  onCancel,
  cancelingTicketId,
  onDeleteTicket,
  onClearHistory,
  deletingTicketId,
  clearingHistory,
}) {
  const [liveUpdateError, setLiveUpdateError] = useState("");
  const activeTickets = useMemo(
    () => tickets.filter((ticket) => ticket.isActive),
    [tickets]
  );
  const historyTickets = useMemo(
    () => tickets.filter((ticket) => !ticket.isActive),
    [tickets]
  );
  const visibleTickets = history ? historyTickets : activeTickets;
  const queueIdsKey = activeTickets
    .map((ticket) => ticket.queue?._id)
    .filter(Boolean)
    .join(",");

  useEffect(() => {
    const queueIds = queueIdsKey ? queueIdsKey.split(",") : [];
    const subscribe = () => {
      queueIds.forEach((queueId) => socket.emit("queue:subscribe", { queueId }));
    };
    const handleQueueUpdate = ({ queueId } = {}) => {
      if (queueIds.includes(String(queueId))) onRefresh();
    };
    const handleSocketError = (socketError) => {
      setLiveUpdateError(socketError.message || "Live updates are unavailable.");
    };
    const handleQueueError = ({ message } = {}) => {
      setLiveUpdateError(message || "Could not subscribe to queue updates.");
    };
    const handleSubscribed = () => setLiveUpdateError("");

    socket.on("connect", subscribe);
    socket.on("connect_error", handleSocketError);
    socket.on("queue:error", handleQueueError);
    socket.on("queue:subscribed", handleSubscribed);
    socket.on("queue:updated", handleQueueUpdate);

    if (socket.connected) subscribe();
    else socket.connect();

    return () => {
      socket.off("connect", subscribe);
      socket.off("connect_error", handleSocketError);
      socket.off("queue:error", handleQueueError);
      socket.off("queue:subscribed", handleSubscribed);
      socket.off("queue:updated", handleQueueUpdate);
      if (socket.connected) {
        queueIds.forEach((queueId) => socket.emit("queue:unsubscribe", { queueId }));
      }
    };
  }, [queueIdsKey, onRefresh]);

  useEffect(() => () => socket.disconnect(), []);

  return (
    <section className="mt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">{history ? "PAST VISITS" : "YOUR QUEUES"}</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            {history ? "Queue history" : "My queue tickets"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {history ? "Your completed and cancelled tickets." : "Your token and the token currently being served update live."}
          </p>
        </div>
        {history ? (
          historyTickets.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              disabled={clearingHistory || Boolean(deletingTicketId)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              {clearingHistory ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Clear history
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        )}
      </div>

      {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {liveUpdateError && <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Live updates: {liveUpdateError}</p>}

      {loading ? (
        <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <Loader2 className="size-7 animate-spin text-indigo-600" />
        </div>
      ) : visibleTickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Ticket className="mx-auto size-10 text-slate-300" />
          <h3 className="mt-4 font-semibold text-slate-900">
            {history ? "No queue history yet" : "You have no active tickets"}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {history ? "Completed or cancelled tickets will appear here." : "Join a service queue to get your token and track your turn."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visibleTickets.map((ticket) => (
            <TicketCard
              key={ticket._id}
              ticket={ticket}
              history={history}
              onCancel={onCancel}
              onDeleteTicket={onDeleteTicket}
              cancelingTicketId={cancelingTicketId}
              deletingTicketId={deletingTicketId}
            />
          ))}
        </div>
      )}
    </section>
  );
}
