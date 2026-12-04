import Link from "next/link";
import { ArrowRight, BarChart3, Calculator } from "lucide-react";
import type { HomeModule, ModuleIconName } from "../model/types";

const MODULE_ICONS: Record<ModuleIconName, typeof Calculator> = {
  calculator: Calculator,
  analytics: BarChart3,
};

export default function ModuleCard({ module }: { module: HomeModule }) {
  const Icon = MODULE_ICONS[module.icon];

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 transition-all hover:border-slate-300 hover:shadow-sm">
      <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-700">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-title text-xl font-bold text-slate-950">
        {module.title}
      </h3>
      <p className="font-text text-sm leading-relaxed text-slate-600 flex-1">
        {module.description}
      </p>
      <Link
        href={module.link}
        className="mt-2 inline-flex items-center gap-1.5 w-fit font-text text-sm font-semibold text-slate-950 hover:text-emerald-700 transition-colors"
      >
        <span>{module.linkText}</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </li>
  );
}
