import asyncio

import httpx
from constants import POPULAR_SECURITIES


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


if __name__ == "__main__":
    asyncio.run(get_securities(q="ROSN"))
