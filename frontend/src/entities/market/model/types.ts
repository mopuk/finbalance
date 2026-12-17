export type MarketValues = {
  CURRENTVALUE: number;
  LASTVALUE: number;
  LASTCHANGEPRC: number;
  is_positive: boolean;
};

export type Candle = {
  date: string;
  close: number | string;
};

export type MarketShare = {
  secid: string;
  shortname: string;
  current_price: number | string | null;
  change_percent: number | string | null;
  candles: Candle[];
};

export type MarketOverview = {
  market_values: MarketValues;
  shares: MarketShare[];
};

export type Security = {
  secid: string;
  shortname: string;
  name: string;
  group: "SHARES" | "BONDS";
  primary_boardid: string;
};

export type Transaction = {
  id: number;
  operation_type: "BUY" | "SELL";
  security_type: "SHARES" | "BONDS";
  date: string;
  secid: string;
  shortname: string;
  primaryboard: string;
  price: string;
  quantity: number;
  created_at: string;
  updated_at: string;
};

export type PortfolioPosition = {
  secid: string;
  shortname: string;
  security_type: "SHARES" | "BONDS";
  primaryboard: string;
  quantity: number;
  avg_buy_price: string;
  current_price: string;
  cost_basis: string;
  market_value: string;
  unrealized_pnl: string;
  unrealized_pnl_percent: string;
  weight_percent: string;
};

export type PortfolioSummary = {
  total_market_value: string;
  total_cost_basis: string;
  total_unrealized_pnl: string;
  total_unrealized_pnl_percent: string;
  positions: PortfolioPosition[];
};

export type ForecastPoint = {
  year: number;
  total_contributions: string;
  pessimistic_amount: string;
  base_amount: string;
  optimistic_amount: string;
  real_base_amount: string;
};

export type PortfolioForecast = {
  portfolio: PortfolioSummary;
  metrics: {
    cagr_percent: string;
    annualized_volatility_percent: string;
    sharpe_ratio: string;
    max_drawdown_percent: string;
    observations: number;
  };
  forecast: {
    total_contributions: string;
    pessimistic_amount: string;
    base_amount: string;
    optimistic_amount: string;
    real_base_amount: string;
    by_years: ForecastPoint[];
  };
};
