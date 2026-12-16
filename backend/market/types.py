from datetime import date
from decimal import Decimal
from typing import TypedDict

from .models import SecurityGroup


class Security(TypedDict):
    secid: str
    shortname: str
    name: str
    group: SecurityGroup
    primary_boardid: str


class MarketValues(TypedDict):
    CURRENTVALUE: float
    LASTVALUE: float
    LASTCHANGEPRC: float
    is_positive: bool


class Candle(TypedDict):
    date: date
    close: Decimal


class MarketData(TypedDict):
    market_values: MarketValues
    shares: dict[str, list[Candle]]
