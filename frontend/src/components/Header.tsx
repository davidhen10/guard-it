import { Bell, Search, UserCircle, LogOut } from "lucide-react";

interface HeaderProps {
  onLogout: () => void;
}

export default function Header({ onLogout }: HeaderProps) {
  return (
    <header className="h-20 border-b border-slate-800 bg-[#0b1120] flex items-center justify-between px-8">
      <div>
        <h2 className="text-xl font-semibold text-white">
          Security Overview
        </h2>
        <p className="text-sm text-slate-400">
          Monitor your IT infrastructure
        </p>
      </div>

      <div className="flex items-center gap-5">
        <button className="text-slate-400 hover:text-white">
          <Search size={20} />
        </button>

        <button className="text-slate-400 hover:text-white">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 text-slate-300">
          <UserCircle size={25} />
          <span className="text-sm">Administrator</span>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}