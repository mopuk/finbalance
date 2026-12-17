"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { Line, LineChart } from "recharts";
import {
  getMarketOverview,
  type MarketOverview as MarketOverviewData,
} from "@/src/entities/market";

const formatNumber = (value: number, digits = 2) =>
  new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

export default function MarketOverview() {
  const [data, setData] = useState<MarketOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMarketOverview()
      .then((overview) => {
        if (active) setData(overview);
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Не удалось загрузить котировки."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const indexValue = data?.market_values.CURRENTVALUE;
  const indexChange = Number(data?.market_values.LASTCHANGEPRC ?? 0);
  const isIndexPositive = data?.market_values.is_positive ?? indexChange >= 0;

  return (
    <aside className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-text text-xs font-semibold uppercase tracking-wider text-slate-500">
            Монитор Мосбиржи (MOEX ISS)
          </p>
          <h2 className="mt-1 font-title text-xl font-bold text-[#0F172A]">
            Индекс IMOEX
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-[#16A34A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
          Котировки MOEX • Задержка 15 мин
        </span>
      </div>

      <div className="mt-4 flex items-end gap-3 border-b border-[#E2E8F0] pb-4">
        <p className="font-text text-3xl font-bold tracking-tight text-[#0F172A]">
          {loading ? "Загрузка..." : indexValue == null ? "—" : formatNumber(indexValue)}
          {!loading && indexValue != null && (
            <span className="text-base font-medium text-slate-500"> п.</span>
          )}
        </p>
        <span
          className={`mb-1 inline-flex items-center gap-1 text-sm font-semibold ${
            isIndexPositive ? "text-[#16A34A]" : "text-[#DC2626]"
          }`}
        >
          {isIndexPositive ? (
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <TrendingDown className="h-4 w-4" aria-hidden="true" />
          )}
          {indexChange >= 0 ? "+" : ""}
          {formatNumber(indexChange)}%
        </span>
      </div>

      {error && (
        <p role="alert" className="py-3 text-xs text-rose-600">
          {error}
        </p>
      )}

      <ul className="divide-y divide-[#E2E8F0]">
        {(data?.shares ?? []).map((instrument) => {
          const change = Number(instrument.change_percent ?? 0);
          const price = instrument.current_price == null
            ? "—"
            : formatNumber(Number(instrument.current_price));
          const isPositive = change >= 0;
          const changeColor = isPositive ? "#16A34A" : "#DC2626";
          const ChangeIcon = isPositive ? TrendingUp : TrendingDown;
          const history = instrument.candles.map((candle) => ({
            value: Number(candle.close),
          }));

          return (
            <li
              key={instrument.secid}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-text text-xs font-bold text-[#0F172A]">
                  {instrument.secid}
                </p>
                <p className="truncate font-text text-[10px] text-slate-500">
                  {instrument.shortname}
                </p>
              </div>
              <LineChart width={56} height={26} data={history}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={changeColor}
                  strokeWidth={1.75}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
              <div className="min-w-[78px] text-right">
                <p className="font-text text-xs font-semibold text-[#0F172A]">
                  {price} ₽
                </p>
                <p
                  className="inline-flex items-center justify-end gap-0.5 font-text text-[10px] font-semibold"
                  style={{ color: changeColor }}
                >
                  <ChangeIcon className="h-3 w-3" aria-hidden="true" />
                  {isPositive ? "+" : ""}
                  {formatNumber(change)}%
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <Link
        href="/portfolio"
        className="mt-1 inline-flex items-center gap-1.5 font-text text-xs font-semibold text-slate-600 transition-colors hover:text-[#16A34A]"
      >
        Открыть аналитику портфеля
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </aside>
  );
}
