import { HOME_MODULES } from "../model/data";
import ModuleCard from "./ModuleCard";

export default function Modules() {
  return (
    <section
      id="modules"
      className="bg-slate-100/80 border-y border-slate-200/70 py-14 sm:py-16"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-text text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Функциональные модули
            </p>
            <h2 className="mt-1.5 font-title text-2xl sm:text-3xl font-bold text-slate-950">
              Архитектура финансового контроля
            </h2>
          </div>
          <p className="font-text text-sm leading-relaxed text-slate-600 max-w-sm">
            Набор взаимосвязанных инструментов для моделирования индивидуального
            капитала без перегрузки данными.
          </p>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HOME_MODULES.map((module) => (
            <ModuleCard key={module.title} module={module} />
          ))}
        </ul>
      </div>
    </section>
  );
}
