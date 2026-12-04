"use client";

import { Award, Banknote, PiggyBank, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useIsClient } from "@/src/shared/lib/useIsClient";
import AnimatedNumber from "@/src/shared/ui/AnimatedNumber";
import {
  COMPOUNDING_MODEL_OPTIONS,
  formatAxisTick,
  formatCompactRubles,
  formatRubles,
  formatSignedRubles,
} from "../model/calculations";
import type {
  CompoundingModel,
  CompoundInputs,
  CompoundResult,
} from "../model/types";
import FormulaCard from "./FormulaCard";
import KpiCard from "./KpiCard";

type CompoundResultsProps = {
  inputs: CompoundInputs;
  compoundingModel: CompoundingModel;
  result: CompoundResult;
};

type ChartTooltipProps = {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    payload?: {
      label: string;
      contributed: number;
      interest: number;
      total: number;
      realTotal: number;
    };
  }>;
  showInflation: boolean;
};

function CompoundChartTooltip({
  active,
  payload,
  showInflation,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 shadow-sm text-xs">
      <div className="mb-1.5 font-bold text-[#0F172A]">{point.label}</div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">Вложено средств:</span>
          <span className="font-semibold text-[#0F172A]">
            {formatRubles(point.contributed)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">Начисленный доход:</span>
          <span className="font-semibold text-[#16A34A]">
            {formatSignedRubles(point.interest)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 mt-0.5">
          <span className="font-medium text-slate-700">Итоговый капитал:</span>
          <span className="font-bold text-[#0F172A]">
            {formatRubles(point.total)}
          </span>
        </div>
        {showInflation && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-500">С учётом инфляции:</span>
            <span className="font-semibold text-slate-700">
              {formatRubles(point.realTotal)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CompoundResults({
  inputs,
  compoundingModel,
  result,
}: CompoundResultsProps) {
  const mounted = useIsClient();

  const modelBadge =
    COMPOUNDING_MODEL_OPTIONS.find((opt) => opt.value === compoundingModel)
      ?.badgeLabel ?? "ежем. капитализация";

  const hasInflation = inputs.inflationRate > 0;
  const hasTax = inputs.taxRate > 0;

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <KpiCard
          title="Суммарные расходы в месяц"
          value={
            <AnimatedNumber
              value={result.expensesMonthly}
              format={formatRubles}
            />
          }
          subtitle="Обязательные статьи бюджета"
          icon={<Banknote className="w-4 h-4" />}
        />

        <KpiCard
          title="Свободный остаток в месяц"
          value={
            <AnimatedNumber
              value={result.remainderMonthly}
              format={formatRubles}
            />
          }
          badge={{
            text: (
              <AnimatedNumber
                value={result.savingsRatePercent}
                format={(v) => `${v.toFixed(1)}% от дохода`}
              />
            ),
            variant: result.remainderMonthly > 0 ? "success" : "neutral",
          }}
          subtitle="Доступно для ежемесячного пополнения"
          icon={<PiggyBank className="w-4 h-4" />}
        />

        <KpiCard
          title="Прогноз капитала через 5 лет"
          value={
            <AnimatedNumber
              value={result.fiveYear.total}
              format={formatRubles}
            />
          }
          tone="positive"
          subtitle={
            <div className="flex flex-col gap-0.5 tabular-nums">
              <span>
                Взнос:{" "}
                <AnimatedNumber
                  value={result.fiveYear.contributed}
                  format={formatCompactRubles}
                />{" "}
                • Проценты:{" "}
                <AnimatedNumber
                  value={result.fiveYear.interest}
                  format={formatCompactRubles}
                />
              </span>
              {hasInflation && (
                <span className="text-[11px] text-slate-500">
                  В ценах сегодня:{" "}
                  <AnimatedNumber
                    value={result.fiveYear.realTotal}
                    format={formatRubles}
                  />
                </span>
              )}
            </div>
          }
          icon={<TrendingUp className="w-4 h-4" />}
        />

        <KpiCard
          title="Прогноз капитала через 10 лет"
          value={
            <AnimatedNumber
              value={result.tenYear.total}
              format={formatRubles}
            />
          }
          tone="positive"
          subtitle={
            <div className="flex flex-col gap-0.5 tabular-nums">
              <span>
                Взнос:{" "}
                <AnimatedNumber
                  value={result.tenYear.contributed}
                  format={formatCompactRubles}
                />{" "}
                • Проценты:{" "}
                <AnimatedNumber
                  value={result.tenYear.interest}
                  format={formatCompactRubles}
                />
              </span>
              {hasInflation && (
                <span className="text-[11px] text-slate-500">
                  В ценах сегодня:{" "}
                  <AnimatedNumber
                    value={result.tenYear.realTotal}
                    format={formatRubles}
                  />
                </span>
              )}
            </div>
          }
          icon={<Award className="w-4 h-4" />}
        />
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-lg sm:text-xl font-bold text-[#0F172A]">
              Траектория вложений и капитала
            </h2>
            <p className="font-text text-xs text-slate-500">
              Сравнение накопленных взносов и итогового капитала за 1–10 лет
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-2 w-2 rounded-full bg-[#0F172A]" />
              Вложено средств
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#16A34A]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
              Итоговый капитал
            </span>
          </div>
        </div>

        <div className="h-[260px] w-full min-w-0">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={result.yearlySeries}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="capitalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient
                    id="contributedFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#0F172A" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#0F172A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatAxisTick}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                />
                <Tooltip
                  content={
                    <CompoundChartTooltip showInflation={hasInflation} />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Итоговый капитал"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#capitalFill)"
                  animationDuration={550}
                  animationEasing="ease-out"
                />
                <Area
                  type="monotone"
                  dataKey="contributed"
                  name="Вложено средств"
                  stroke="#0F172A"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#contributedFill)"
                  animationDuration={550}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-lg bg-white/70 border border-[#E2E8F0]" />
          )}
        </div>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="font-title text-lg sm:text-xl font-bold text-[#0F172A]">
              Динамика роста капитала
            </h2>
            <p className="font-text text-xs text-slate-500">
              Траектория накоплений с учетом капитализации процентов
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
            <span>
              {inputs.annualRate}% год. / {modelBadge}
              {hasTax ? ` · налог ${inputs.taxRate}%` : ""}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-100/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5 sm:px-6">Год</th>
                <th className="py-3 px-4 text-right">Вложено средств</th>
                <th className="py-3 px-4 text-right">Начисленный доход</th>
                <th className="py-3 px-5 sm:px-6 text-right">
                  Итоговый капитал
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {result.tableRows.map((row) => {
                const isHighlight = row.year === 5 || row.year === 10;
                return (
                  <tr
                    key={row.year}
                    className={
                      isHighlight
                        ? "bg-white font-semibold"
                        : "bg-transparent hover:bg-white/60 transition-colors"
                    }
                  >
                    <td className="py-3.5 px-5 sm:px-6 text-[#0F172A]">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isHighlight ? "bg-[#16A34A]" : "bg-slate-400"
                          }`}
                        />
                        <span
                          className={isHighlight ? "font-bold" : "font-medium"}
                        >
                          {row.label}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-600 tabular-nums">
                      <AnimatedNumber
                        value={row.contributed}
                        format={formatRubles}
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-[#16A34A] tabular-nums">
                      <AnimatedNumber
                        value={row.interest}
                        format={formatSignedRubles}
                      />
                    </td>
                    <td className="py-3.5 px-5 sm:px-6 text-right font-bold text-[#0F172A] tabular-nums">
                      <AnimatedNumber
                        value={row.total}
                        format={formatRubles}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <FormulaCard>
        Моделирование выполнено с применением формулы аннуитета и сложных
        процентов с реинвестированием дохода:{" "}
        <span className="font-semibold text-[#0F172A]">
          S = P × (1 + r / k)^(k·t) + PMT × [((1 + r / k)^(k·t) − 1) / (r / k)]
        </span>
        , где <strong className="text-[#0F172A]">P</strong> — начальный капитал,{" "}
        <strong className="text-[#0F172A]">PMT</strong> — свободный остаток за
        период, <strong className="text-[#0F172A]">r</strong> — годовая ставка,{" "}
        <strong className="text-[#0F172A]">k</strong> — число капитализаций в
        год.
        {(hasTax || hasInflation) && (
          <span>
            {" "}
            {hasTax &&
              `Налог на доход (${inputs.taxRate}%) удерживается с начисленных процентов. `}
            {hasInflation &&
              `Реальная стоимость в сегодняшних ценах приведена с учётом инфляции ${inputs.inflationRate}% в год.`}
          </span>
        )}
      </FormulaCard>
    </div>
  );
}
