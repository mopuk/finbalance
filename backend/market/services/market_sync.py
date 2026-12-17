import asyncio
from collections.abc import Mapping, Sequence
from datetime import date, timedelta
from decimal import Decimal

import httpx
from django.core.cache import cache

from ..models import SecurityCandle
from ..types import Candle, MarketData, SecurityGroup
from . import POPULAR_SECURITIES, get_marketdata, get_share_candles
from .moex_client import get_moex_ssl_context


async def get_or_sync_market_data() -> MarketData:
    """Return cached market overview data, refreshing the cache on a miss."""
    market_data = await cache.aget("market_data")

    if market_data is not None:
        return market_data
    else:
        market_data = await get_marketdata()
        await cache.aset("market_data", market_data, timeout=60 * 15)
        return market_data


async def get_market_overview() -> dict:
    """Prepare index and recent popular-share values for the overview endpoint."""
    market_data = await get_or_sync_market_data()
    shares = []
    for security in POPULAR_SECURITIES["stock_shares"][:5]:
        candles = [
            candle
            for candle in market_data["shares"].get(security["secid"], [])[-14:]
            if candle["close"] is not None and Decimal(str(candle["close"])) > 0
        ]
        current_price = candles[-1]["close"] if candles else None
        change_percent = None
        if len(candles) >= 2 and candles[-2]["close"]:
            previous_close = Decimal(str(candles[-2]["close"]))
            current_close = Decimal(str(candles[-1]["close"]))
            change_percent = (current_close - previous_close) / previous_close * 100

        shares.append(
            {
                "secid": security["secid"],
                "shortname": security["shortname"],
                "current_price": current_price,
                "change_percent": change_percent,
                "candles": candles,
            }
        )
    return {"market_values": market_data["market_values"], "shares": shares}


async def get_or_sync_candles(
    client: httpx.AsyncClient, secid: str, security_group: SecurityGroup, market: str
) -> list[Candle]:
    """Sync a security's daily candles on weekdays and return stored history."""
    async def get_new_candles(
        client: httpx.AsyncClient, date_from: str
    ) -> list[SecurityCandle]:
        """Fetch candles from MOEX and convert them to database model instances."""
        new_candles = [
            SecurityCandle(
                secid=secid,
                date=date.fromisoformat(str(candle["date"])),
                close=Decimal(str(candle["close"])),
                primaryboard=market,
                security_group=security_group,
            )
            for candle in (
                await get_share_candles(
                    client,
                    {
                        "secid": secid,
                        "group": security_group,
                        "primary_boardid": market,
                        "shortname": "",
                        "name": "",
                    },
                    date_from=date_from,
                    interval=24,
                )
            )[1]
        ]

        return new_candles

    candles = SecurityCandle.objects.filter(secid=secid).order_by("date")
    last_candle = await candles.alast()
    today = date.today()
    sync_key = f"market_candles_synced:{security_group}:{secid}:{today.isoformat()}"
    synced_recently = await cache.aget(sync_key)

    if today.weekday() < 5 and not synced_recently:
        if last_candle is None:
            date_from = (today - timedelta(days=365)).isoformat()
        elif last_candle.date <= today:
            date_from = last_candle.date.isoformat()
        else:
            date_from = None

        if date_from is not None:
            new_candles = await get_new_candles(client, date_from)
            if new_candles:
                await SecurityCandle.objects.abulk_create(
                    new_candles,
                    update_conflicts=True,
                    update_fields=("close", "updated_at"),
                    unique_fields=("secid", "date"),
                )
            await cache.aset(sync_key, True, timeout=60)

    candles_res = []
    async for candle in candles.values("date", "close"):
        candles_res.append(candle)

    return candles_res


async def get_portfolio_market_data(
    transactions: Sequence[Mapping[str, object]],
) -> tuple[dict[str, Decimal], dict[str, list[Candle]]]:
    """Fetch cached/synchronized histories and latest prices for portfolio assets."""
    securities = {}
    for transaction in transactions:
        secid = str(transaction["secid"])
        securities.setdefault(secid, transaction)

    async with httpx.AsyncClient(
        verify=get_moex_ssl_context(), timeout=10
    ) as client:
        results = await asyncio.gather(
            *(
                get_or_sync_candles(
                    client,
                    secid,
                    SecurityGroup(str(security["security_type"])),
                    str(security["primaryboard"]),
                )
                for secid, security in securities.items()
            )
        )

    candles_by_secid = dict(zip(securities, results))
    missing_secids = [
        secid for secid, candles in candles_by_secid.items() if not candles
    ]
    if missing_secids:
        raise ValueError(
            "No market candles available for: " + ", ".join(sorted(missing_secids))
        )
    current_prices = {
        secid: candles[-1]["close"] for secid, candles in candles_by_secid.items()
    }
    return current_prices, candles_by_secid
