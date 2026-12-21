
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Ticket,
  Users,
  IndianRupee,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { queueApi } from "@/lib/api";

export default function Queue() {
  const navigate = useNavigate();
  const { businessId } = useParams();

  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningQueue, setJoiningQueue] = useState("");
  const [error, setError] = useState("");
  const [successTicket, setSuccessTicket] = useState(null);

  // Fetch available queues
  useEffect(() => {
    let cancelled = false;

    const loadQueues = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await queueApi.getByBusiness(businessId);

        if (!cancelled) {
          setQueues(response.queues || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load queues.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (businessId) {
      loadQueues();
    }

    return () => {
      cancelled = true;
    };
  }, [businessId]);



  // Join selected queue
  const handleJoinQueue = async (queueId) => {
    try {
      setJoiningQueue(queueId);
      setError("");
      setSuccessTicket(null);

      const response = await queueApi.join(queueId);

      setSuccessTicket(response.ticket);
    } catch (err) {
      setError(err.message || "Unable to join queue.");

      // If customer already has a ticket, show it
      if (err.status === 409 && err.data?.ticket) {
        setSuccessTicket(err.data.ticket);
      }
    } finally {
      setJoiningQueue("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 sm:px-8 lg:px-12">

      {/* Header */}
      <header className="mx-auto max-w-5xl">
        <button
          onClick={() => navigate("/customer")}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to businesses
        </button>

        <p className="text-sm font-semibold text-indigo-600">
          QUEUE MANAGEMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Available queues
        </h1>

        <p className="mt-2 text-slate-500">
          Select an active queue and get your token.
        </p>
      </header>

      <main className="mx-auto mt-8 max-w-5xl">

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Successful ticket */}
        {successTicket && (
          <section className="mb-8 rounded-2xl border border-green-200 bg-green-50 p-6">
            <div className="flex items-center gap-2 font-semibold text-green-700">
              <CheckCircle2 size={21} />
              You have joined the queue!
            </div>

            <p className="mt-4 text-sm text-green-700">
              Your token number is
            </p>

            <h2 className="mt-1 text-5xl font-bold text-green-800">
              #{successTicket.tokenNumber}
            </h2>

            <p className="mt-3 text-sm text-green-700">
              Keep this token number. We'll add live position tracking next.
            </p>
          </section>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-20">
            <Loader2 className="size-8 animate-spin text-indigo-600" />
          </div>
        ) : queues.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
            <Ticket className="mx-auto size-12 text-slate-300" />

            <h3 className="mt-4 text-lg font-semibold">
              No active queues
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              This business hasn't opened any queues yet.
              Please check again later.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">

            {queues.map((queue) => {
              const service = queue.service;

              return (
                <article
                  key={queue._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Active
                      </span>

                      <h2 className="mt-4 text-xl font-bold">
                        {service?.name || "Service"}
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        {queue.business?.name}
                      </p>
                    </div>

                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <Ticket size={24} />
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-500">
                    {service?.description || "Available service"}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-100 py-4">

                    <div>
                      <p className="text-xs text-slate-400">
                        Duration
                      </p>

                      <p className="mt-1 flex items-center gap-2 font-semibold">
                        <Clock size={16} />
                        {service?.duration || 0} min
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Price
                      </p>

                      <p className="mt-1 flex items-center gap-2 font-semibold">
                        <IndianRupee size={16} />
                        {Number(service?.price || 0).toLocaleString("en-IN")}
                      </p>
                    </div>

                  </div>

                  <p className="mt-4 text-xs text-slate-500">
                    Queue date: {queue.dateKey}
                  </p>

                  <button
                    onClick={() => handleJoinQueue(queue._id)}
                    disabled={
                      Boolean(joiningQueue) ||
                      Boolean(successTicket)
                    }
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {joiningQueue === queue._id ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Joining...
                      </>
                    ) : (
                      <>
                        <Users size={18} />
                        Join Queue
                      </>
                    )}
                  </button>
                </article>
              );
            })}

          </div>
        )}
      </main>
    </div>
  );
}
