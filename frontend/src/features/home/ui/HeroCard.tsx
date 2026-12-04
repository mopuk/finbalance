import type { HeroIndicator } from "../model/types";

export default function HeroCard({ data }: { data: HeroIndicator }) {
  return (
    <li className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/90 px-5 py-4">
      <dl className="flex flex-col gap-2">
        <dt className="font-text text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {data.title}
        </dt>
        <div className="flex items-baseline justify-between gap-2">
          <dd
            className={`font-text text-2xl font-bold tracking-tight ${
              data.positive ? "text-emerald-600" : "text-slate-950"
            }`}
          >
            {data.value}
          </dd>
          <span
            className={`font-text text-xs font-semibold text-right ${
              data.positive ? "text-emerald-600" : "text-slate-600"
            }`}
          >
            {data.explanation}
          </span>
        </div>
      </dl>
      <p className="font-text text-xs leading-relaxed text-slate-500">
        {data.comment}
      </p>
    </li>
  );
}
