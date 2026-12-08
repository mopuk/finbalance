import math
import random
import statistics
from collections.abc import Sequence
from decimal import ROUND_HALF_UP, Decimal
from typing import TypedDict

TRADING_DAYS_PER_YEAR = 252


def _round_money(value: Decimal | float) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _round_percent(value: float) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _percentile(sorted_values: list[float], q: float) -> float:
    if not sorted_values:
        return 0.0
    pos = (len(sorted_values) - 1) * q
    lower = math.floor(pos)
    upper = math.ceil(pos)
    if lower == upper:
        return sorted_values[lower]
    weight = pos - lower
    return sorted_values[lower] * (1.0 - weight) + sorted_values[upper] * weight


class AssetMetricsResponse(TypedDict):
    cagr_percent: Decimal
    annualized_volatility_percent: Decimal
    sharpe_ratio: Decimal
    max_drawdown_percent: Decimal
    observations: int


class PredictiveYearlyPoint(TypedDict):
    year: int
    total_contributions: Decimal
    pessimistic_amount: Decimal
    base_amount: Decimal
    optimistic_amount: Decimal
    real_base_amount: Decimal


class PredictiveForecastResponse(TypedDict):
    total_contributions: Decimal
    pessimistic_amount: Decimal
    base_amount: Decimal
    optimistic_amount: Decimal
    real_base_amount: Decimal
    by_years: list[PredictiveYearlyPoint]


def calculate_asset_metrics(
    candles: Sequence[dict],
    risk_free_rate_percent: Decimal = Decimal("15.0"),
) -> AssetMetricsResponse:
    prices = [
        float(point["close"])
        for point in candles
        if point.get("close") is not None and float(point["close"]) > 0.0
    ]
    if len(prices) < 30:
        raise ValueError(
            "At least 30 valid closing prices are required for reliable metrics"
        )

    log_returns = [math.log(prices[i] / prices[i - 1]) for i in range(1, len(prices))]
    n_returns = len(log_returns)

    total_growth = prices[-1] / prices[0]
    cagr = (total_growth ** (TRADING_DAYS_PER_YEAR / n_returns)) - 1.0

    daily_vol = statistics.stdev(log_returns)
    annualized_vol = daily_vol * math.sqrt(TRADING_DAYS_PER_YEAR)

    risk_free = float(risk_free_rate_percent) / 100.0
    sharpe = (cagr - risk_free) / annualized_vol if annualized_vol > 0.0 else 0.0

    running_peak = prices[0]
    max_drawdown = 0.0
    for price in prices:
        running_peak = max(price, running_peak)
        drawdown = (running_peak - price) / running_peak

        max_drawdown = max(drawdown, max_drawdown)

    return {
        "cagr_percent": _round_percent(cagr * 100.0),
        "annualized_volatility_percent": _round_percent(annualized_vol * 100.0),
        "sharpe_ratio": _round_percent(sharpe),
        "max_drawdown_percent": _round_percent(max_drawdown * 100.0),
        "observations": len(prices),
    }


def simulate_portfolio_forecast(
    principal: Decimal,
    monthly_contribution: Decimal,
    expected_annual_return_percent: Decimal,
    annual_volatility_percent: Decimal,
    annual_inflation_percent: Decimal,
    years: int,
    simulations: int = 1000,
    seed: int = 42,
) -> PredictiveForecastResponse:
    if years < 0:
        raise ValueError("Years cannot be negative")
    if simulations < 10:
        raise ValueError("Simulations count must be at least 10")

    initial = float(principal)
    monthly = float(monthly_contribution)
    annual_return = float(expected_annual_return_percent) / 100.0
    sigma = max(0.0, float(annual_volatility_percent) / 100.0)
    inflation = float(annual_inflation_percent) / 100.0

    if years == 0:
        rounded_principal = _round_money(initial)
        return {
            "total_contributions": rounded_principal,
            "pessimistic_amount": rounded_principal,
            "base_amount": rounded_principal,
            "optimistic_amount": rounded_principal,
            "real_base_amount": rounded_principal,
            "by_years": [],
        }

    dt = 1.0 / 12.0
    drift = math.log1p(max(-0.99, annual_return)) * dt
    diffusion = sigma * math.sqrt(dt)

    rng = random.Random(seed)
    paths = [initial] * simulations
    total_contributions = initial
    by_years: list[PredictiveYearlyPoint] = []

    for year in range(1, years + 1):
        for _ in range(12):
            for idx in range(simulations):
                shock = rng.gauss(0.0, 1.0)
                growth_factor = math.exp(drift + diffusion * shock)
                paths[idx] = paths[idx] * growth_factor + monthly
            total_contributions += monthly

        sorted_paths = sorted(paths)
        pessimistic = _percentile(sorted_paths, 0.10)
        base = _percentile(sorted_paths, 0.50)
        optimistic = _percentile(sorted_paths, 0.90)
        real_base = base / ((1.0 + inflation) ** year)

        by_years.append(
            {
                "year": year,
                "total_contributions": _round_money(total_contributions),
                "pessimistic_amount": _round_money(pessimistic),
                "base_amount": _round_money(base),
                "optimistic_amount": _round_money(optimistic),
                "real_base_amount": _round_money(real_base),
            }
        )

    last = by_years[-1]
    return {
        "total_contributions": last["total_contributions"],
        "pessimistic_amount": last["pessimistic_amount"],
        "base_amount": last["base_amount"],
        "optimistic_amount": last["optimistic_amount"],
        "real_base_amount": last["real_base_amount"],
        "by_years": by_years,
    }
