"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronDown,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  createTransaction,
  deleteTransaction,
  getPortfolio,
  getPortfolioForecast,
  getTransactions,
  searchSecurities,
  type PortfolioForecast,
  type PortfolioSummary,
  type Security,
  type Transaction,
} from "@/src/entities/market";
import { useAuth } from "@/src/entities/user";

const formatMoney = (value: string | number) =>
  new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));

const formatPercent = (value: string | number) =>
  new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(Number(value));

export default function PortfolioView() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [forecast, setForecast] = useState<PortfolioForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Security[]>([]);
  const [selectedSecurity, setSelectedSecurity] = useState<Security | null>(null);
  const [operationType, setOperationType] = useState<"BUY" | "SELL">("BUY");
  const [securityType, setSecurityType] = useState<"SHARES" | "BONDS">("SHARES");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [years, setYears] = useState(10);
  const [targetSecid, setTargetSecid] = useState("");
  const [forecastScope, setForecastScope] = useState<"portfolio" | "asset">("portfolio");
  const [positionsTab, setPositionsTab] = useState<"positions" | "history">("positions");
  const [positionFilter, setPositionFilter] = useState<"all" | "SHARES" | "BONDS">("all");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/login");
  }, [authLoading, isAuthenticated, router]);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextSummary, nextTransactions] = await Promise.all([
        getPortfolio(),
        getTransactions(),
      ]);
      setSummary(nextSummary);
      setTransactions(nextTransactions);

      if (nextSummary.positions.length > 0) {
        try {
          setForecast(
            await getPortfolioForecast({
              years: 10,
              monthly_contribution: 0,
              annual_inflation_percent: 7.5,
            })
          );
        } catch (forecastError) {
          setForecast(null);
          setError(
            forecastError instanceof Error
              ? forecastError.message
              : "Не удалось построить прогноз."
          );
        }
      } else {
        setForecast(null);
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Не удалось загрузить портфель."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    const timer = window.setTimeout(() => void loadPortfolio(), 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, isAuthenticated, loadPortfolio]);

  useEffect(() => {
    if (!search.trim()) {
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        setSearchResults(
          await searchSecurities(
            search.trim(),
            securityType === "SHARES" ? "stock_shares" : "stock_bonds"
          )
        );
      } catch {
        setSearchResults([]);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, securityType]);

  const chartData = useMemo(
    () =>
      forecast?.forecast.by_years.map((point) => ({
        year: point.year,
        base: Number(point.base_amount),
        pessimistic: Number(point.pessimistic_amount),
        optimistic: Number(point.optimistic_amount),
      })) ?? [],
    [forecast]
  );

  const applyForecast = async () => {
    setError(null);
    try {
      setForecast(
        await getPortfolioForecast({
          years,
          monthly_contribution: 0,
          annual_inflation_percent: 7.5,
          target_secid:
            forecastScope === "asset" && targetSecid
              ? targetSecid
              : undefined,
        })
      );
    } catch (caught) {
      setForecast(null);
      setError(
        caught instanceof Error
          ? caught.message
          : "Не удалось построить прогноз."
      );
    }
  };

  const submitTransaction = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSecurity) {
      setFormError("Выберите бумагу из результатов поиска.");
      return;
    }
    const quantityNumber = Number(quantity);
    const priceNumber = Number(price);
    if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) {
      setFormError("Количество должно быть больше нуля.");
      return;
    }
    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      setFormError("Цена должна быть больше нуля.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await createTransaction({
        operation_type: operationType,
        security_type: securityType,
        date,
        secid: selectedSecurity.secid,
        shortname: selectedSecurity.shortname,
        primaryboard: selectedSecurity.primary_boardid,
        price,
        quantity: quantityNumber,
      });
      setSelectedSecurity(null);
      setSearch("");
      setPrice("");
      setQuantity("");
      await loadPortfolio();
    } catch (caught) {
      setFormError(
        caught instanceof Error
          ? caught.message
          : "Не удалось сохранить транзакцию."
      );
    } finally {
      setSaving(false);
    }
  };

  const removeTransaction = async (id: number) => {
    try {
      await deleteTransaction(id);
      await loadPortfolio();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Не удалось удалить транзакцию."
      );
    }
  };

  const positions = useMemo(() => {
    const allPositions = summary?.positions ?? [];
    return positionFilter === "all"
      ? allPositions
      : allPositions.filter((position) => position.security_type === positionFilter);
  }, [summary, positionFilter]);

  if (authLoading || (!isAuthenticated && !user)) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16 text-sm text-slate-500 sm:px-10">
        Загрузка аналитики...
      </div>
    );
  }

  const pnl = Number(summary?.total_unrealized_pnl ?? 0);
  const pnlPercent = Number(summary?.total_unrealized_pnl_percent ?? 0);
  const cagr = forecast ? Number(forecast.metrics.cagr_percent) : null;
  const positivePnl = pnl >= 0;

  return (
    <section className="bg-[#FBFCFE] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <nav aria-label="Хлебные крошки" className="mb-3">
          <ol className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <li><Link href="/" className="hover:text-slate-900">Главная</Link></li>
            <li>/</li>
            <li className="text-slate-600" aria-current="page">Аналитика</li>
          </ol>
        </nav>

        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-title text-3xl font-bold tracking-tight text-slate-950 sm:text-[38px]">
              Аналитика портфеля и прогноз активов
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
              Учет биржевых транзакций, оценка текущей рыночной стоимости и предиктивное
              моделирование на основе исторических данных Мосбиржи (MOEX ISS).
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-emerald-100 bg-emerald-50/70 px-3.5 py-2 text-xs font-medium text-slate-600">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
            Котировки MOEX ISS · Задержка 15 мин
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-16 text-center text-sm text-slate-500">Загрузка аналитики портфеля...</p>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                label="Текущая стоимость портфеля"
                value={`${formatMoney(summary?.total_market_value ?? "0")} ₽`}
                footer="Рыночная оценка по текущим ценам"
              />
              <KpiCard
                label="Вложено средств (себестоимость)"
                value={`${formatMoney(summary?.total_cost_basis ?? "0")} ₽`}
                footer="Сумма совершенных покупок"
              />
              <KpiCard
                label="Бумажная прибыль / убыток"
                value={`${positivePnl ? "+" : ""}${formatMoney(pnl)} ₽`}
                valueTone={positivePnl ? "positive" : "negative"}
                badge={`${positivePnl ? "+" : ""}${formatPercent(pnlPercent)}%`}
                footer="Нереализованный финансовый результат"
              />
              <KpiCard
                label="Ожидаемая доходность (CAGR)"
                value={cagr == null ? "—" : `${formatPercent(cagr)}% год`}
                footer="Среднегодовой темп роста портфеля"
              />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
              <aside className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Plus className="h-5 w-5 text-slate-800" />
                  <h2 className="font-title text-lg font-bold text-slate-950">Добавить транзакцию</h2>
                </div>

                <form onSubmit={submitTransaction} className="space-y-4">
                  {formError && (
                    <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {formError}
                    </p>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Тикер или название бумаги (MOEX)
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        value={search}
                        onChange={(event) => {
                          setSearch(event.target.value);
                          setSelectedSecurity(null);
                          setSearchResults([]);
                        }}
                        placeholder="Например: SBER, LKOH, SU26238..."
                        className="h-11 w-full rounded-md border border-slate-200 pl-9 pr-3 text-sm outline-none transition focus:border-slate-400"
                      />
                      {searchResults.length > 0 && (
                        <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-slate-200 bg-white shadow-xl">
                          {searchResults.map((security) => (
                            <button
                              key={security.secid}
                              type="button"
                              onClick={() => {
                                setSelectedSecurity(security);
                                setSearch(security.secid);
                                setSearchResults([]);
                              }}
                              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
                            >
                              <span className="text-xs font-bold text-slate-900">{security.secid}</span>
                              <span className="truncate text-xs text-slate-500">{security.shortname}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 rounded-md bg-slate-100 p-1">
                    {(["BUY", "SELL"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setOperationType(type)}
                        className={`h-9 rounded-md text-sm font-semibold transition ${
                          operationType === type
                            ? "bg-slate-950 text-white"
                            : "text-slate-500"
                        }`}
                      >
                        {type === "BUY" ? "Покупка" : "Продажа"}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Цена за бумагу (₽)">
                      <input type="number" min="0.0001" step="0.0001" value={price} onChange={(event) => setPrice(event.target.value)} className="field-input" />
                    </Field>
                    <Field label="Количество (шт.)">
                      <input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="field-input" />
                    </Field>
                  </div>

                  <Field label="Тип бумаги">
                    <select value={securityType} onChange={(event) => {
                      setSecurityType(event.target.value as "SHARES" | "BONDS");
                      setSelectedSecurity(null);
                      setSearchResults([]);
                    }} className="field-input">
                      <option value="SHARES">Акции</option>
                      <option value="BONDS">Облигации</option>
                    </select>
                  </Field>

                  <Field label="Дата сделки">
                    <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="field-input" />
                  </Field>

                  {selectedSecurity && (
                    <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                      {selectedSecurity.secid} · {selectedSecurity.shortname} · {selectedSecurity.primary_boardid}
                    </p>
                  )}

                  <button type="submit" disabled={saving} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-slate-950 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60">
                    <Plus className="h-4 w-4" />
                    {saving ? "Сохранение..." : "Добавить в портфель"}
                  </button>
                </form>
              </aside>

              <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="mb-1 flex items-center gap-5 text-sm">
                      <span className="cursor-pointer text-slate-400">Структура активов</span>
                      <button type="button" className="border-b-2 border-slate-950 pb-2 font-bold text-slate-950">
                        Предиктивный прогноз (5–10 лет)
                      </button>
                    </div>
                  </div>
                  <button type="button" className="rounded-md border border-slate-200 p-2 text-slate-400">
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Моделирование стоимости портфеля по исторической доходности
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ForecastScopeButton
                    active={forecastScope === "portfolio"}
                    onClick={() => setForecastScope("portfolio")}
                  >
                    Весь портфель
                  </ForecastScopeButton>
                  <ForecastScopeButton
                    active={forecastScope === "asset"}
                    onClick={() => setForecastScope("asset")}
                  >
                    Инструмент
                  </ForecastScopeButton>

                  {forecastScope === "asset" && (
                    <select
                      value={targetSecid}
                      onChange={(event) => setTargetSecid(event.target.value)}
                      className="h-8 rounded-md border border-slate-200 px-2 text-xs"
                    >
                      <option value="">Выберите актив</option>
                      {summary?.positions.map((position) => (
                        <option key={position.secid} value={position.secid}>{position.secid}</option>
                      ))}
                    </select>
                  )}

                  <select
                    value={years}
                    onChange={(event) => setYears(Number(event.target.value))}
                    className="h-8 rounded-md border border-slate-950 bg-slate-950 px-2 text-xs text-white"
                  >
                    {[5, 10, 15, 20, 30].map((value) => (
                      <option key={value} value={value}>{value} лет</option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                  <span>CAGR: <b className="text-slate-950">{cagr == null ? "—" : `${formatPercent(cagr)}%`}</b></span>
                  <span>Волатильность: <b className="text-slate-950">{forecast ? `${formatPercent(forecast.metrics.annualized_volatility_percent)}%` : "—"}</b></span>
                  <span>Старт: <b className="text-slate-950">{formatMoney(summary?.total_market_value ?? "0")} ₽</b></span>
                  <button type="button" onClick={() => void applyForecast()} className="ml-auto rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 bg-accent">
                    Рассчитать
                  </button>
                </div>

                <div className="mt-3 h-[310px] w-full">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 12, right: 10, bottom: 0, left: 0 }}>
                        <CartesianGrid stroke="#dbe3ef" strokeDasharray="3 3" />
                        <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(value) => `${value} лет`} />
                        <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(value) => `${Math.round(Number(value) / 1000000)}M`.replace("0M", "0")} />
                        <Tooltip
                          formatter={(value, name) => [
                            `${formatMoney(Number(value))} ₽`,
                            name === "optimistic"
                              ? "Оптимистичный сценарий"
                              : name === "pessimistic"
                                ? "Пессимистичный сценарий"
                                : "Базовый прогноз",
                          ]}
                        />
                        <Line type="linear" dataKey="optimistic" stroke="#65A30D" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
                        <Line type="linear" dataKey="base" stroke="#22C55E" strokeWidth={2.5} dot={false} />
                        <Line type="linear" dataKey="pessimistic" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      Добавьте активную позицию для построения графика
                    </div>
                  )}
                </div>

                {forecast && (
                  <div className="mt-1 flex flex-wrap justify-center gap-6 text-[10px] text-slate-400">
                    <LegendItem color="#65A30D" dashed label="Оптимистичный сценарий (+10)" />
                    <LegendItem color="#22C55E" label="Базовый прогноз (CAGR)" />
                    <LegendItem color="#94A3B8" dashed label="Пессимистичный сценарий (-10)" />
                  </div>
                )}
              </article>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="flex flex-col gap-3 px-5 pt-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-title text-2xl font-bold text-slate-950">Состав портфеля и позиции</h2>
                  <p className="mt-1 text-xs text-slate-400">Актуальная переоценка активов на основе рыночных котировок</p>
                </div>
                <div className="flex rounded-md bg-slate-100 p-1">
                  {(["all", "SHARES", "BONDS"] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setPositionFilter(filter)}
                      className={`h-8 rounded-md px-3 text-xs font-medium ${
                        positionFilter === filter
                          ? "bg-slate-950 text-white"
                          : "text-slate-500"
                      }`}
                    >
                      {filter === "all" ? "Все активы" : filter === "SHARES" ? "Акции" : "Облигации"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 px-5">
                <div className="flex gap-6 border-b border-slate-200 text-xs">
                  <button type="button" onClick={() => setPositionsTab("positions")} className={`pb-3 ${positionsTab === "positions" ? "border-b-2 border-slate-950 font-semibold text-slate-950" : "text-slate-400"}`}>
                    Текущие позиции
                  </button>
                  <button type="button" onClick={() => setPositionsTab("history")} className={`pb-3 ${positionsTab === "history" ? "border-b-2 border-slate-950 font-semibold text-slate-950" : "text-slate-400"}`}>
                    История транзакций
                  </button>
                </div>
              </div>

              {positionsTab === "positions" ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[940px] text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3">Инструмент (тикер)</th>
                        <th className="px-3 py-3 text-right">Кол-во</th>
                        <th className="px-3 py-3 text-right">Ср. цена покупки</th>
                        <th className="px-3 py-3 text-right">Текущая цена</th>
                        <th className="px-3 py-3 text-right">Стоимость позиции</th>
                        <th className="px-3 py-3 text-right">Прибыль / убыток</th>
                        <th className="px-5 py-3 text-right">Доля</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {positions.map((position) => {
                        const positive = Number(position.unrealized_pnl) >= 0;
                        return (
                          <tr key={position.secid} className="text-sm">
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-950">{position.secid}</p>
                              <p className="mt-0.5 text-xs text-slate-400">{position.shortname}</p>
                            </td>
                            <td className="px-3 py-4 text-right tabular-nums">{position.quantity} шт.</td>
                            <td className="px-3 py-4 text-right tabular-nums">{formatMoney(position.avg_buy_price)} ₽</td>
                            <td className="px-3 py-4 text-right tabular-nums">{formatMoney(position.current_price)} ₽</td>
                            <td className="px-3 py-4 text-right font-semibold tabular-nums">{formatMoney(position.market_value)} ₽</td>
                            <td className={`px-3 py-4 text-right font-bold tabular-nums ${positive ? "text-emerald-600" : "text-rose-600"}`}>
                              {positive ? "+" : ""}{formatMoney(position.unrealized_pnl)} ₽
                              <span className="ml-1 text-[10px]">({positive ? "+" : ""}{formatPercent(position.unrealized_pnl_percent)}%)</span>
                            </td>
                            <td className="px-5 py-4 text-right font-medium tabular-nums">{formatPercent(position.weight_percent)}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {positions.length === 0 && (
                    <p className="py-12 text-center text-sm text-slate-400">Активных позиций нет.</p>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 px-5 py-3.5">
                      <div>
                        <p className="text-sm font-bold text-slate-950">
                          {transaction.secid} · {transaction.operation_type === "BUY" ? "Покупка" : "Продажа"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">{transaction.shortname} · {transaction.date}</p>
                      </div>
                      <p className="text-sm font-semibold tabular-nums">{formatMoney(transaction.price)} ₽ × {transaction.quantity}</p>
                      <button type="button" onClick={() => void removeTransaction(transaction.id)} className="rounded-md border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" aria-label="Удалить транзакцию">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {transactions.length === 0 && (
                    <p className="py-12 text-center text-sm text-slate-400">История транзакций пуста.</p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[10px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Котировки обновлены сегодня
                </span>
                <span>Позиции: {positions.length}</span>
              </div>
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        :global(.field-input) {
          height: 44px;
          width: 100%;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          background: white;
          padding: 0 12px;
          font-size: 13px;
          outline: none;
        }
        :global(.field-input:focus) {
          border-color: #94a3b8;
        }
      `}</style>
    </section>
  );
}

function KpiCard({
  label,
  value,
  footer,
  badge,
  valueTone,
}: {
  label: string;
  value: string;
  footer: string;
  badge?: string;
  valueTone?: "positive" | "negative";
}) {
  return (
    <div className="min-h-[150px] rounded-lg border border-slate-200 bg-white p-5">
      <p className="max-w-[220px] text-[11px] font-bold uppercase leading-4 tracking-wider text-slate-500">{label}</p>
      <div className="mt-3 flex items-end gap-2">
        <p className={`text-2xl font-bold tracking-tight ${
          valueTone === "positive"
            ? "text-emerald-600"
            : valueTone === "negative"
              ? "text-rose-600"
              : "text-slate-950"
        }`}>
          {value}
        </p>
        {badge && <span className="mb-0.5 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-600">{badge}</span>}
      </div>
      <p className="mt-3 text-xs leading-4 text-slate-400">{footer}</p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function ForecastScopeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={`h-8 rounded-md border px-3 text-xs ${active ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-500"}`}>
      {children}
    </button>
  );
}

function LegendItem({
  color,
  dashed,
  label,
}: {
  color: string;
  dashed?: boolean;
  label: string;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="block w-5 border-t-2" style={{ borderColor: color, borderTopStyle: dashed ? "dashed" : "solid" }} />
      {label}
    </span>
  );
}
