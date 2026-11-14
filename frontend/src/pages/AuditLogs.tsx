
import { useEffect, useState } from "react";
import { RefreshCw, ClipboardList } from "lucide-react";
import api from "../services/api";

interface AuditLog {
  id: number;
  actor: string;
  action: string;
  resource_type: string;
  resource_id: number;
  details: string | null;
  created_at: string;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLogs() {
    try {
      setError("");
      const response = await api.get<AuditLog[]>("/audit-logs/");
      setLogs(response.data);
    } catch {
      setError("Unable to load audit logs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Audit Logs
          </h1>
          <p className="text-slate-400 mt-1">
            Track administrative actions and changes across Sentinel IT.
          </p>
        </div>

        <button
          onClick={loadLogs}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="bg-[#101a2b] border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <p className="p-6 text-slate-400">Loading audit logs...</p>
        ) : error ? (
          <p className="p-6 text-red-400">{error}</p>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList className="mx-auto text-slate-500 mb-3" size={32} />
            <p className="text-white font-medium">No audit records</p>
            <p className="text-sm text-slate-500 mt-1">
              Administrative activity will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0b1120] text-slate-400">
                <tr>
                  <th className="px-6 py-4">Actor</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Resource</th>
                  <th className="px-6 py-4">Details</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-t border-slate-800 text-slate-300"
                  >
                    <td className="px-6 py-4 text-white">
                      {log.actor}
                    </td>
                    <td className="px-6 py-4">
                      {log.action}
                    </td>
                    <td className="px-6 py-4">
                      {log.resource_type} #{log.resource_id}
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      {log.details || "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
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
