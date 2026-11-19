import { useEffect, useState } from "react";
import {
  Monitor,
  ShieldAlert,
  Activity,
  CheckCircle,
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
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Security Overview
        </h1>
        <p className="text-slate-400 mt-1">
          Monitor your IT infrastructure and security activity.
        </p>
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
              iconColor="bg-blue-500/10 text-blue-400"
            />

            <StatCard
              title="Open Alerts"
              value={openAlerts}
              description="Alerts requiring attention"
              icon={ShieldAlert}
              iconColor="bg-red-500/10 text-red-400"
            />

            <StatCard
              title="Security Events"
              value={events.length}
              description="Recorded security events"
              icon={Activity}
              iconColor="bg-purple-500/10 text-purple-400"
            />

            <StatCard
              title="Critical Alerts"
              value={criticalAlerts}
              description="Unresolved critical alerts"
              icon={CheckCircle}
              iconColor="bg-emerald-500/10 text-emerald-400"
            />
          </div>

          <div className="bg-[#101a2b] border border-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">
              Recent Security Activity
            </h2>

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
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" stroke="#64748b" />
                    <YAxis stroke="#64748b" allowDecimals={false} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="events"
                      stroke="#3b82f6"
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