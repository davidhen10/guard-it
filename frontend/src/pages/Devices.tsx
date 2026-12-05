
import { useEffect, useState } from "react";
import { RefreshCw, Monitor } from "lucide-react";
import api from "../services/api";
import type { Device, DeviceMetric } from "../services/dashboard";
import { getDeviceMetrics } from "../services/dashboard";

export default function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [metrics, setMetrics] = useState<Record<number, DeviceMetric | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDevices() {
    try {
      setError("");

      const response = await api.get<Device[]>("/devices/");
      const deviceData = response.data;

      setDevices(deviceData);

      const metricResults = await Promise.all(
        deviceData.map(async (device) => {
          try {
            const deviceMetrics = await getDeviceMetrics(device.id);

            return [
              device.id,
              deviceMetrics.length > 0 ? deviceMetrics[0] : null,
            ] as const;
          } catch {
            return [device.id, null] as const;
          }
        })
      );

      setMetrics(Object.fromEntries(metricResults));
    } catch {
      setError("Unable to load devices.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDevices();
  }, []);

  function getStatusStyle(status: string) {
    return status.toLowerCase() === "online"
      ? "bg-emerald-500/10 text-emerald-400"
      : "bg-red-500/10 text-red-400";
  }

  function MetricBar({
    label,
    value,
  }: {
    label: string;
    value: number | undefined;
  }) {
    if (value === undefined) {
      return (
        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="text-sm text-slate-400 mt-1">No data</p>
        </div>
      );
    }

    return (
      <div>
        <div className="flex justify-between text-xs mb-2">
          <span className="text-slate-400">{label}</span>
          <span className="text-white">{value.toFixed(1)}%</span>
        </div>

        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full"
            style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Devices</h1>
          <p className="text-slate-400 mt-1">
            Monitor connected Windows endpoints and system health.
          </p>
        </div>

        <button
          onClick={loadDevices}
          className="flex items-center gap-2 rounded-xl border border-teal-300/20 bg-teal-300/[0.08] px-4 py-2.5 text-sm font-semibold text-teal-300 transition hover:bg-teal-300/[0.14]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading devices...</p>
      ) : devices.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <Monitor className="mx-auto text-slate-500 mb-3" size={32} />
          <p className="text-white font-medium">No devices registered</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {devices.map((device) => {
            const metric = metrics[device.id];

            return (
              <div
                key={device.id}
                className="glass-panel group rounded-2xl p-6 space-y-5 transition duration-300 hover:-translate-y-1 hover:border-slate-600/40"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {device.hostname}
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                      {device.operating_system}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {device.ip_address || "No IP address"} · Device #{device.id}
                    </p>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs ${getStatusStyle(device.status)}`}>
                    {device.status}
                  </span>
                </div>

                <div className="border-t border-slate-800 pt-5 space-y-4">
                  <MetricBar label="CPU Usage" value={metric?.cpu_usage} />
                  <MetricBar label="Memory Usage" value={metric?.memory_usage} />
                  <MetricBar label="Disk Usage" value={metric?.disk_usage} />
                </div>

                <p className="text-xs text-slate-500">
                  Last heartbeat:{" "}
                  {device.last_seen
                    ? new Date(device.last_seen).toLocaleString()
                    : "Never"}
                </p>

                <p className="text-xs text-slate-500">
                  Metrics recorded:{" "}
                  {metric?.recorded_at
                    ? new Date(metric.recorded_at).toLocaleString()
                    : "No metrics available"}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
