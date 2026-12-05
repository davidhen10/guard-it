import {
  LayoutDashboard,
  Monitor,
  ShieldAlert,
  Activity,
  Users,
  FileText,
  Download,
} from "lucide-react";

interface SidebarProps {
  currentPage: string;
  isOpen: boolean;
  onNavigate: (page: string) => void;
  onClose: () => void;
}

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Devices", icon: Monitor },
  { name: "Alerts", icon: ShieldAlert },
  { name: "Security Events", icon: Activity },
  { name: "Reports", icon: Download },
  { name: "Users", icon: Users },
  { name: "Audit Logs", icon: FileText },
];

export default function Sidebar({
  currentPage,
  isOpen,
  onNavigate,
  onClose,
}: SidebarProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-[248px] shrink-0 flex-col bg-[#2433e0] text-[#fff] transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-[72px] items-center gap-3 px-6">
        <span className="status-pulse h-2.5 w-2.5 rounded-full bg-[#ff5a1f]" aria-hidden="true" />
        <h1 className="text-xl font-black tracking-tight [font-stretch:140%]">Guard IT</h1>
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-[#fff]/70 hover:bg-[#fff]/10 hover:text-[#fff] lg:hidden"
        >
          ×
        </button>
      </div>

      {/* The active item is a tab that opens into the page beside it. */}
      <nav className="flex-1 pl-4 pt-6" aria-label="Main">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.name;
          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              aria-current={active ? "page" : undefined}
              className={`mb-1 flex w-full items-center gap-3 rounded-l-xl py-3 pl-4 text-sm transition-colors ${
                active
                  ? "bg-[#e9edf0] font-bold text-[#0d1226]"
                  : "font-medium text-[#fff]/75 hover:bg-[#fff]/10 hover:text-[#fff]"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.3 : 1.8} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2.5 px-6 pb-6 text-xs text-[#fff]/80">
        <span className="h-2 w-2 rounded-full bg-[#7dffc4]" aria-hidden="true" />
        All services operational
      </div>
    </aside>
  );
}
