"use client";

import Link from "next/link";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { Line, LineChart } from "recharts";

type MarketInstrument = {
  ticker: string;
  company: string;
  price: string;
  change: number;
  history: { value: number }[];
};

const INSTRUMENTS: MarketInstrument[] = [
  {
    ticker: "SBER",
    company: "Сбербанк",
    price: "284,51",
    change: 0.86,
    history: [
      { value: 11 },
      { value: 14 },
      { value: 12 },
      { value: 18 },
      { value: 17 },
      { value: 22 },
      { value: 25 },
    ],
  },
  {
    ticker: "LKOH",
    company: "ЛУКОЙЛ",
    price: "6 842,00",
    change: 1.42,
    history: [
      { value: 20 },
      { value: 16 },
      { value: 19 },
      { value: 17 },
      { value: 23 },
      { value: 21 },
      { value: 26 },
    ],
  },
  {
    ticker: "YDEX",
    company: "Яндекс",
    price: "4 218,50",
    change: -0.37,
    history: [
      { value: 25 },
      { value: 22 },
      { value: 24 },
      { value: 17 },
      { value: 20 },
      { value: 15 },
      { value: 18 },
    ],
  },
  {
    ticker: "GAZP",
    company: "Газпром",
    price: "131,24",
    change: -0.62,
    history: [
      { value: 24 },
      { value: 20 },
      { value: 23 },
      { value: 17 },
      { value: 19 },
      { value: 14 },
      { value: 12 },
    ],
  },
  {
    ticker: "SU26238RMFS4",
    company: "ОФЗ-ПД 26238",
    price: "684,30",
    change: 0.12,
    history: [
      { value: 14 },
      { value: 16 },
      { value: 15 },
      { value: 18 },
      { value: 17 },
      { value: 20 },
      { value: 21 },
    ],
  },
];

export default function MarketOverview() {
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
          2 845.10 <span className="text-base font-medium text-slate-500">п.</span>
        </p>
        <span className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-[#16A34A]">
          <TrendingUp className="h-4 w-4" aria-hidden="true" />
          +1.24%
        </span>
      </div>

      <ul className="divide-y divide-[#E2E8F0]">
        {INSTRUMENTS.map((instrument) => {
          const isPositive = instrument.change >= 0;
          const changeColor = isPositive ? "#16A34A" : "#DC2626";
          const ChangeIcon = isPositive ? TrendingUp : TrendingDown;

          return (
            <li
              key={instrument.ticker}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-text text-xs font-bold text-[#0F172A]">
                  {instrument.ticker}
                </p>
                <p className="truncate font-text text-[10px] text-slate-500">
                  {instrument.company}
                </p>
              </div>
              <LineChart width={56} height={26} data={instrument.history}>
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
                  {instrument.price} ₽
                </p>
                <p
                  className="inline-flex items-center justify-end gap-0.5 font-text text-[10px] font-semibold"
                  style={{ color: changeColor }}
                >
                  <ChangeIcon className="h-3 w-3" aria-hidden="true" />
                  {isPositive ? "+" : ""}
                  {instrument.change.toFixed(2)}%
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <Link
        href="/calculator"
        className="mt-1 inline-flex items-center gap-1.5 font-text text-xs font-semibold text-slate-600 transition-colors hover:text-[#16A34A]"
      >
        Открыть аналитику портфеля
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </aside>
  );
}
