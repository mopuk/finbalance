import math
import random
import statistics
from collections.abc import Mapping, Sequence
from datetime import date
from decimal import ROUND_HALF_UP, Decimal
from typing import Any, TypedDict

TRADING_DAYS_PER_YEAR = 252


def _round_money(value: Decimal | float) -> Decimal:
    """Round a monetary value to two decimal places using half-up rounding."""
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _round_percent(value: float) -> Decimal:
    """Round a percentage or ratio result to two decimal places."""
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _percentile(sorted_values: list[float], q: float) -> float:
    """Return a linearly interpolated percentile from an ascending sample."""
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
    candles: Sequence[Mapping[str, Any]],
    risk_free_rate_percent: Decimal = Decimal("15.0"),
) -> AssetMetricsResponse:
    """Calculate CAGR, annualized volatility, Sharpe ratio, and max drawdown."""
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
    """Run seeded monthly return simulations and summarize yearly outcomes."""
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


class TransactionInput(TypedDict):
    id: int
    operation_type: str
    security_type: str
    date: date
    secid: str
    shortname: str
    primaryboard: str
    price: Decimal
    quantity: int


class PortfolioPosition(TypedDict):
    secid: str
    shortname: str
    security_type: str
    primaryboard: str
    quantity: int
    avg_buy_price: Decimal
    current_price: Decimal
    cost_basis: Decimal
    market_value: Decimal
    unrealized_pnl: Decimal
    unrealized_pnl_percent: Decimal
    weight_percent: Decimal


class PortfolioSummaryResponse(TypedDict):
    total_market_value: Decimal
    total_cost_basis: Decimal
    total_unrealized_pnl: Decimal
    total_unrealized_pnl_percent: Decimal
    positions: list[PortfolioPosition]


class PortfolioAnalyticsResponse(TypedDict):
    portfolio: PortfolioSummaryResponse
    metrics: AssetMetricsResponse
    forecast: PredictiveForecastResponse


def aggregate_portfolio_positions(
    transactions: Sequence[Mapping[str, Any]],
    current_prices: Mapping[str, Decimal],
) -> PortfolioSummaryResponse:
    """Apply transactions in date order and value remaining positions."""
    ordered_tx = sorted(
        transactions,
        key=lambda tx: (tx["date"], tx.get("id", 0)),
    )

    state: dict[str, dict[str, Any]] = {}
    for tx in ordered_tx:
        secid = tx["secid"]
        qty = int(tx["quantity"])
        price = Decimal(str(tx["price"]))
        op = tx["operation_type"]

        if secid not in state:
            state[secid] = {
                "secid": secid,
                "shortname": tx["shortname"],
                "security_type": tx["security_type"],
                "primaryboard": tx["primaryboard"],
                "quantity": 0,
                "cost_basis": Decimal("0.00"),
                "avg_buy_price": Decimal("0.00"),
            }

        pos = state[secid]
        if op == "BUY":
            pos["quantity"] += qty
            pos["cost_basis"] += price * Decimal(qty)
            pos["avg_buy_price"] = pos["cost_basis"] / Decimal(pos["quantity"])
        elif op == "SELL":
            if qty > pos["quantity"]:
                raise ValueError(
                    f"Cannot sell {qty} units of {secid}: only {pos['quantity']} held"
                )
            pos["quantity"] -= qty
            pos["cost_basis"] = pos["avg_buy_price"] * Decimal(pos["quantity"])
            if pos["quantity"] == 0:
                pos["avg_buy_price"] = Decimal("0.00")
        else:
            raise ValueError(f"Unsupported operation_type: {op}")

    active_positions = [p for p in state.values() if p["quantity"] > 0]
    total_market_value = Decimal("0.00")
    total_cost_basis = Decimal("0.00")

    enriched: list[dict[str, Any]] = []
    for pos in active_positions:
        secid = pos["secid"]
        qty_dec = Decimal(pos["quantity"])
        current_price = current_prices.get(secid, pos["avg_buy_price"])
        market_value = current_price * qty_dec
        cost_basis = pos["cost_basis"]
        pnl = market_value - cost_basis
        pnl_pct = (
            (pnl / cost_basis) * Decimal("100.00")
            if cost_basis > Decimal("0.00")
            else Decimal("0.00")
        )

        total_market_value += market_value
        total_cost_basis += cost_basis
        enriched.append(
            {
                **pos,
                "current_price": current_price,
                "market_value": market_value,
                "unrealized_pnl": pnl,
                "unrealized_pnl_percent": pnl_pct,
            }
        )

    positions_out: list[PortfolioPosition] = []
    for pos in enriched:
        weight_pct = (
            (pos["market_value"] / total_market_value) * Decimal("100.00")
            if total_market_value > Decimal("0.00")
            else Decimal("0.00")
        )
        positions_out.append(
            {
                "secid": pos["secid"],
                "shortname": pos["shortname"],
                "security_type": pos["security_type"],
                "primaryboard": pos["primaryboard"],
                "quantity": pos["quantity"],
                "avg_buy_price": _round_money(pos["avg_buy_price"]),
                "current_price": _round_money(pos["current_price"]),
                "cost_basis": _round_money(pos["cost_basis"]),
                "market_value": _round_money(pos["market_value"]),
                "unrealized_pnl": _round_money(pos["unrealized_pnl"]),
                "unrealized_pnl_percent": _round_money(pos["unrealized_pnl_percent"]),
                "weight_percent": _round_money(weight_pct),
            }
        )

    positions_out.sort(key=lambda item: item["market_value"], reverse=True)

    total_pnl = total_market_value - total_cost_basis
    total_pnl_pct = (
        (total_pnl / total_cost_basis) * Decimal("100.00")
        if total_cost_basis > Decimal("0.00")
        else Decimal("0.00")
    )

    return {
        "total_market_value": _round_money(total_market_value),
        "total_cost_basis": _round_money(total_cost_basis),
        "total_unrealized_pnl": _round_money(total_pnl),
        "total_unrealized_pnl_percent": _round_money(total_pnl_pct),
        "positions": positions_out,
    }


def build_portfolio_synthetic_candles(
    positions: Sequence[PortfolioPosition],
    candles_by_secid: Mapping[str, Sequence[Mapping[str, Any]]],
    min_observations: int = 30,
) -> list[dict]:
    """Combine asset daily returns into a value-weighted portfolio price series."""
    returns_by_secid: dict[str, dict[str, float]] = {}
    weights_by_secid: dict[str, float] = {}

    for pos in positions:
        secid = pos["secid"]
        raw_candles = candles_by_secid.get(secid, [])
        valid_points = [
            (str(pt["date"]), float(pt["close"]))
            for pt in raw_candles
            if pt.get("close") is not None and float(pt["close"]) > 0.0
        ]
        if len(valid_points) < min_observations:
            continue

        daily_returns: dict[str, float] = {}
        for idx in range(1, len(valid_points)):
            dt_str, close_now = valid_points[idx]
            _, close_prev = valid_points[idx - 1]
            daily_returns[dt_str] = (close_now - close_prev) / close_prev

        returns_by_secid[secid] = daily_returns
        weights_by_secid[secid] = float(pos["market_value"])

    if not returns_by_secid:
        raise ValueError("No portfolio assets have sufficient historical candles")

    eligible = sorted(
        returns_by_secid.keys(),
        key=lambda s: len(returns_by_secid[s]),
        reverse=True,
    )
    common_dates = set(returns_by_secid[eligible[0]].keys())
    selected_secids = [eligible[0]]

    for secid in eligible[1:]:
        candidate_dates = common_dates & set(returns_by_secid[secid].keys())
        if len(candidate_dates) >= min_observations:
            common_dates = candidate_dates
            selected_secids.append(secid)

    sorted_dates = sorted(common_dates)
    if len(sorted_dates) < min_observations:
        raise ValueError("Insufficient overlapping trading dates across portfolio")

    total_weight = sum(weights_by_secid[s] for s in selected_secids)
    if total_weight <= 0.0:
        raise ValueError("Total portfolio weight must be positive")

    norm_weights = {s: weights_by_secid[s] / total_weight for s in selected_secids}

    synthetic_value = 100.0
    synthetic_candles: list[dict] = [{"date": "start", "close": synthetic_value}]
    for dt_str in sorted_dates:
        port_ret = sum(
            norm_weights[s] * returns_by_secid[s][dt_str] for s in selected_secids
        )
        synthetic_value *= 1.0 + port_ret
        synthetic_candles.append({"date": dt_str, "close": synthetic_value})

    return synthetic_candles


def calculate_portfolio_forecast(
    transactions: Sequence[Mapping[str, Any]],
    current_prices: Mapping[str, Decimal],
    candles_by_secid: Mapping[str, Sequence[Mapping[str, Any]]],
    monthly_contribution: Decimal = Decimal("0.00"),
    annual_inflation_percent: Decimal = Decimal("7.5"),
    years: int = 10,
    risk_free_rate_percent: Decimal = Decimal("15.0"),
    target_secid: str | None = None,
) -> PortfolioAnalyticsResponse:
    """Build portfolio metrics and forecasts, optionally for one held asset."""
    portfolio = aggregate_portfolio_positions(transactions, current_prices)
    positions = portfolio["positions"]
    if not positions:
        raise ValueError("Portfolio has no active positions")

    if target_secid is not None:
        selected = [p for p in positions if p["secid"] == target_secid]
        if not selected:
            raise ValueError(f"Asset {target_secid} is not in active portfolio")
        candles = candles_by_secid.get(target_secid, [])
        principal = selected[0]["market_value"]
    else:
        candles = build_portfolio_synthetic_candles(positions, candles_by_secid)
        principal = portfolio["total_market_value"]

    metrics = calculate_asset_metrics(
        candles, risk_free_rate_percent=risk_free_rate_percent
    )
    forecast = simulate_portfolio_forecast(
        principal=principal,
        monthly_contribution=monthly_contribution,
        expected_annual_return_percent=metrics["cagr_percent"],
        annual_volatility_percent=metrics["annualized_volatility_percent"],
        annual_inflation_percent=annual_inflation_percent,
        years=years,
    )

    return {
        "portfolio": portfolio,
        "metrics": metrics,
        "forecast": forecast,
    }
