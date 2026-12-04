import type {
  BreakEvenChartPoint,
  CompoundingModel,
  CompoundInputs,
  CompoundResult,
  CompoundYearPoint,
  UnitEconomicsInputs,
  UnitEconomicsResult,
  UnitScenarioRow,
} from "./types";

export const DEFAULT_COMPOUND_INPUTS: CompoundInputs = {
  startCapital: 100000,
  monthlyIncome: 120000,
  annualRate: 12,
  inflationRate: 0,
  taxRate: 0,
  rent: 35000,
  groceries: 25000,
  transport: 8000,
  other: 12000,
};

export const DEFAULT_UNIT_INPUTS: UnitEconomicsInputs = {
  averageCheck: 5000,
  variableCost: 1800,
  cac: 2500,
  fixedCosts: 200000,
  repeatPurchases: 3,
  plannedSales: 150,
};

export const COMPOUNDING_MODEL_OPTIONS: Array<{
  value: CompoundingModel;
  selectLabel: string;
  badgeLabel: string;
}> = [
  {
    value: "monthly",
    selectLabel: "Модель сложных процентов: Ежемесячно",
    badgeLabel: "ежем. капитализация",
  },
  {
    value: "quarterly",
    selectLabel: "Модель сложных процентов: Ежеквартально",
    badgeLabel: "ежекварт. капитализация",
  },
  {
    value: "annual",
    selectLabel: "Модель сложных процентов: Ежегодно",
    badgeLabel: "ежегод. капитализация",
  },
  {
    value: "daily",
    selectLabel: "Модель сложных процентов: Ежедневно",
    badgeLabel: "ежедн. капитализация",
  },
  {
    value: "simple",
    selectLabel: "Модель начисления: Простые проценты",
    badgeLabel: "простые проценты",
  },
];

const TABLE_MILESTONE_YEARS = new Set([1, 2, 3, 4, 5, 7, 10]);

export function formatRubles(value: number): string {
  return `${Math.round(value).toLocaleString("ru-RU")} ₽`;
}

export function formatSignedRubles(value: number): string {
  const rounded = Math.round(value);
  const absFormatted = Math.abs(rounded).toLocaleString("ru-RU");
  if (rounded > 0) return `+${absFormatted} ₽`;
  if (rounded < 0) return `−${absFormatted} ₽`;
  return "0 ₽";
}

export function formatCompactRubles(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M ₽`;
  }
  return formatRubles(value);
}

export function formatAxisTick(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}K`;
  }
  return String(value);
}

export function formatYearLabel(year: number): string {
  if (year === 1) return "1 год";
  if (year >= 2 && year <= 4) return `${year} года`;
  return `${year} лет`;
}

function clampNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function calculateGrossBalanceForYear(
  startCapital: number,
  monthlyContribution: number,
  annualRatePercent: number,
  years: number,
  model: CompoundingModel
): { total: number; contributed: number } {
  const r = annualRatePercent / 100;
  const totalMonths = years * 12;
  const contributed = startCapital + monthlyContribution * totalMonths;

  if (r === 0) {
    return { total: contributed, contributed };
  }

  let balance = startCapital;

  if (model === "simple") {
    const interestFromInitial = startCapital * r * years;
    let interestFromMonthly = 0;
    for (let m = 1; m <= totalMonths; m++) {
      const remainingYears = (totalMonths - m) / 12;
      interestFromMonthly += monthlyContribution * r * remainingYears;
    }
    balance = contributed + interestFromInitial + interestFromMonthly;
    return { total: balance, contributed };
  }

  if (model === "daily") {
    const monthlyEquivalentFactor = Math.pow(1 + r / 365, 365 / 12);
    for (let m = 1; m <= totalMonths; m++) {
      balance = balance * monthlyEquivalentFactor + monthlyContribution;
    }
    return { total: balance, contributed };
  }

  const periodsPerYear =
    model === "quarterly" ? 4 : model === "annual" ? 1 : 12;
  const periodRate = r / periodsPerYear;
  const monthsPerPeriod = 12 / periodsPerYear;

  for (let m = 1; m <= totalMonths; m++) {
    if (m % monthsPerPeriod === 0) {
      balance = balance * (1 + periodRate) + monthlyContribution;
    } else {
      balance += monthlyContribution;
    }
  }

  return { total: balance, contributed };
}

export function calculateCompoundProjection(
  rawInputs: CompoundInputs,
  model: CompoundingModel
): CompoundResult {
  const startCapital = clampNonNegative(rawInputs.startCapital);
  const monthlyIncome = clampNonNegative(rawInputs.monthlyIncome);
  const annualRate = clampNonNegative(rawInputs.annualRate);
  const inflationRate = clampNonNegative(rawInputs.inflationRate);
  const taxRate = Math.min(100, clampNonNegative(rawInputs.taxRate));

  const expensesMonthly =
    clampNonNegative(rawInputs.rent) +
    clampNonNegative(rawInputs.groceries) +
    clampNonNegative(rawInputs.transport) +
    clampNonNegative(rawInputs.other);

  const remainderMonthly = Math.max(0, monthlyIncome - expensesMonthly);
  const savingsRatePercent =
    monthlyIncome > 0
      ? Math.min(100, Math.max(0, (remainderMonthly / monthlyIncome) * 100))
      : 0;

  const yearlySeries: CompoundYearPoint[] = [];

  for (let year = 1; year <= 10; year++) {
    const { total: grossTotal, contributed } = calculateGrossBalanceForYear(
      startCapital,
      remainderMonthly,
      annualRate,
      year,
      model
    );

    const grossInterest = Math.max(0, grossTotal - contributed);
    const netInterest = grossInterest * (1 - taxRate / 100);
    const netTotal = contributed + netInterest;
    const inflationFactor = Math.pow(1 + inflationRate / 100, year);
    const realTotal = inflationFactor > 0 ? netTotal / inflationFactor : netTotal;

    yearlySeries.push({
      year,
      label: formatYearLabel(year),
      contributed: Math.round(contributed),
      interest: Math.round(netInterest),
      total: Math.round(netTotal),
      realTotal: Math.round(realTotal),
    });
  }

  const fiveYear = yearlySeries[4];
  const tenYear = yearlySeries[9];
  const tableRows = yearlySeries.filter((point) =>
    TABLE_MILESTONE_YEARS.has(point.year)
  );

  return {
    expensesMonthly: Math.round(expensesMonthly),
    remainderMonthly: Math.round(remainderMonthly),
    savingsRatePercent,
    fiveYear,
    tenYear,
    yearlySeries,
    tableRows,
  };
}

export function calculateUnitEconomics(
  rawInputs: UnitEconomicsInputs
): UnitEconomicsResult {
  const averageCheck = clampNonNegative(rawInputs.averageCheck);
  const variableCost = clampNonNegative(rawInputs.variableCost);
  const cac = clampNonNegative(rawInputs.cac);
  const fixedCosts = clampNonNegative(rawInputs.fixedCosts);
  const repeatPurchases = Math.max(
    0.1,
    clampNonNegative(rawInputs.repeatPurchases)
  );
  const plannedSales = Math.max(0, Math.round(clampNonNegative(rawInputs.plannedSales)));

  const unitMarginPerOrder = averageCheck - variableCost;
  const marginPercent =
    averageCheck > 0 ? (unitMarginPerOrder / averageCheck) * 100 : 0;

  const ltv = unitMarginPerOrder * repeatPurchases;
  const clientMargin = ltv - cac;
  const ltvCacRatio = cac > 0 ? ltv / cac : null;

  const amortizedCacPerSale = cac / repeatPurchases;
  const variableAndCacPerSale = variableCost + amortizedCacPerSale;
  const netContributionPerSale = averageCheck - variableAndCacPerSale;

  const bepUnits =
    netContributionPerSale > 0
      ? Math.ceil(fixedCosts / netContributionPerSale)
      : null;
  const bepRevenue = bepUnits !== null ? bepUnits * averageCheck : null;

  const maxChartVolume = Math.max(
    plannedSales * 2,
    bepUnits !== null ? Math.ceil(bepUnits * 1.6) : 0,
    20
  );

  const rawVolumes = new Set<number>([0]);
  const steps = 8;
  for (let i = 1; i <= steps; i++) {
    rawVolumes.add(Math.round((maxChartVolume * i) / steps));
  }
  if (bepUnits !== null && bepUnits > 0 && bepUnits <= maxChartVolume) {
    rawVolumes.add(bepUnits);
  }
  if (plannedSales > 0 && plannedSales <= maxChartVolume) {
    rawVolumes.add(plannedSales);
  }

  const sortedVolumes = Array.from(rawVolumes).sort((a, b) => a - b);
  const chartSeries: BreakEvenChartPoint[] = sortedVolumes.map((volume) => ({
    volume,
    label: `${volume} шт.`,
    revenue: Math.round(volume * averageCheck),
    totalCost: Math.round(fixedCosts + volume * variableAndCacPerSale),
  }));

  const makeScenario = (
    key: string,
    label: string,
    volume: number,
    options?: { isBreakEven?: boolean; isPlan?: boolean }
  ): UnitScenarioRow => {
    const revenue = Math.round(volume * averageCheck);
    const totalCost = Math.round(fixedCosts + volume * variableAndCacPerSale);
    return {
      key,
      label,
      volume,
      revenue,
      totalCost,
      profit: revenue - totalCost,
      isBreakEven: options?.isBreakEven,
      isPlan: options?.isPlan,
    };
  };

  const scenarios: UnitScenarioRow[] = [
    makeScenario("50", "50% от плана", Math.round(plannedSales * 0.5)),
    makeScenario("100", "100% от плана", plannedSales, { isPlan: true }),
    makeScenario("150", "150% от плана", Math.round(plannedSales * 1.5)),
    makeScenario("200", "200% от плана", Math.round(plannedSales * 2)),
  ];

  if (bepUnits !== null) {
    const exactMatch = scenarios.find((s) => s.volume === bepUnits);
    if (exactMatch) {
      exactMatch.isBreakEven = true;
      exactMatch.label = `${exactMatch.label} (BEP)`;
    } else {
      scenarios.push(
        makeScenario("bep", "Точка безубыточности (100% BEP)", bepUnits, {
          isBreakEven: true,
        })
      );
      scenarios.sort((a, b) => a.volume - b.volume);
    }
  }

  return {
    unitMarginPerOrder: Math.round(unitMarginPerOrder),
    marginPercent,
    ltv: Math.round(ltv),
    clientMargin: Math.round(clientMargin),
    ltvCacRatio,
    netContributionPerSale,
    bepUnits,
    bepRevenue: bepRevenue !== null ? Math.round(bepRevenue) : null,
    chartSeries,
    scenarios,
  };
}
