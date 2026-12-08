import asyncio
from datetime import date, timedelta

import httpx

from . import POPULAR_SECURITIES


async def query_securities(
    client: httpx.AsyncClient,
    q: str | None,
    security_type: str | None,
    is_trading: bool = True,
) -> list:
    response = await client.get(
        "https://iss.moex.com/iss/securities.json",
        params={
            "q": q,
            "is_trading": 1 if is_trading else 0,
            "group_by": "group",
            "group_by_filter": security_type,
            "securities.columns": "secid,shortname,name,group,primary_boardid",
        },
    )
    response.raise_for_status()

    payload = response.json()
    columns = payload.get("securities", {}).get("columns", [])
    securities = list(
        filter(
            lambda security: security[3] == security_type,
            payload.get("securities", {}).get("data", []),
        )
    )
    if securities:
        for i in range(len(securities)):
            security = securities[i]
            security_dict = dict(zip(columns, security))
            securities[i] = security_dict
    return securities


async def get_securities(
    q: str | None, is_trading: bool = True, security_type: str | None = None
):
    if not q or not q.strip():
        return POPULAR_SECURITIES

    async with httpx.AsyncClient(verify=False) as client:
        securities = {}
        if security_type is None:
            response = await asyncio.gather(
                query_securities(
                    client, q, security_type="stock_shares", is_trading=is_trading
                ),
                query_securities(
                    client, q, security_type="stock_bonds", is_trading=is_trading
                ),
            )
            shares_json = response[0]
            bonds_json = response[1]

            securities = {"stock_shares": shares_json, "stock_bonds": bonds_json}
        elif security_type == "stock_shares" or security_type == "stock_bonds":
            response = await query_securities(client, q, security_type, is_trading)
            securities = {security_type: response}
        else:
            raise ValueError(
                "Type should be either None, 'stock_shares' or 'stock_bonds'"
            )
        return securities


async def get_market_index_values(client: httpx.AsyncClient):
    marketdata_response = await client.get(
        "https://iss.moex.com/iss/engines/stock/markets/index/securities/IMOEX.json",
        params={"iss.meta": "off"},
    )
    marketdata_response.raise_for_status()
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


GROUP_TO_MARKET: dict[str, str] = {
    "stock_shares": "shares",
    "stock_bonds": "bonds",
    "stock_index": "index",
}


async def get_share_candles(
    client: httpx.AsyncClient,
    item: dict,
    date_from: str,
    interval: int,
    till: str | None = None,
) -> tuple[str, list[dict]]:

    if not till:
        till = date.today().isoformat()

    market = GROUP_TO_MARKET.get(item["group"])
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

    points = [{"date": row[0].split(" ")[0], "close": row[1]} for row in rows]
    return item["secid"], points


async def get_marketdata() -> dict[
    str, dict[str, str] | dict[str, list[dict[str, str]]]
]:
    async with httpx.AsyncClient(verify=False, timeout=10) as client:
        market_values = await get_market_index_values(client)
        shares = await asyncio.gather(
            *[
                get_share_candles(
                    client,
                    item,
                    (date.today() - timedelta(days=14)).isoformat(),
                    24,
                )
                for item in POPULAR_SECURITIES["stock_shares"]
            ]
        )
        shares_dict = {}
        for share in shares:
            shares_dict[share[0]] = share[1]

        print(shares_dict)

        return {"market_values": market_values, "shares": shares_dict}


async def test():
    async with httpx.AsyncClient(verify=False) as client:
        item = {
            "secid": "SBER",
            "shortname": "Сбербанк",
            "name": "Сбербанк России ПАО ао",
            "group": "stock_shares",
            "primary_boardid": "TQBR",
        }
        print(
            await get_share_candles(
                client,
                item,
                (date.today() - timedelta(days=365 * 3)).isoformat(),
                24,
            )
        )


if __name__ == "__main__":
    asyncio.run(test())
