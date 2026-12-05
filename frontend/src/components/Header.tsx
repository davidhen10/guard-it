import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, Search } from "lucide-react";
import api from "../services/api";

interface HeaderProps {
  onLogout: () => void;
  onNavigate: (page: string) => void;
  onOpenSidebar: () => void;
}

interface AlertSummary {
  id: number;
  status: string;
}

export default function Header({ onLogout, onNavigate, onOpenSidebar }: HeaderProps) {
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadNotificationCount() {
      try {
        const response = await api.get<AlertSummary[]>("/alerts/");
        if (active) {
          setNotificationCount(
            response.data.filter((alert) => alert.status !== "resolved").length
          );
        }
      } catch {
        // The global API interceptor handles expired sessions.
      }
    }

    loadNotificationCount();
    const interval = window.setInterval(loadNotificationCount, 60_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-white/[0.14] bg-[#e9edf0] px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          aria-label="Open navigation"
          onClick={onOpenSidebar}
          className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.2] text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
        >
          <Menu size={18} />
        </button>
        <div className="hidden sm:block">
          <h2 className="text-base font-extrabold text-white">Security operations</h2>
          <p className="mt-0.5 text-xs text-slate-500">Endpoint monitoring and threat detection</p>
        </div>
      </div>

      <div className="hidden w-full max-w-sm items-center gap-2 rounded-xl border border-white/[0.18] bg-[#f8fafb] px-3 py-2 text-slate-500 md:flex">
        <Search size={15} />
        <span className="text-sm">Search telemetry</span>
        <span className="mono ml-auto rounded-md border border-white/[0.18] px-1.5 py-0.5 text-[10px]">⌘ K</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onNavigate("Alerts")}
          aria-label={`${notificationCount} unresolved alerts. Open alerts.`}
          className="relative rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white"
          title="Open alerts"
        >
          <Bell size={19} />
          {notificationCount > 0 && (
            <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#ff5a1f] px-1 text-center text-[10px] font-bold leading-5 text-[#fff]">
              {notificationCount > 99 ? "99+" : notificationCount}
            </span>
          )}
        </button>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
    </header>
  );
}
