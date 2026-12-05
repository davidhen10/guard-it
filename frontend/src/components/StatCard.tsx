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
    <div className="glass-panel stat-card relative rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-semibold text-slate-400">{title}</p>
        <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconColor}`}>
          <Icon size={16} strokeWidth={2} />
        </div>
      </div>
      <h3 className="mt-5 text-[44px] font-black leading-none tracking-tight text-white [font-stretch:135%]">
        {value}
      </h3>
      <p className="mt-3 border-t border-white/[0.1] pt-3 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}
