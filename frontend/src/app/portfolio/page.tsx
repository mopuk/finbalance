import type { Metadata } from "next";
import { PortfolioView } from "@/src/features/portfolio";

export const metadata: Metadata = {
  title: "Аналитика — FinBalance",
  description: "Аналитика портфеля, биржевые сделки и прогноз стоимости.",
};

export default function PortfolioPage() {
  return <PortfolioView />;
}
