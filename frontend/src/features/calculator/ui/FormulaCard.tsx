import type { ReactNode } from "react";

type FormulaCardProps = {
  title?: string;
  children: ReactNode;
};

export default function FormulaCard({
  title = "Математическая модель расчёта",
  children,
}: FormulaCardProps) {
  return (
    <div className="flex items-start gap-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white font-title text-base font-bold text-[#0F172A]"
        aria-hidden="true"
      >
        Σ
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-text text-xs font-bold text-[#0F172A]">{title}</h3>
        <div className="font-text text-xs leading-relaxed text-slate-600">
          {children}
        </div>
      </div>
    </div>
  );
}
