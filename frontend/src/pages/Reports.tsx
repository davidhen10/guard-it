import { useState } from "react";
import { Download, FileSpreadsheet, ShieldAlert, Activity } from "lucide-react";
import api from "../services/api";

export default function Reports() {
  const [downloading, setDownloading] = useState<"events" | "alerts" | null>(null);
  const [error, setError] = useState("");

  async function downloadReport(kind: "events" | "alerts") {
    setDownloading(kind);
    setError("");

    try {
      const response = await api.get(`/reports/${kind}.csv`, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `guard-${kind}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError(`Unable to export ${kind}. Please sign in again if your session expired.`);
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="page-shell space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Security Reports</h1>
        <p className="text-slate-400 mt-1">
          Export collected security activity and alert records for further analysis.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="glass-panel rounded-2xl p-6 space-y-4 transition duration-300 hover:-translate-y-1 hover:border-slate-600/40">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
              <Activity size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Security Events</h2>
              <p className="text-sm text-slate-400">Windows events collected from monitored endpoints</p>
            </div>
          </div>
          <p className="text-sm text-slate-400">
            Includes event IDs, device references, severity, source, event message and timestamps.
          </p>
          <button
            onClick={() => downloadReport("events")}
            disabled={downloading !== null}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-[#fff] hover:bg-blue-500 disabled:opacity-50"
          >
            <Download size={16} />
            {downloading === "events" ? "Preparing..." : "Export events CSV"}
          </button>
        </section>

        <section className="glass-panel rounded-2xl p-6 space-y-4 transition duration-300 hover:-translate-y-1 hover:border-slate-600/40">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-500/10 p-3 text-orange-400">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Security Alerts</h2>
              <p className="text-sm text-slate-400">Detection results and investigation status</p>
            </div>
          </div>
          <p className="text-sm text-slate-400">
            Includes severity, status, affected device, event count and detection timestamps.
          </p>
          <button
            onClick={() => downloadReport("alerts")}
            disabled={downloading !== null}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-[#fff] hover:bg-blue-500 disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            {downloading === "alerts" ? "Preparing..." : "Export alerts CSV"}
          </button>
        </section>
      </div>

      <p className="text-xs text-slate-500">
        Exports are limited to the most recent 10,000 matching records. Treat exported security data as confidential.
      </p>
    </div>
  );
}
