import asyncio
from datetime import date, timedelta

import httpx

from . import POPULAR_SECURITIES, WATCHLIST


async def query_securities(
    client: httpx.AsyncClient,
    q: str | None,
    type: str | None,
    is_trading: bool = True,
) -> list:
    response = await client.get(
        "https://iss.moex.com/iss/securities.json",
        params={
            "q": q,
            "is_trading": 1 if is_trading else 0,
            "group_by": "group",
            "group_by_filter": type,
            "securities.columns": "secid,shortname,name,group,primary_boardid",
        },
    )
    response.raise_for_status()

    json = response.json()
    columns = json.get("securities", {}).get("columns", [])
    securities = list(
        filter(
            lambda security: security[3] == type,
            json.get("securities", {}).get("data", []),
        )
    )
    if securities:
        for i in range(len(securities)):
            security = securities[i]
            security_dict = dict(zip(columns, security))
            securities[i] = security_dict
    return securities


async def get_securities(
    q: str | None, is_trading: bool = True, type: str | None = None
):
    if not q or not q.strip():
        return POPULAR_SECURITIES

    async with httpx.AsyncClient(verify=False) as client:
        securities = {}
        if type is None:
            response = await asyncio.gather(
                query_securities(client, q, type="stock_shares", is_trading=is_trading),
                query_securities(client, q, type="stock_bonds", is_trading=is_trading),
            )
            shares_json = response[0]
            bonds_json = response[1]

            securities = {"stock_shares": shares_json, "stock_bonds": bonds_json}
        elif type == "stock_shares" or type == "stock_bonds":
            response = await query_securities(client, q, type)
            securities = {type: response}
        else:
            raise ValueError(
                "Type should be either None, 'stock_shares' or 'stock_bonds'"
            )
        return securities


async def get_market_index_values():
    async with httpx.AsyncClient(verify=False) as client:
        marketdata_response = await client.get(
            "https://iss.moex.com/iss/engines/stock/markets/index/securities/IMOEX.json",
            params={"iss.meta": "off"},
        )

        marketdata_json = marketdata_response.json().get("marketdata", [])

        marketdata = {}
        for data, column in zip(
            marketdata_json.get("data", [])[0], marketdata_json.get("columns", [])
        ):
            marketdata[column] = data

        current_value = marketdata.get("CURRENTVALUE", 0)
        last_value = marketdata.get("LASTVALUE", 0)
        difference = marketdata.get("LASTCHANGEPRC", 0)

        values = {
            "CURRENTVALUE": current_value,
            "LASTVALUE": last_value,
            "difference": difference,
            "is_positive": current_value > last_value,
        }
    return values


async def get_share_candles(
    client, item: dict, date_from: str, interval: int
) -> tuple[str, list[dict]]:

    response = await client.get(
        f"https://iss.moex.com/iss/engines/stock/markets/{item['market']}/boards/{item['board']}/securities/{item['secid']}/candles.json",
        params={
            "iss.meta": "off",
            "from": date_from,
            "interval": interval,
            "candles.columns": "begin,close",
        },
    )
    response.raise_for_status()

    rows = response.json().get("candles", {}).get("data", [])
    points = [{"date": row[0].split(" ")[0], "close": row[1]} for row in rows]
    return item["secid"], points


async def get_marketdata() -> dict[str, dict | list]:
    async with httpx.AsyncClient(verify=False) as client:
        market_values = await get_market_index_values()
        shares = await asyncio.gather(
            *[
                get_share_candles(
                    client,
                    item,
                    (date.today() - timedelta(days=14)).isoformat(),
                    interval=24,
                )  # Get share candles for each day starting 14 days ago
                for item in WATCHLIST
            ]
        )

        return {"market_values": market_values, "shares": shares}
