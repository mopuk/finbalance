from datetime import date, timedelta
from decimal import Decimal

import httpx
from django.core.cache import cache

from ..models import SecurityCandle
from ..types import Candle, MarketData, SecurityGroup
from . import get_marketdata, get_share_candles


async def get_or_sync_market_data() -> MarketData:
    market_data = await cache.aget("market_data")

    if market_data:
        return market_data
    else:
        market_data = await get_marketdata()
        await cache.aset("market_data", market_data, timeout=60 * 15)
        return market_data


async def get_or_sync_candles(
    client: httpx.AsyncClient, secid: str, security_group: SecurityGroup, market: str
) -> list[Candle]:
    async def get_new_candles(
        client: httpx.AsyncClient, date_from: str
    ) -> list[SecurityCandle]:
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

    if last_candle and last_candle.date < today and today.weekday() < 5:
        new_candles = await get_new_candles(client, last_candle.date.isoformat())
        if new_candles:
            await SecurityCandle.objects.abulk_create(
                new_candles,
                update_conflicts=True,
                update_fields=("close", "updated_at"),
                unique_fields=("secid", "date"),
            )
    elif last_candle is None:
        new_candles = await get_new_candles(
            client, (date.today() - timedelta(days=365)).isoformat()
        )
        if new_candles:
            await SecurityCandle.objects.abulk_create(
                new_candles,
                update_conflicts=True,
                update_fields=("close", "updated_at"),
                unique_fields=("secid", "date"),
            )

    candles_res = []
    async for candle in candles.values("date", "close"):
        candles_res.append(candle)

    return candles_res
