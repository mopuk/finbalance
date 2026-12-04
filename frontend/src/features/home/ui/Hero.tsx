import Link from "next/link";
import { ArrowRight, CheckCircle2, Landmark } from "lucide-react";
import { HERO_INDICATORS } from "../model/data";
import HeroCard from "./HeroCard";
import MarketOverview from "./MarketOverview";

export default function Hero() {
  return (
    <section className="py-10 sm:py-14 lg:py-16">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 flex flex-col gap-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-8 lg:gap-10 items-center">
          <div className="flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 w-fit rounded bg-slate-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              <span>Простой финансовый инструмент</span>
            </div>

            <h1 className="font-title font-bold text-4xl sm:text-5xl text-slate-950 leading-[1.12] tracking-tight">
              Управляйте личными финансами и планируйте накопления
            </h1>

            <p className="font-text text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Минималистичный сервис для точного учета бюджета, расчета сложных
              процентов и моделирования личного капитала.
            </p>

            <div className="flex flex-col gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/calculator"
                className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                <span>Открыть калькулятор</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>Без авторизации и рекламы</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  •
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Landmark
                    className="w-3.5 h-3.5 text-slate-500"
                    aria-hidden="true"
                  />
                  <span>
                    Формулы стандарта{" "}
                    <strong className="font-semibold text-slate-700">
                      МСФО / ЦБ РФ
                    </strong>
                  </span>
                </span>
              </div>
            </div>
          </div>

          <MarketOverview />
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HERO_INDICATORS.map((indicator) => (
            <HeroCard data={indicator} key={indicator.title} />
          ))}
        </ul>
      </div>
    </section>
  );
}
