import {
  ShieldCheck,
  LayoutDashboard,
  Monitor,
  ShieldAlert,
  Activity,
  Users,
  FileText,
  Settings,
} from "lucide-react";

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Devices", icon: Monitor },
  { name: "Alerts", icon: ShieldAlert },
  { name: "Security Events", icon: Activity },
  { name: "Users", icon: Users },
  { name: "Audit Logs", icon: FileText },
  { name: "Settings", icon: Settings },
];

export default function Sidebar({
  currentPage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="w-64 min-h-screen bg-[#101a2b] border-r border-slate-800 flex flex-col">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
        <div className="bg-blue-500/10 p-2 rounded-lg">
          <ShieldCheck className="text-blue-400" size={25} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Sentinel IT</h1>
          <p className="text-xs text-slate-500">Security Platform</p>
        </div>
      </div>

      <nav className="p-4 space-y-1">
        <p className="text-xs uppercase tracking-wider text-slate-500 px-3 mb-3">
          Main Menu
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.name;

          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${active
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto p-4 border-t border-slate-800">
        <p className="text-xs text-slate-500">Sentinel IT v1.0</p>
        <p className="text-xs text-slate-600 mt-1">
          Security Monitoring Platform
        </p>
      </div>
    </aside>
  );
}