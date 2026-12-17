import asyncio
import ssl
from datetime import date, timedelta

import certifi
import httpx
from django.conf import settings

from ..models import SecurityGroup
from ..types import Candle, MarketData, MarketValues, Security
from . import POPULAR_SECURITIES

SECURITY_GROUP_TO_MOEX_GROUP: dict[SecurityGroup, str] = {
    SecurityGroup.SHARE: "stock_shares",
    SecurityGroup.BOND: "stock_bonds",
}

SECURITY_GROUP_TO_MARKET: dict[SecurityGroup, str] = {
    SecurityGroup.SHARE: "shares",
    SecurityGroup.BOND: "bonds",
}


def get_moex_ssl_context() -> ssl.SSLContext:
    """Create a verified TLS context with system roots and the MOEX CA bundle."""
    context = ssl.create_default_context(cafile=certifi.where())
    context.load_verify_locations(cafile=str(settings.CERT_PATH))
    return context


async def query_securities(
    client: httpx.AsyncClient,
    q: str | None,
    security_group: SecurityGroup,
    is_trading: bool = True,
) -> list[Security]:
    """Search one MOEX security group and normalize the returned security rows."""
    response = await client.get(
        "https://iss.moex.com/iss/securities.json",
        params={
            "q": q,
            "is_trading": 1 if is_trading else 0,
            "group_by": "group",
            "group_by_filter": SECURITY_GROUP_TO_MOEX_GROUP[security_group],
            "securities.columns": "secid,shortname,name,group,primary_boardid",
        },
        timeout=5.0,
    )
    response.raise_for_status()

    payload = response.json()
    columns = payload.get("securities", {}).get("columns", [])
    moex_group = SECURITY_GROUP_TO_MOEX_GROUP[security_group]
    securities: list[Security] = []
    for row in payload.get("securities", {}).get("data", []):
        if row[3] != moex_group:
            continue
        values = dict(zip(columns, row))
        securities.append(
            {
                "secid": values["secid"],
                "shortname": values["shortname"],
                "name": values["name"],
                "group": security_group,
                "primary_boardid": values["primary_boardid"],
            }
        )
    return securities


async def get_securities(
    q: str | None, is_trading: bool = True, security_group: SecurityGroup | None = None
) -> dict[str, list[Security]]:
    """Return popular securities for a blank query or search MOEX by group."""
    if not q or not q.strip():
        return POPULAR_SECURITIES

    async with httpx.AsyncClient(verify=get_moex_ssl_context()) as client:
        if security_group is None:
            response = await asyncio.gather(
                query_securities(client, q, SecurityGroup.SHARE, is_trading=is_trading),
                query_securities(client, q, SecurityGroup.BOND, is_trading=is_trading),
            )
            shares_json = response[0]
            bonds_json = response[1]

            return {"stock_shares": shares_json, "stock_bonds": bonds_json}
        elif (
            security_group == SecurityGroup.SHARE
            or security_group == SecurityGroup.BOND
        ):
            response = await query_securities(client, q, security_group, is_trading)
            return {SECURITY_GROUP_TO_MOEX_GROUP[security_group]: response}
        else:
            raise ValueError(
                "security_group should be either None, 'SHARES' or 'BONDS'"
            )


async def get_market_index_values(client: httpx.AsyncClient) -> MarketValues:
    """Read IMOEX's current and previous values from the MOEX ISS API."""
    marketdata_response = await client.get(
        "https://iss.moex.com/iss/engines/stock/markets/index/securities/IMOEX.json",
        params={"iss.meta": "off"},
    )
    marketdata_response.raise_for_status()
    payload = marketdata_response.json()
    marketdata_json = payload.get("marketdata")
    if not isinstance(marketdata_json, dict):
        raise ValueError("MOEX response does not contain marketdata")

    columns = marketdata_json.get("columns")
    rows = marketdata_json.get("data")
    if not columns or not rows:
        raise ValueError("MOEX response contains no market index data")

    marketdata = dict(zip(columns, rows[0]))
    current_value = marketdata.get("CURRENTVALUE")
    last_value = marketdata.get("LASTVALUE")
    difference = marketdata.get("LASTCHANGEPRC")
    if current_value is None or last_value is None or difference is None:
        raise ValueError("MOEX response is missing market index values")
    values: MarketValues = {
        "CURRENTVALUE": current_value,
        "LASTVALUE": last_value,
        "LASTCHANGEPRC": difference,
        "is_positive": current_value > last_value,
    }
    return values


async def get_share_candles(
    client: httpx.AsyncClient,
    item: Security,
    date_from: str,
    interval: int,
    till: str | None = None,
) -> tuple[str, list[Candle]]:
    """Fetch paginated daily closing-price candles for one MOEX security."""
    if not till:
        till = date.today().isoformat()

    market = SECURITY_GROUP_TO_MARKET.get(item["group"])
    if not market:
        raise ValueError(f"Unsupported security group: {item['group']}")

    board = item["primary_boardid"]
    secid = item["secid"]

    url = f"https://iss.moex.com/iss/engines/stock/markets/{market}/boards/{board}/securities/{secid}/candles.json"
    rows = []
    start = 0
    while True:
        response = await client.get(
            url,
            params={
                "iss.meta": "off",
                "from": date_from,
                "interval": interval,
                "candles.columns": "begin,close",
                "start": start,
                "till": till,
            },
        )
        response.raise_for_status()
        part_rows = response.json().get("candles", {}).get("data", [])
        if not part_rows:
            rows.extend(part_rows)
            break
        else:
            start += len(part_rows)
            rows.extend(part_rows)

    points: list[Candle] = [
        {"date": row[0].split(" ")[0], "close": row[1]} for row in rows
    ]
    return item["secid"], points


async def get_marketdata() -> MarketData:
    """Fetch the IMOEX snapshot and recent candles for popular shares."""
    async with httpx.AsyncClient(
        verify=get_moex_ssl_context(), timeout=10
    ) as client:
        market_values = await get_market_index_values(client)
        shares = await asyncio.gather(
            *[
                get_share_candles(
                    client,
                    security,
                    (date.today() - timedelta(days=14)).isoformat(),
                    24,
                )
                for security in POPULAR_SECURITIES["stock_shares"][:5]
            ]
        )
        shares_dict = {}
        for share in shares:
            shares_dict[share[0]] = share[1]

        return {"market_values": market_values, "shares": shares_dict}
