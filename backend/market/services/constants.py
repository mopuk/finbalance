from ..models import SecurityGroup
from ..types import Security

POPULAR_SECURITIES: dict[str, list[Security]] = {
    "stock_shares": [
        {
            "secid": "SBER",
            "shortname": "Сбербанк",
            "name": "Сбербанк России ПАО ао",
            "group": SecurityGroup.SHARE,
            "primary_boardid": "TQBR",
        },
        {
            "secid": "GAZP",
            "shortname": "ГАЗПРОМ ао",
            "name": '"Газпром" (ПАО) ао',
            "group": SecurityGroup.SHARE,
            "primary_boardid": "TQBR",
        },
        {
            "secid": "LKOH",
            "shortname": "ЛУКОЙЛ",
            "name": "НК ЛУКОЙЛ (ПАО) - ао",
            "group": SecurityGroup.SHARE,
            "primary_boardid": "TQBR",
        },
        {
            "secid": "T",
            "shortname": "Т-Техно ао",
            "name": "Т-Технологии МКПАО ао",
            "group": SecurityGroup.SHARE,
            "primary_boardid": "TQBR",
        },
        {
            "secid": "YDEX",
            "shortname": "ЯНДЕКС",
            "name": "МКПАО ЯНДЕКС",
            "group": SecurityGroup.SHARE,
            "primary_boardid": "TQBR",
        },
        {
            "secid": "ROSN",
            "shortname": "Роснефть",
            "name": "ПАО НК Роснефть",
            "group": SecurityGroup.SHARE,
            "primary_boardid": "TQBR",
        },
    ],
    "stock_bonds": [
        {
            "secid": "RU000A10DS74",
            "shortname": "Сбер Sb51R",
            "name": "Сбербанк ПАО 001Р-SBER51",
            "group": SecurityGroup.BOND,
            "primary_boardid": "TQCB",
        },
        {
            "secid": "RU000A107UW1",
            "shortname": "Газпн3P10R",
            "name": "Газпром нефть БО 003P-10R",
            "group": SecurityGroup.BOND,
            "primary_boardid": "TQCB",
        },
        {
            "secid": "RU000A107SR5",
            "shortname": "СберИОС605",
            "name": "СберИОС 001Р-605R 5Г AC LKOH",
            "group": SecurityGroup.BOND,
            "primary_boardid": "TQCB",
        },
        {
            "secid": "RU000A10FJE0",
            "shortname": "СберИОС808",
            "name": "СберИОС 001Р-808R 1Г YDEXДИС",
            "group": SecurityGroup.BOND,
            "primary_boardid": "TQCB",
        },
        {
            "secid": "RU000A10GJ07",
            "shortname": "Роснфт6P1",
            "name": "ПАО НК Роснефть 006P-01",
            "group": SecurityGroup.BOND,
            "primary_boardid": "TQCB",
        },
    ],
}
