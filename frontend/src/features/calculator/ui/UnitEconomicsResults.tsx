"use client";

import type { ReactNode } from "react";
import { BarChart3, Coins, Percent, Scale } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useIsClient } from "@/src/shared/lib/useIsClient";
import AnimatedNumber from "@/src/shared/ui/AnimatedNumber";
import {
  formatAxisTick,
  formatCompactRubles,
  formatRubles,
  formatSignedRubles,
} from "../model/calculations";
import type {
  UnitEconomicsInputs,
  UnitEconomicsResult,
} from "../model/types";
import FormulaCard from "./FormulaCard";
import KpiCard from "./KpiCard";

type UnitEconomicsResultsProps = {
  inputs: UnitEconomicsInputs;
  result: UnitEconomicsResult;
};

type BreakEvenTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload?: {
      label: string;
      revenue: number;
      totalCost: number;
    };
  }>;
};

function BreakEvenTooltip({ active, payload }: BreakEvenTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) {
    return null;
  }

  const point = payload[0].payload;
  const profit = point.revenue - point.totalCost;

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 shadow-sm text-xs">
      <div className="mb-1.5 font-bold text-[#0F172A]">
        Объём: {point.label}
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">Выручка:</span>
          <span className="font-semibold text-[#16A34A]">
            {formatRubles(point.revenue)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">Суммарные издержки:</span>
          <span className="font-semibold text-[#0F172A]">
            {formatRubles(point.totalCost)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 mt-0.5">
          <span className="font-medium text-slate-700">Прибыль / убыток:</span>
          <span
            className={`font-bold ${
              profit >= 0 ? "text-[#16A34A]" : "text-rose-600"
            }`}
          >
            {formatSignedRubles(profit)}
          </span>
        </div>
      </div>
    </div>
  );
}

function getLtvCacBadge(ratio: number | null): {
  valueNode: ReactNode;
  badge: {
    text: ReactNode;
    variant: "success" | "warning" | "danger" | "neutral";
  };
  tone: "default" | "positive" | "negative";
} {
  if (ratio === null) {
    return {
      valueNode: "∞",
      badge: { text: "Без затрат CAC", variant: "success" },
      tone: "positive",
    };
  }

  const animatedRatio = (
    <AnimatedNumber value={ratio} format={(v) => `${v.toFixed(1)}x`} />
  );

  if (ratio >= 3.0) {
    return {
      valueNode: animatedRatio,
      badge: {
        text: (
          <AnimatedNumber
            value={ratio}
            format={(v) => `${v.toFixed(1)}x • Эффективно`}
          />
        ),
        variant: "success",
      },
      tone: "positive",
    };
  }
  if (ratio >= 1.0) {
    return {
      valueNode: animatedRatio,
      badge: {
        text: (
          <AnimatedNumber
            value={ratio}
            format={(v) => `${v.toFixed(1)}x • Ниже нормы 3x`}
          />
        ),
        variant: "warning",
      },
      tone: "default",
    };
  }
  return {
    valueNode: animatedRatio,
    badge: {
      text: (
        <AnimatedNumber
          value={ratio}
          format={(v) => `${v.toFixed(1)}x • Убыточно`}
        />
      ),
      variant: "danger",
    },
    tone: "negative",
  };
}

export default function UnitEconomicsResults({
  inputs,
  result,
}: UnitEconomicsResultsProps) {
  const mounted = useIsClient();

  const ltvCacInfo = getLtvCacBadge(result.ltvCacRatio);

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <KpiCard
          title="Маржинальность"
          value={
            <AnimatedNumber
              value={result.marginPercent}
              format={(v) => `${v.toFixed(1)}%`}
            />
          }
          tone={result.marginPercent > 0 ? "default" : "negative"}
          subtitle={
            <span>
              Валовая маржа со сделки:{" "}
              <AnimatedNumber
                value={result.unitMarginPerOrder}
                format={formatRubles}
              />
            </span>
          }
          icon={<Percent className="w-4 h-4" />}
        />

        <KpiCard
          title="Маржа с 1 клиента"
          value={
            <AnimatedNumber
              value={result.clientMargin}
              format={formatRubles}
            />
          }
          tone={result.clientMargin >= 0 ? "positive" : "negative"}
          subtitle={
            <span>
              LTV: <AnimatedNumber value={result.ltv} format={formatRubles} />{" "}
              − CAC: <AnimatedNumber value={inputs.cac} format={formatRubles} />
            </span>
          }
          icon={<Coins className="w-4 h-4" />}
        />

        <KpiCard
          title="Точка безубыточности"
          value={
            result.bepUnits !== null ? (
              <AnimatedNumber
                value={result.bepUnits}
                format={(v) => `${Math.round(v).toLocaleString("ru-RU")} шт.`}
              />
            ) : (
              "Недостижима"
            )
          }
          tone={result.bepUnits !== null ? "default" : "negative"}
          subtitle={
            result.bepRevenue !== null ? (
              <span>
                Необходимая выручка:{" "}
                <AnimatedNumber
                  value={result.bepRevenue}
                  format={formatRubles}
                />{" "}
                / мес.
              </span>
            ) : (
              "Маржа не покрывает переменные и CAC расходы"
            )
          }
          icon={<Scale className="w-4 h-4" />}
        />

        <KpiCard
          title="LTV / CAC"
          value={ltvCacInfo.valueNode}
          tone={ltvCacInfo.tone}
          badge={ltvCacInfo.badge}
          subtitle="Целевой ориентир устойчивой модели ≥ 3.0x"
          icon={<BarChart3 className="w-4 h-4" />}
        />
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-lg sm:text-xl font-bold text-[#0F172A]">
              График точки безубыточности
            </h2>
            <p className="font-text text-xs text-slate-500">
              Зависимость выручки и суммарных издержек от объёма продаж в месяц
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-[#16A34A]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
              Выручка
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <span className="h-2 w-2 rounded-full bg-[#0F172A]" />
              Суммарные издержки
            </span>
          </div>
        </div>

        <div className="h-[260px] w-full min-w-0">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={result.chartSeries}
                margin={{ top: 14, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                  vertical={false}
                />
                <XAxis
                  dataKey="volume"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(v: number) => `${v} шт.`}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatAxisTick}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<BreakEvenTooltip />} />
                {result.bepUnits !== null && (
                  <ReferenceLine
                    x={result.bepUnits}
                    stroke="#16A34A"
                    strokeDasharray="4 4"
                    label={{
                      value: `BEP: ${result.bepUnits} шт.`,
                      position: "top",
                      fill: "#16A34A",
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Выручка"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#16A34A" }}
                  activeDot={{ r: 5 }}
                  animationDuration={550}
                  animationEasing="ease-out"
                />
                <Line
                  type="monotone"
                  dataKey="totalCost"
                  name="Суммарные издержки"
                  stroke="#0F172A"
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: "#0F172A" }}
                  activeDot={{ r: 5 }}
                  animationDuration={550}
                  animationEasing="ease-out"
                />
              </LineChart>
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
              Сценарии объёма продаж
            </h2>
            <p className="font-text text-xs text-slate-500">
              Финансовый результат при 50%, 100%, 150% и 200% от плана и в точке
              безубыточности
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
            <span>План: {inputs.plannedSales} шт. / мес.</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-100/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5 sm:px-6">Сценарий</th>
                <th className="py-3 px-4 text-right">Продажи</th>
                <th className="py-3 px-4 text-right">Выручка</th>
                <th className="py-3 px-4 text-right">Издержки</th>
                <th className="py-3 px-5 sm:px-6 text-right">
                  Прибыль / Убыток
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {result.scenarios.map((row) => {
                const isHighlight = row.isBreakEven || row.isPlan;
                return (
                  <tr
                    key={row.key}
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
                            row.isBreakEven
                              ? "bg-[#16A34A]"
                              : row.isPlan
                                ? "bg-[#0F172A]"
                                : "bg-slate-400"
                          }`}
                        />
                        <span>{row.label}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums">
                      <AnimatedNumber
                        value={row.volume}
                        format={(v) => `${Math.round(v).toLocaleString("ru-RU")} шт.`}
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-600 tabular-nums">
                      <AnimatedNumber
                        value={row.revenue}
                        format={formatCompactRubles}
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-600 tabular-nums">
                      <AnimatedNumber
                        value={row.totalCost}
                        format={formatCompactRubles}
                      />
                    </td>
                    <td
                      className={`py-3.5 px-5 sm:px-6 text-right font-bold tabular-nums ${
                        row.profit > 0
                          ? "text-[#16A34A]"
                          : row.profit < 0
                            ? "text-rose-600"
                            : "text-[#0F172A]"
                      }`}
                    >
                      <AnimatedNumber
                        value={row.profit}
                        format={formatSignedRubles}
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
        Расчёт выполнен по модели маржинального анализа:{" "}
        <span className="font-semibold text-[#0F172A]">
          LTV = (P − VC) × N
        </span>
        ,{" "}
        <span className="font-semibold text-[#0F172A]">
          BEP = FC / (P − VC − CAC / N)
        </span>
        , где <strong className="text-[#0F172A]">P</strong> — средний чек,{" "}
        <strong className="text-[#0F172A]">VC</strong> — переменные расходы на
        сделку, <strong className="text-[#0F172A]">CAC</strong> — стоимость
        привлечения клиента, <strong className="text-[#0F172A]">N</strong> —
        среднее число покупок клиента,{" "}
        <strong className="text-[#0F172A]">FC</strong> — постоянные расходы в
        месяц.
      </FormulaCard>
    </div>
  );
}
