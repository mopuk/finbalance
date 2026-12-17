import type {
  MarketOverview,
  PortfolioForecast,
  PortfolioSummary,
  Security,
  Transaction,
} from "./types";

const MARKET_API_PATH = `${process.env.NEXT_PUBLIC_API_PATH ?? "/api"}/market`;

export class MarketApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "MarketApiError";
  }
}

function getErrorMessage(data: unknown, fallback: string): string {
  if (typeof data !== "object" || data === null) return fallback;
  const record = data as Record<string, unknown>;
  if (typeof record.detail === "string") return record.detail;
  for (const value of Object.values(record)) {
    if (typeof value === "string") return value;
    if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  }
  return fallback;
}

async function marketRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const request = () => fetch(`${MARKET_API_PATH}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  let response = await request();

  if (response.status === 401) {
    const refreshResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_PATH ?? "/api"}/auth/refresh/`,
      {
        method: "POST",
        credentials: "include",
      }
    );
    if (refreshResponse.ok) {
      response = await request();
    }
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new MarketApiError(
      getErrorMessage(data, "Не удалось выполнить запрос."),
      response.status
    );
  }
  return data as T;
}

export function getMarketOverview(): Promise<MarketOverview> {
  return marketRequest("/overview/");
}

export async function searchSecurities(
  query: string,
  securityType?: "stock_shares" | "stock_bonds"
): Promise<Security[]> {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (securityType) params.set("security_type", securityType);

  const data = await marketRequest<{
    stock_shares?: Security[];
    stock_bonds?: Security[];
  }>(`/securities/?${params.toString()}`);

  return [
    ...(data.stock_shares ?? []),
    ...(data.stock_bonds ?? []),
  ];
}

export function getTransactions(
  securityType?: "SHARES" | "BONDS",
  secid?: string
): Promise<Transaction[]> {
  const params = new URLSearchParams();
  if (securityType) params.set("security_type", securityType);
  if (secid) params.set("secid", secid);
  return marketRequest(`/transactions/?${params.toString()}`);
}

export function createTransaction(
  payload: Omit<Transaction, "id" | "created_at" | "updated_at">
): Promise<Transaction> {
  return marketRequest("/transactions/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteTransaction(id: number): Promise<void> {
  return marketRequest(`/transactions/${id}/`, { method: "DELETE" });
}

export function getPortfolio(): Promise<PortfolioSummary> {
  return marketRequest("/portfolio/");
}

export function getPortfolioForecast(params: {
  years: number;
  target_secid?: string;
  monthly_contribution: number;
  annual_inflation_percent: number;
}): Promise<PortfolioForecast> {
  const query = new URLSearchParams({
    years: String(params.years),
    monthly_contribution: String(params.monthly_contribution),
    annual_inflation_percent: String(params.annual_inflation_percent),
  });
  if (params.target_secid) query.set("target_secid", params.target_secid);
  return marketRequest(`/portfolio/forecast/?${query.toString()}`);
}
