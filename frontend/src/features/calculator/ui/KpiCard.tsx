import type { ReactNode } from "react";

type KpiCardProps = {
  title: string;
  value: ReactNode;
  subtitle: ReactNode;
  icon: ReactNode;
  tone?: "default" | "positive" | "negative";
  badge?: {
    text: ReactNode;
    variant: "success" | "warning" | "danger" | "neutral";
  };
};

const VALUE_TONE_CLASSES: Record<NonNullable<KpiCardProps["tone"]>, string> = {
  default: "text-[#0F172A]",
  positive: "text-[#16A34A]",
  negative: "text-rose-600",
};

const BADGE_CLASSES: Record<
  NonNullable<KpiCardProps["badge"]>["variant"],
  string
> = {
  success: "bg-[#DCFCE7] text-[#16A34A]",
  warning: "bg-amber-100 text-amber-800",
  danger: "bg-rose-100 text-rose-700",
  neutral: "bg-slate-200/70 text-slate-700",
};

export default function KpiCard({
  title,
  value,
  subtitle,
  icon,
  tone = "default",
  badge,
}: KpiCardProps) {
  return (
    <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-text text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        <span className="text-slate-400 shrink-0" aria-hidden="true">
          {icon}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`font-text text-2xl sm:text-[26px] font-bold tracking-tight leading-none tabular-nums ${VALUE_TONE_CLASSES[tone]}`}
        >
          {value}
        </div>
        {badge && (
          <span
            className={`inline-flex items-center rounded px-2 py-0.5 font-text text-[11px] font-semibold ${BADGE_CLASSES[badge.variant]}`}
          >
            {badge.text}
          </span>
        )}
      </div>

      <div className="font-text text-xs text-slate-500 leading-relaxed">
        {subtitle}
      </div>
    </div>
  );
}
