import asyncio

import httpx


async def query_securities(q: str | None, is_trading: bool = True):
    async with httpx.AsyncClient(verify=False) as client:
        response = await asyncio.gather(
            client.get(
                f"https://iss.moex.com/iss/securities.json?q={q}&is_trading={1 if is_trading else 0}&group_by=group&group_by_filter=stock_shares",
            ),
            client.get(
                f"https://iss.moex.com/iss/securities.json?q={q}&is_trading={1 if is_trading else 0}&group_by=group&group_by_filter=stock_bonds"
            ),
        )
        shares_json = response[0].json()
        bonds_json = response[1].json()
        share_columns = shares_json.get("securities").get("columns", [])
        share_securities = shares_json.get("securities").get("data", [])
        bond_columns = bonds_json.get("securities").get("columns", [])
        bond_securities = bonds_json.get("securities").get("data", [])

        if share_securities:
            for i in range(len(share_securities)):
                security = share_securities[i]
                security_dict = dict(zip(share_columns, security))
                share_securities[i] = security_dict

        if bond_securities:
            for i in range(len(bond_securities)):
                security = bond_securities[i]
                security_dict = dict(zip(bond_columns, security))
                bond_securities[i] = security_dict

        print(share_securities[:3])
        return share_securities


asyncio.run(query_securities("Сбер"))
