
import { useEffect, useState } from "react";
import { RefreshCw, Activity } from "lucide-react";
import api from "../services/api";
import type { SecurityEvent } from "../services/dashboard";

export default function Events() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      setError("");
      const response = await api.get<SecurityEvent[]>("/events/");
      setEvents(response.data);
    } catch {
      setError("Unable to load security events.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function getSeverityStyle(severity: string) {
    switch (severity.toLowerCase()) {
      case "critical":
        return "bg-red-500/10 text-red-400";
      case "high":
        return "bg-orange-500/10 text-orange-400";
      case "medium":
        return "bg-yellow-500/10 text-yellow-400";
      default:
        return "bg-blue-500/10 text-blue-400";
    }
  }

  return (
    <div className="page-shell space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Security Events
          </h1>
          <p className="text-slate-400 mt-1">
            Review security activity collected from monitored devices.
          </p>
        </div>

        <button
          onClick={loadEvents}
          className="flex items-center gap-2 rounded-xl border border-teal-300/20 bg-teal-300/[0.08] px-4 py-2.5 text-sm font-semibold text-teal-300 transition hover:bg-teal-300/[0.14]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {loading ? (
          <p className="p-6 text-slate-400">Loading events...</p>
        ) : error ? (
          <p className="p-6 text-red-400">{error}</p>
        ) : events.length === 0 ? (
          <div className="p-10 text-center">
            <Activity className="mx-auto text-slate-500 mb-3" size={32} />
            <p className="text-white font-medium">No security events</p>
            <p className="text-sm text-slate-500 mt-1">
              Events collected from monitored devices will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#e1e6ec] text-slate-400">
                <tr>
                  <th className="px-6 py-4">Event ID</th>
                  <th className="px-6 py-4">Device ID</th>
                  <th className="px-6 py-4">Event Type</th>
                  <th className="px-6 py-4">Severity</th>
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Occurred At</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr
                    key={event.id}
                    className="border-t border-slate-800 text-slate-300"
                  >
                    <td className="px-6 py-4">{event.event_id}</td>
                    <td className="px-6 py-4">{event.device_id}</td>
                    <td className="px-6 py-4">{event.event_type}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${getSeverityStyle(event.severity)}`}>
                        {event.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4">{event.source}</td>
                    <td className="px-6 py-4">
                      {new Date(event.occurred_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
