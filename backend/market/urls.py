from django.urls import path

from .views import (
    MarketOverviewView,
    PortfolioForecastView,
    PortfolioSummaryView,
    SecuritySearchView,
    TransactionDetailView,
    TransactionListCreateView,
)

urlpatterns = [
    path("overview/", MarketOverviewView.as_view(), name="market-overview"),
    path("securities/", SecuritySearchView.as_view(), name="security-search"),
    path(
        "transactions/",
        TransactionListCreateView.as_view(),
        name="transaction-list-create",
    ),
    path(
        "transactions/<int:pk>/",
        TransactionDetailView.as_view(),
        name="transaction-detail",
    ),
    path("portfolio/", PortfolioSummaryView.as_view(), name="portfolio-summary"),
    path(
        "portfolio/forecast/",
        PortfolioForecastView.as_view(),
        name="portfolio-forecast",
    ),
]
