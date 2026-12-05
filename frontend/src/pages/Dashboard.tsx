import { useEffect, useState } from "react";
import {
  Monitor,
  ShieldAlert,
  Activity,
  CheckCircle,
  ArrowUpRight,
  Clock3,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";
import {
  getDevices,
  getAlerts,
  getEvents,
  type Device,
  type Alert,
  type SecurityEvent,
} from "../services/dashboard";

export default function Dashboard() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setError("");

        const [deviceData, alertData, eventData] = await Promise.all([
          getDevices(),
          getAlerts(),
          getEvents(),
        ]);

        setDevices(deviceData);
        setAlerts(alertData);
        setEvents(eventData);
      } catch {
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const onlineDevices = devices.filter(
    (device) => device.status.toLowerCase() === "online"
  ).length;

  const openAlerts = alerts.filter(
    (alert) => alert.status === "open"
  ).length;

  const criticalAlerts = alerts.filter(
    (alert) => alert.severity.toLowerCase() === "critical"
      && alert.status !== "resolved"
  ).length;


  const now = new Date();

  const eventData = Array.from({ length: 24 }, (_, index) => {
    const hourStart = new Date(now);
    hourStart.setMinutes(0, 0, 0);
    hourStart.setHours(hourStart.getHours() - (23 - index));

    const hourEnd = new Date(hourStart);
    hourEnd.setHours(hourEnd.getHours() + 1);

    const count = events.filter((event) => {
      const eventTime = new Date(event.occurred_at);

      return eventTime >= hourStart && eventTime < hourEnd;
    }).length;

    return {
      time: hourStart.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      events: count,
    };
  });


  return (
    <div className="page-shell space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4" style={{ animation: "rise-in 0.45s both" }}>
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-300 status-pulse" />
            <span className="mono text-[10px] font-medium text-teal-300">
              Live environment
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Security Overview
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Monitor infrastructure posture and active threats.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs text-slate-400">
          <Clock3 size={14} className="text-slate-500" />
          Updated just now
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading dashboard...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              title="Total Devices"
              value={devices.length}
              description={`${onlineDevices} currently online`}
              icon={Monitor}
              iconColor="border border-blue-400/10 bg-blue-400/[0.08] text-blue-300"
            />

            <StatCard
              title="Open Alerts"
              value={openAlerts}
              description="Alerts requiring attention"
              icon={ShieldAlert}
              iconColor="border border-red-400/10 bg-red-400/[0.08] text-red-300"
            />

            <StatCard
              title="Security Events"
              value={events.length}
              description="Recorded security events"
              icon={Activity}
              iconColor="border border-violet-400/10 bg-violet-400/[0.08] text-violet-300"
            />

            <StatCard
              title="Critical Alerts"
              value={criticalAlerts}
              description="Unresolved critical alerts"
              icon={CheckCircle}
              iconColor="border border-teal-400/10 bg-teal-400/[0.08] text-teal-300"
            />
          </div>

          <div className="glass-panel rounded-2xl p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Security activity</h2>
                <p className="mt-1 text-xs text-slate-500">Event volume over the last 24 hours</p>
              </div>
              <button className="flex items-center gap-1 text-xs font-semibold text-teal-300 transition hover:text-teal-200">
                Details <ArrowUpRight size={14} />
              </button>
            </div>

            {eventData.length === 0 ? (
              <p className="text-slate-500 text-sm">
                No security events recorded yet.
              </p>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={eventData}>
                    <defs>
                      <linearGradient
                        id="eventGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="5%" stopColor="#2433e0" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2433e0" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="#c9d0da" />
                    <XAxis dataKey="time" stroke="#646d83" />
                    <YAxis stroke="#646d83" allowDecimals={false} />
                    <Tooltip contentStyle={{ background: "#f8fafb", border: "1px solid rgba(13,18,38,.2)", borderRadius: 6 }} />
                    <Area
                      type="monotone"
                      dataKey="events"
                      stroke="#2433e0"
                      fill="url(#eventGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}