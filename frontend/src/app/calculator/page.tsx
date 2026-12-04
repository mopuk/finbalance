import { Suspense } from "react";
import type { Metadata } from "next";
import { Calculator } from "@/src/features/calculator";

export const metadata: Metadata = {
  title: "Калькулятор — FinBalance",
  description:
    "Калькулятор сложных процентов, накоплений и Unit-экономики бизнеса.",
};

export default function CalculatorPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 text-sm text-slate-500">
          Загрузка калькулятора...
        </div>
      }
    >
      <Calculator />
    </Suspense>
  );
}
