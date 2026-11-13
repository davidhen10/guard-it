import { useEffect, useState } from "react";
import { Monitor, RefreshCw } from "lucide-react";
import api from "../services/api";
import type { Device } from "../services/dashboard";

export default function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDevices() {
    try {
      setError("");
      const response = await api.get<Device[]>("/devices/");
      setDevices(response.data);
    } catch {
      setError("Unable to load registered devices.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDevices();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Devices</h1>
          <p className="text-slate-400 mt-1">
            Manage and monitor registered endpoints.
          </p>
        </div>

        <button
          onClick={loadDevices}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="bg-[#101a2b] border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <p className="p-6 text-slate-400">Loading devices...</p>
        ) : error ? (
          <p className="p-6 text-red-400">{error}</p>
        ) : devices.length === 0 ? (
          <div className="p-10 text-center">
            <Monitor className="mx-auto text-slate-500 mb-3" size={32} />
            <p className="text-white font-medium">No devices registered</p>
            <p className="text-sm text-slate-500 mt-1">
              Registered endpoints will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0b1120] text-slate-400">
                <tr>
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">Operating System</th>
                  <th className="px-6 py-4">IP Address</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Seen</th>
                </tr>
              </thead>

              <tbody>
                {devices.map((device) => (
                  <tr
                    key={device.id}
                    className="border-t border-slate-800 text-slate-300"
                  >
                    <td className="px-6 py-4 font-medium text-white">
                      {device.hostname}
                    </td>
                    <td className="px-6 py-4">
                      {device.operating_system}
                    </td>
                    <td className="px-6 py-4">
                      {device.ip_address || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${device.status.toLowerCase() === "online"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-slate-500/10 text-slate-400"
                          }`}
                      >
                        {device.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {device.last_seen
                        ? new Date(device.last_seen).toLocaleString()
                        : "Never"}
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