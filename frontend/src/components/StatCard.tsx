import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  iconColor: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
}: StatCardProps) {
  return (
    <div className="bg-[#101a2b] border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h3 className="text-3xl font-bold text-white mt-3">
            {value}
          </h3>
        </div>

        <div className={`p-3 rounded-lg ${iconColor}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-4">
        {description}
      </p>
    </div>
  );
}