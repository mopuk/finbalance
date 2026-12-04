"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  Calculator as CalculatorIcon,
  Check,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  deleteCalculationSnapshot,
  findCalculationSnapshot,
  saveCalculationSnapshot,
  useSavedCalculations,
  type SavedCalculation,
} from "@/src/entities/calculation";
import {
  calculateCompoundProjection,
  calculateUnitEconomics,
  COMPOUNDING_MODEL_OPTIONS,
  DEFAULT_COMPOUND_INPUTS,
  DEFAULT_UNIT_INPUTS,
  formatRubles,
} from "../model/calculations";
import type {
  CalculatorMode,
  CompoundingModel,
  CompoundInputs,
  UnitEconomicsInputs,
} from "../model/types";
import CompoundForm from "./CompoundForm";
import CompoundResults from "./CompoundResults";
import UnitEconomicsForm from "./UnitEconomicsForm";
import UnitEconomicsResults from "./UnitEconomicsResults";

export default function Calculator() {
  const searchParams = useSearchParams();
  const loadId = searchParams.get("load");

  const [mode, setMode] = useState<CalculatorMode>("compound");
  const [compoundingModel, setCompoundingModel] =
    useState<CompoundingModel>("monthly");
  const [compoundInputs, setCompoundInputs] = useState<CompoundInputs>(
    DEFAULT_COMPOUND_INPUTS
  );
  const [unitInputs, setUnitInputs] =
    useState<UnitEconomicsInputs>(DEFAULT_UNIT_INPUTS);

  const savedCalculations = useSavedCalculations();
  const [justSaved, setJustSaved] = useState(false);
  const [justCalculated, setJustCalculated] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loadId) return;
    const item = findCalculationSnapshot(loadId);
    if (!item) return;

    const timer = window.setTimeout(() => {
      setMode(item.mode);
      setCompoundingModel(item.compoundingModel);
      setCompoundInputs(item.compoundInputs);
      setUnitInputs(item.unitInputs);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadId]);

  const compoundResult = useMemo(
    () => calculateCompoundProjection(compoundInputs, compoundingModel),
    [compoundInputs, compoundingModel]
  );

  const unitResult = useMemo(
    () => calculateUnitEconomics(unitInputs),
    [unitInputs]
  );

  const handleCompoundFieldChange = <K extends keyof CompoundInputs>(
    field: K,
    value: CompoundInputs[K]
  ) => {
    setCompoundInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleUnitFieldChange = <K extends keyof UnitEconomicsInputs>(
    field: K,
    value: UnitEconomicsInputs[K]
  ) => {
    setUnitInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setJustCalculated(true);
    window.setTimeout(() => setJustCalculated(false), 1200);
    if (window.innerWidth < 1024 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleReset = () => {
    if (mode === "compound") {
      setCompoundInputs(DEFAULT_COMPOUND_INPUTS);
      setCompoundingModel("monthly");
    } else {
      setUnitInputs(DEFAULT_UNIT_INPUTS);
    }
  };

  const handleSave = () => {
    const now = new Date();
    const title =
      mode === "compound"
        ? `Накопления: ${formatRubles(compoundResult.remainderMonthly)}/мес (${compoundInputs.annualRate}%)`
        : `Unit-экономика: чек ${formatRubles(unitInputs.averageCheck)} · ${unitInputs.plannedSales} шт.`;

    const keyResult =
      mode === "compound"
        ? formatRubles(compoundResult.tenYear.total)
        : unitResult.bepUnits !== null
          ? `Точка безубыточности: ${unitResult.bepUnits} шт.`
          : "BEP недостижима";

    const summaryLabel =
      mode === "compound"
        ? `Капитал 10л: ${keyResult}`
        : `${keyResult} · LTV/CAC ${
            unitResult.ltvCacRatio !== null
              ? `${unitResult.ltvCacRatio.toFixed(1)}x`
              : "∞"
          }`;

    const entry: SavedCalculation = {
      id: `${Date.now()}`,
      title,
      mode,
      compoundingModel,
      compoundInputs,
      unitInputs,
      savedAt: now.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      dateFormatted: now.toLocaleDateString("ru-RU"),
      keyResult,
      summaryLabel,
    };

    saveCalculationSnapshot(entry);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const handleRestoreSaved = (item: SavedCalculation) => {
    setMode(item.mode);
    setCompoundingModel(item.compoundingModel);
    setCompoundInputs(item.compoundInputs);
    setUnitInputs(item.unitInputs);
  };

  return (
    <section className="py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <nav aria-label="Хлебные крошки" className="mb-3">
          <ol className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <li>
              <Link
                href="/"
                className="hover:text-[#0F172A] transition-colors"
              >
                Главная
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-slate-600" aria-current="page">
              Калькулятор
            </li>
          </ol>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div className="max-w-2xl">
            <h1 className="font-title font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
              {mode === "compound"
                ? "Калькулятор капитала и накоплений"
                : "Калькулятор Unit-экономики бизнеса"}
            </h1>
            <p className="mt-2 font-text text-sm sm:text-base text-slate-600 leading-relaxed">
              {mode === "compound"
                ? "Введите исходные данные доходов, расходов и доходности для моделирования вашего капитала."
                : "Оцените маржинальность, точку безубыточности и эффективность привлечения клиентов (LTV / CAC)."}
            </p>
          </div>

          {mode === "compound" && (
            <div className="relative shrink-0">
              <label htmlFor="compound_model_select" className="sr-only">
                Модель сложных процентов
              </label>
              <div className="relative flex items-center">
                <SlidersHorizontal
                  className="pointer-events-none absolute left-3 w-3.5 h-3.5 text-[#16A34A]"
                  aria-hidden="true"
                />
                <select
                  id="compound_model_select"
                  name="compound_model"
                  value={compoundingModel}
                  onChange={(e) =>
                    setCompoundingModel(e.target.value as CompoundingModel)
                  }
                  className="appearance-none rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-8 pr-8 text-xs font-semibold text-[#0F172A] hover:border-slate-300 focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/15 cursor-pointer transition-colors"
                >
                  {COMPOUNDING_MODEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.selectLabel}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 w-3.5 h-3.5 text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(340px,420px)_1fr] gap-6 items-start">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <label
                htmlFor="calculator-mode"
                className="block font-text text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2"
              >
                Режим расчёта
              </label>
              <div className="relative flex items-center">
                <select
                  id="calculator-mode"
                  name="calculator_mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as CalculatorMode)}
                  className="w-full appearance-none rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 pr-9 text-sm font-semibold text-[#0F172A] focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/15 cursor-pointer transition-colors"
                >
                  <option value="compound">
                    Сложный процент и накопления
                  </option>
                  <option value="unit-economics">
                    Unit-экономика бизнеса
                  </option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 w-4 h-4 text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>

            {mode === "compound" ? (
              <CompoundForm
                inputs={compoundInputs}
                savingsRatePercent={compoundResult.savingsRatePercent}
                onChange={handleCompoundFieldChange}
              />
            ) : (
              <UnitEconomicsForm
                inputs={unitInputs}
                onChange={handleUnitFieldChange}
              />
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                {justCalculated ? (
                  <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                ) : (
                  <CalculatorIcon
                    className="w-4 h-4 text-slate-300"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {justCalculated ? "Расчёт обновлён" : "Рассчитать прогноз"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F172A] transition-colors cursor-pointer"
              >
                {justSaved ? (
                  <Check
                    className="w-4 h-4 text-[#16A34A]"
                    aria-hidden="true"
                  />
                ) : (
                  <Bookmark
                    className="w-4 h-4 text-slate-500"
                    aria-hidden="true"
                  />
                )}
                <span>{justSaved ? "Сохранено" : "Сохранить расчёт"}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw
                  className="w-4 h-4 text-slate-500"
                  aria-hidden="true"
                />
                <span>Сбросить</span>
              </button>
            </div>

            {savedCalculations.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-text text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Сохранённые расчёты
                  </span>
                  <Link
                    href="/profile"
                    className="text-[11px] font-medium text-[#16A34A] hover:underline"
                  >
                    Все в профиле ({savedCalculations.length})
                  </Link>
                </div>
                <ul className="flex flex-col gap-2">
                  {savedCalculations.slice(0, 5).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleRestoreSaved(item)}
                        className="flex-1 text-left hover:text-[#16A34A] transition-colors cursor-pointer min-w-0"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#0F172A]">
                            {item.mode === "compound"
                              ? "Сложный процент"
                              : "Unit-экономика"}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {item.savedAt}
                          </span>
                        </div>
                        <div className="text-slate-600 truncate">
                          {item.summaryLabel}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCalculationSnapshot(item.id)}
                        aria-label="Удалить сохранённый расчёт"
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </form>

          <div ref={resultsRef}>
            {mode === "compound" ? (
              <CompoundResults
                inputs={compoundInputs}
                compoundingModel={compoundingModel}
                result={compoundResult}
              />
            ) : (
              <UnitEconomicsResults inputs={unitInputs} result={unitResult} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
