import type { ReactNode } from "react";

type NumberFieldProps = {
  id: string;
  name: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  unitHint?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  placeholder?: string;
};

export default function NumberField({
  id,
  name,
  label,
  value,
  onChange,
  unitHint,
  suffix = "₽",
  step = 1,
  min = 0,
  max,
  placeholder,
}: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700"
      >
        <span>{label}</span>
        {unitHint && (
          <span className="text-[11px] font-normal text-slate-400 shrink-0">
            {unitHint}
          </span>
        )}
      </label>

      <div className="relative flex items-center">
        <input
          id={id}
          name={name}
          type="number"
          inputMode="decimal"
          value={Number.isNaN(value) ? "" : value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          onChange={(e) => {
            const next = e.target.value === "" ? 0 : Number(e.target.value);
            onChange(Number.isFinite(next) ? next : 0);
          }}
          className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 pr-11 text-sm font-semibold text-[#0F172A] placeholder:text-slate-400 focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/15 transition-colors"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-slate-400">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

type FieldSectionCardProps = {
  title: string;
  icon: ReactNode;
  children: ReactNode;
};

export function FieldSectionCard({
  title,
  icon,
  children,
}: FieldSectionCardProps) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#0F172A]">
          {icon}
        </div>
        <h2 className="font-text text-base font-semibold text-[#0F172A]">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}
