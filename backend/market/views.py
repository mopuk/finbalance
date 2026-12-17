import logging
from datetime import date
from decimal import Decimal
from typing import Literal, NotRequired, TypedDict, cast

import httpx
from asgiref.sync import async_to_sync
from django.contrib.auth.models import AbstractBaseUser
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import SecurityGroup, Transaction
from .serializers import (
    MarketOverviewSerializer,
    PortfolioAnalyticsSerializer,
    PortfolioForecastQuerySerializer,
    PortfolioSummaryQuerySerializer,
    PortfolioSummarySerializer,
    SecuritySearchQuerySerializer,
    SecuritySearchResponseSerializer,
    TransactionListQuerySerializer,
    TransactionSerializer,
)
from .services.analytics import (
    aggregate_portfolio_positions,
    calculate_portfolio_forecast,
)
from .services.market_sync import (
    get_market_overview,
    get_portfolio_market_data,
)
from .services.moex_client import get_securities
from .services.transactions import (
    create_transaction_for_user,
    delete_transaction_for_user,
)

logger = logging.getLogger(__name__)

TRANSACTION_VALUES = (
    "id",
    "operation_type",
    "security_type",
    "date",
    "secid",
    "shortname",
    "primaryboard",
    "price",
    "quantity",
)


class SecuritySearchQueryData(TypedDict, total=False):
    q: str
    security_type: Literal["stock_shares", "stock_bonds"]


class TransactionListQueryData(TypedDict, total=False):
    security_type: str
    secid: str


class PortfolioSummaryQueryData(TypedDict, total=False):
    security_type: str


class PortfolioForecastQueryData(TypedDict):
    years: int
    monthly_contribution: Decimal
    annual_inflation_percent: Decimal
    target_secid: NotRequired[str]


class TransactionCreateData(TypedDict):
    operation_type: str
    security_type: str
    date: date
    secid: str
    shortname: str
    primaryboard: str
    price: Decimal
    quantity: int


SEARCH_TYPE_TO_GROUP = {
    "stock_shares": SecurityGroup.SHARE,
    "stock_bonds": SecurityGroup.BOND,
}


class MarketOverviewView(APIView):
    """Serve the public, cached MOEX index and popular-share overview."""

    authentication_classes = ()
    permission_classes = (AllowAny,)

    def get(self, _request: Request) -> Response:
        """Return overview data, or 503 when MOEX data cannot be loaded."""
        try:
            data = async_to_sync(get_market_overview)()
        except (httpx.HTTPError, ValueError):
            logger.exception("Failed to load MOEX market overview")
            return Response(
                {"detail": "Market data is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response(MarketOverviewSerializer(data).data)


class SecuritySearchView(APIView):
    """Expose public MOEX security search for transaction entry forms."""

    authentication_classes = ()
    permission_classes = (AllowAny,)

    def get(self, request: Request) -> Response:
        """Validate search filters and return matching or popular securities."""
        query = SecuritySearchQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        values = cast(SecuritySearchQueryData, query.validated_data)

        requested_type = values.get("security_type")
        try:
            securities = async_to_sync(get_securities)(
                q=values.get("q"),
                security_group=(
                    SEARCH_TYPE_TO_GROUP[requested_type]
                    if requested_type is not None
                    else None
                ),
            )
        except (httpx.HTTPError, ValueError):
            logger.exception("Failed to search MOEX securities")
            return Response(
                {"detail": "Security search is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response(SecuritySearchResponseSerializer(securities).data)


class TransactionListCreateView(APIView):
    """List and create transactions belonging only to the authenticated user."""

    permission_classes = (IsAuthenticated,)

    def get(self, request: Request) -> Response:
        """Return the user's transactions, optionally filtered by type or SECID."""
        query = TransactionListQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        query_values = cast(TransactionListQueryData, query.validated_data)

        transactions = Transaction.objects.filter(user=request.user)
        security_type = query_values.get("security_type")
        secid = query_values.get("secid")
        if security_type:
            transactions = transactions.filter(security_type=security_type)
        if secid:
            transactions = transactions.filter(secid=secid)
        return Response(TransactionSerializer(transactions, many=True).data)

    def post(self, request: Request) -> Response:
        """Validate and create a transaction without allowing negative holdings."""
        serializer = TransactionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        values = cast(TransactionCreateData, serializer.validated_data)

        try:
            instance = create_transaction_for_user(
                cast(AbstractBaseUser, request.user), values
            )
        except ValueError as exc:
            raise ValidationError({"quantity": str(exc)}) from exc
        return Response(
            TransactionSerializer(instance).data,
            status=status.HTTP_201_CREATED,
        )


class TransactionDetailView(APIView):
    """Provide user-scoped transaction deletion."""

    permission_classes = (IsAuthenticated,)

    def delete(self, request: Request, pk: int) -> Response:
        """Delete a transaction unless doing so makes a later sale invalid."""
        try:
            delete_transaction_for_user(cast(AbstractBaseUser, request.user), pk)
        except ValueError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class PortfolioSummaryView(APIView):
    """Build the authenticated user's current portfolio summary."""

    permission_classes = (IsAuthenticated,)

    def get(self, request: Request) -> Response:
        """Return position totals using current MOEX prices when available."""
        query = PortfolioSummaryQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        query_values = cast(PortfolioSummaryQueryData, query.validated_data)
        transactions = Transaction.objects.filter(user=request.user)
        security_type = query_values.get("security_type")
        if security_type:
            transactions = transactions.filter(security_type=security_type)
        transaction_data = list(transactions.values(*TRANSACTION_VALUES))

        try:
            initial_summary = aggregate_portfolio_positions(transaction_data, {})
        except ValueError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        active_secids = {position["secid"] for position in initial_summary["positions"]}
        if active_secids:
            market_transactions = [
                item for item in transaction_data if item["secid"] in active_secids
            ]
            try:
                current_prices, _ = async_to_sync(get_portfolio_market_data)(
                    market_transactions
                )
            except (httpx.HTTPError, ValueError):
                logger.exception("Failed to load current portfolio prices")
                return Response(
                    {"detail": "Market data is temporarily unavailable."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
        else:
            current_prices = {}

        summary = aggregate_portfolio_positions(transaction_data, current_prices)
        return Response(PortfolioSummarySerializer(summary).data)


class PortfolioForecastView(APIView):
    """Calculate historical risk metrics and a forecast for the user's portfolio."""

    permission_classes = (IsAuthenticated,)

    def get(self, request: Request) -> Response:
        """Validate forecast inputs, fetch market history, and serialize results."""
        query = PortfolioForecastQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        values = cast(PortfolioForecastQueryData, query.validated_data)
        transaction_data = list(
            Transaction.objects.filter(user=request.user).values(*TRANSACTION_VALUES)
        )
        try:
            initial_summary = aggregate_portfolio_positions(transaction_data, {})
        except ValueError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        active_secids = {position["secid"] for position in initial_summary["positions"]}
        if active_secids:
            market_transactions = [
                item for item in transaction_data if item["secid"] in active_secids
            ]
            try:
                current_prices, candles_by_secid = async_to_sync(
                    get_portfolio_market_data
                )(market_transactions)
            except (httpx.HTTPError, ValueError):
                logger.exception("Failed to load historical portfolio prices")
                return Response(
                    {"detail": "Market data is temporarily unavailable."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
        else:
            current_prices, candles_by_secid = {}, {}

        try:
            result = calculate_portfolio_forecast(
                transactions=transaction_data,
                current_prices=current_prices,
                candles_by_secid=candles_by_secid,
                monthly_contribution=values["monthly_contribution"],
                annual_inflation_percent=values["annual_inflation_percent"],
                years=values["years"],
                target_secid=values.get("target_secid"),
            )
        except ValueError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        return Response(PortfolioAnalyticsSerializer(result).data)
