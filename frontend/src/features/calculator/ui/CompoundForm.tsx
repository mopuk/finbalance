"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, FileText, Wallet } from "lucide-react";
import AnimatedNumber from "@/src/shared/ui/AnimatedNumber";
import type { CompoundInputs } from "../model/types";
import NumberField, { FieldSectionCard } from "./NumberField";

type CompoundFormProps = {
  inputs: CompoundInputs;
  savingsRatePercent: number;
  onChange: <K extends keyof CompoundInputs>(
    field: K,
    value: CompoundInputs[K]
  ) => void;
};

export default function CompoundForm({
  inputs,
  savingsRatePercent,
  onChange,
}: CompoundFormProps) {
  const [showOptional, setShowOptional] = useState(false);

  const hasOptionalValues = inputs.inflationRate > 0 || inputs.taxRate > 0;

  return (
    <div className="flex flex-col gap-5">
      <FieldSectionCard
        title="Начальные параметры"
        icon={<Wallet className="w-4 h-4" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-4">
          <NumberField
            id="startCapital"
            name="startCapital"
            label="Начальный капитал"
            unitHint="₽ (руб.)"
            suffix="₽"
            step={1000}
            value={inputs.startCapital}
            onChange={(val) => onChange("startCapital", val)}
          />
          <NumberField
            id="monthlyIncome"
            name="monthlyIncome"
            label="Ежемесячная зарплата / доход"
            unitHint="₽ / мес."
            suffix="₽"
            step={1000}
            value={inputs.monthlyIncome}
            onChange={(val) => onChange("monthlyIncome", val)}
          />
          <NumberField
            id="annualRate"
            name="annualRate"
            label="Ожидаемая годовая доходность"
            unitHint="% годовых"
            suffix="%"
            step={0.5}
            max={200}
            value={inputs.annualRate}
            onChange={(val) => onChange("annualRate", val)}
          />

          <div className="pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setShowOptional((prev) => !prev)}
              aria-expanded={showOptional}
              className="w-full flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span>Инфляция и налог (опционально)</span>
                {!showOptional && hasOptionalValues && (
                  <span className="rounded bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-semibold text-[#16A34A]">
                    {inputs.inflationRate > 0 ? `${inputs.inflationRate}% инфл.` : ""}
                    {inputs.inflationRate > 0 && inputs.taxRate > 0 ? " · " : ""}
                    {inputs.taxRate > 0 ? `${inputs.taxRate}% налог` : ""}
                  </span>
                )}
              </span>
              {showOptional ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {showOptional && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <NumberField
                  id="inflationRate"
                  name="inflationRate"
                  label="Ожидаемая инфляция (% год.)"
                  suffix="%"
                  step={0.5}
                  max={100}
                  placeholder="7.5"
                  value={inputs.inflationRate}
                  onChange={(val) => onChange("inflationRate", val)}
                />
                <NumberField
                  id="taxRate"
                  name="taxRate"
                  label="Налог на доход (%)"
                  suffix="%"
                  step={1}
                  max={100}
                  placeholder="13"
                  value={inputs.taxRate}
                  onChange={(val) => onChange("taxRate", val)}
                />
              </div>
            )}
          </div>
        </div>
      </FieldSectionCard>

      <FieldSectionCard
        title="Фиксированные расходы"
        icon={<FileText className="w-4 h-4" aria-hidden="true" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            id="rent"
            name="rent"
            label="Жилье (аренда/ЖКХ)"
            step={1000}
            value={inputs.rent}
            onChange={(val) => onChange("rent", val)}
          />
          <NumberField
            id="groceries"
            name="groceries"
            label="Продукты питания"
            step={1000}
            value={inputs.groceries}
            onChange={(val) => onChange("groceries", val)}
          />
          <NumberField
            id="transport"
            name="transport"
            label="Транспорт"
            step={500}
            value={inputs.transport}
            onChange={(val) => onChange("transport", val)}
          />
          <NumberField
            id="other"
            name="other"
            label="Прочие расходы"
            step={500}
            value={inputs.other}
            onChange={(val) => onChange("other", val)}
          />
        </div>

        <div className="mt-6 pt-4 border-t border-[#E2E8F0]">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-slate-500">Доля сбережений от дохода</span>
            <span className="font-bold text-[#0F172A] tabular-nums">
              <AnimatedNumber
                value={savingsRatePercent}
                format={(v) => `${v.toFixed(1)}%`}
              />
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, savingsRatePercent))}%` }}
            />
          </div>
        </div>
      </FieldSectionCard>
    </div>
  );
}
