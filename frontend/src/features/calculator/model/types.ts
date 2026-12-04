import type {
  CalculationMode,
  CompoundingModel,
  CompoundInputsSnapshot,
  UnitInputsSnapshot,
} from "@/src/entities/calculation";

export type CalculatorMode = CalculationMode;
export type { CompoundingModel };
export type CompoundInputs = CompoundInputsSnapshot;
export type UnitEconomicsInputs = UnitInputsSnapshot;

export type CompoundYearPoint = {
  year: number;
  label: string;
  contributed: number;
  interest: number;
  total: number;
  realTotal: number;
};

export type CompoundResult = {
  expensesMonthly: number;
  remainderMonthly: number;
  savingsRatePercent: number;
  fiveYear: CompoundYearPoint;
  tenYear: CompoundYearPoint;
  yearlySeries: CompoundYearPoint[];
  tableRows: CompoundYearPoint[];
};

export type UnitScenarioRow = {
  key: string;
  label: string;
  volume: number;
  revenue: number;
  totalCost: number;
  profit: number;
  isBreakEven?: boolean;
  isPlan?: boolean;
};

export type BreakEvenChartPoint = {
  volume: number;
  label: string;
  revenue: number;
  totalCost: number;
};

export type UnitEconomicsResult = {
  unitMarginPerOrder: number;
  marginPercent: number;
  ltv: number;
  clientMargin: number;
  ltvCacRatio: number | null;
  netContributionPerSale: number;
  bepUnits: number | null;
  bepRevenue: number | null;
  chartSeries: BreakEvenChartPoint[];
  scenarios: UnitScenarioRow[];
};
