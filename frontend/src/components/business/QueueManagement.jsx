import { Loader2 } from "lucide-react";

function QueueCard({ queue, actionLoading, actionMessage, onAction }) {
  const isBusy = Boolean(actionLoading);

  return (
    <article className="rounded-xl border border-gray-200 p-5 transition hover:border-indigo-200">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {queue.service?.name || "Unknown Service"}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Queue date: {new Date(`${queue.dateKey}T00:00:00`).toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </p>
        </div>
        <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${queue.status === "active" ? "bg-green-100 text-green-700" : queue.status === "paused" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>
          {queue.status}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Waiting" value={queue.stats?.waitingCount ?? 0} />
        <Stat label="Serving" value={queue.stats?.servingCount ?? 0} />
        <Stat label="Completed" value={queue.stats?.completedCount ?? 0} />
        <Stat label="Current Token" value={queue.stats?.servingCount > 0 ? `#${queue.currentServingNumber}` : "\u2014"} />
      </div>

      <div className="mt-4 border-t border-gray-100 pt-4">
        <p className="mb-4 text-sm text-gray-500">Next token: #{queue.nextTokenNumber}</p>
        {actionMessage && (
          <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700" role="status">
            {actionMessage}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {queue.status === "active" && (
            <button onClick={() => onAction(queue._id, "pause")} disabled={isBusy} className="rounded-lg bg-yellow-100 px-4 py-2 text-sm font-medium text-yellow-800 hover:bg-yellow-200 disabled:opacity-50">
              {actionLoading === `${queue._id}-pause` ? "Pausing..." : "Pause Queue"}
            </button>
          )}
          {queue.status === "paused" && (
            <button onClick={() => onAction(queue._id, "resume")} disabled={isBusy} className="rounded-lg bg-green-100 px-4 py-2 text-sm font-medium text-green-800 hover:bg-green-200 disabled:opacity-50">
              {actionLoading === `${queue._id}-resume` ? "Resuming..." : "Resume Queue"}
            </button>
          )}
          <button onClick={() => onAction(queue._id, "callNext")} disabled={isBusy || queue.status !== "active" || (queue.stats?.waitingCount ?? 0) === 0 || (queue.stats?.servingCount ?? 0) > 0} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40">
            {actionLoading === `${queue._id}-callNext` ? "Calling..." : "Call Next"}
          </button>
          <button onClick={() => onAction(queue._id, "complete")} disabled={isBusy || (queue.stats?.servingCount ?? 0) === 0} className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-medium text-blue-800 hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-40">
            {actionLoading === `${queue._id}-complete` ? "Completing..." : "Complete Customer"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

export default function QueueManagement({
  services, queueService, onQueueServiceChange, queueDate, onQueueDateChange,
  queueSaving, queueMessage, onCreateQueue, queues, queuesLoading, queuesError,
  onRefresh, actionLoading, actionMessages, onQueueAction,
}) {
  return (
    <>
      <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Create Queue</h2>
          <p className="mt-1 text-sm text-gray-500">Create a new queue for one of your services.</p>
        </div>
        <form onSubmit={onCreateQueue} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Select Service</label>
            <select value={queueService} onChange={(event) => onQueueServiceChange(event.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500" required>
              <option value="" disabled>Choose a service</option>
              {services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}
            </select>
            {services.length === 0 && <p className="mt-2 text-sm text-amber-600">Create a service before creating a queue.</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Queue Date</label>
            <input type="date" value={queueDate} min={new Date().toLocaleDateString("en-CA")} onChange={(event) => onQueueDateChange(event.target.value)} required className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500" />
          </div>
          {queueMessage && <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700" role="status">{queueMessage}</p>}
          <button type="submit" disabled={queueSaving || services.length === 0} className="rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
            {queueSaving ? "Creating Queue..." : "Create Queue"}
          </button>
        </form>
      </section>

      <section id="my-queues" className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">My Queues</h2>
            <p className="mt-1 text-sm text-gray-500">Manage queues created for your business.</p>
          </div>
          <button onClick={onRefresh} disabled={queuesLoading} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50">
            {queuesLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
        {queuesError && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{queuesError}</p>}
        {queuesLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-indigo-600" aria-label="Loading queues" /></div>
        ) : queues.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
            <h3 className="font-semibold text-gray-800">No queues created yet</h3>
            <p className="mt-2 text-sm text-gray-500">Create a queue for one of your services to see it here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {queues.map((queue) => <QueueCard key={queue._id} queue={queue} actionLoading={actionLoading} actionMessage={actionMessages[queue._id]} onAction={onQueueAction} />)}
          </div>
        )}
      </section>
    </>
  );
}
