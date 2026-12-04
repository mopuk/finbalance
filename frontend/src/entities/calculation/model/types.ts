export type CalculationMode = "compound" | "unit-economics";

export type CompoundingModel =
  | "monthly"
  | "quarterly"
  | "annual"
  | "daily"
  | "simple";

export type CompoundInputsSnapshot = {
  startCapital: number;
  monthlyIncome: number;
  annualRate: number;
  inflationRate: number;
  taxRate: number;
  rent: number;
  groceries: number;
  transport: number;
  other: number;
};

export type UnitInputsSnapshot = {
  averageCheck: number;
  variableCost: number;
  cac: number;
  fixedCosts: number;
  repeatPurchases: number;
  plannedSales: number;
};

export type SavedCalculation = {
  id: string;
  title: string;
  mode: CalculationMode;
  compoundingModel: CompoundingModel;
  compoundInputs: CompoundInputsSnapshot;
  unitInputs: UnitInputsSnapshot;
  savedAt: string;
  dateFormatted: string;
  keyResult: string;
  summaryLabel: string;
};
