"use client";

import { Briefcase, TrendingUp } from "lucide-react";
import type { UnitEconomicsInputs } from "../model/types";
import NumberField, { FieldSectionCard } from "./NumberField";

type UnitEconomicsFormProps = {
  inputs: UnitEconomicsInputs;
  onChange: <K extends keyof UnitEconomicsInputs>(
    field: K,
    value: UnitEconomicsInputs[K]
  ) => void;
};

export default function UnitEconomicsForm({
  inputs,
  onChange,
}: UnitEconomicsFormProps) {
  return (
    <div className="flex flex-col gap-5">
      <FieldSectionCard
        title="Параметры Unit-экономики"
        icon={<Briefcase className="w-4 h-4" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-4">
          <NumberField
            id="averageCheck"
            name="averageCheck"
            label="Средний чек"
            unitHint="₽ (выручка с продажи)"
            suffix="₽"
            step={100}
            value={inputs.averageCheck}
            onChange={(val) => onChange("averageCheck", val)}
          />
          <NumberField
            id="variableCost"
            name="variableCost"
            label="Переменные расходы на клиента/сделку"
            unitHint="₽ / сделка"
            suffix="₽"
            step={100}
            value={inputs.variableCost}
            onChange={(val) => onChange("variableCost", val)}
          />
          <NumberField
            id="cac"
            name="cac"
            label="Стоимость привлечения клиента — CAC"
            unitHint="₽ / клиент"
            suffix="₽"
            step={100}
            value={inputs.cac}
            onChange={(val) => onChange("cac", val)}
          />
        </div>
      </FieldSectionCard>

      <FieldSectionCard
        title="Масштаб и постоянные затраты"
        icon={<TrendingUp className="w-4 h-4" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-4">
          <NumberField
            id="fixedCosts"
            name="fixedCosts"
            label="Постоянные расходы в месяц"
            unitHint="₽ / мес."
            suffix="₽"
            step={5000}
            value={inputs.fixedCosts}
            onChange={(val) => onChange("fixedCosts", val)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              id="repeatPurchases"
              name="repeatPurchases"
              label="Среднее число покупок на клиента (для LTV)"
              suffix="шт."
              step={0.5}
              min={0.1}
              value={inputs.repeatPurchases}
              onChange={(val) => onChange("repeatPurchases", val)}
            />
            <NumberField
              id="plannedSales"
              name="plannedSales"
              label="Плановый объём продаж в месяц"
              suffix="шт."
              step={5}
              value={inputs.plannedSales}
              onChange={(val) => onChange("plannedSales", val)}
            />
          </div>
        </div>
      </FieldSectionCard>
    </div>
  );
}
