from decimal import Decimal

from rest_framework import serializers

from .models import SecurityGroup, Transaction


class MarketValuesSerializer(serializers.Serializer):
    CURRENTVALUE = serializers.FloatField()
    LASTVALUE = serializers.FloatField()
    LASTCHANGEPRC = serializers.FloatField()
    is_positive = serializers.BooleanField()


class CandleSerializer(serializers.Serializer):
    date = serializers.CharField()
    close = serializers.DecimalField(max_digits=18, decimal_places=6)


class MarketOverviewShareSerializer(serializers.Serializer):
    secid = serializers.CharField()
    shortname = serializers.CharField()
    current_price = serializers.DecimalField(
        max_digits=18, decimal_places=6, allow_null=True
    )
    change_percent = serializers.DecimalField(
        max_digits=12, decimal_places=4, allow_null=True
    )
    candles = CandleSerializer(many=True)


class MarketOverviewSerializer(serializers.Serializer):
    market_values = MarketValuesSerializer()
    shares = MarketOverviewShareSerializer(many=True)


class SecuritySearchQuerySerializer(serializers.Serializer):
    q = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True)
    security_type = serializers.ChoiceField(
        choices=("stock_shares", "stock_bonds"), required=False
    )


class SecuritySerializer(serializers.Serializer):
    secid = serializers.CharField()
    shortname = serializers.CharField()
    name = serializers.CharField()
    group = serializers.CharField()
    primary_boardid = serializers.CharField()


class SecuritySearchResponseSerializer(serializers.Serializer):
    stock_shares = SecuritySerializer(many=True, required=False)
    stock_bonds = SecuritySerializer(many=True, required=False)


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = (
            "id",
            "operation_type",
            "security_type",
            "date",
            "secid",
            "shortname",
            "primaryboard",
            "price",
            "quantity",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_quantity(self, value: int) -> int:
        """Reject zero or negative transaction quantities."""
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_price(self, value):
        """Reject zero or negative transaction prices."""
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return value


class TransactionListQuerySerializer(serializers.Serializer):
    security_type = serializers.ChoiceField(
        choices=SecurityGroup.choices, required=False
    )
    secid = serializers.CharField(required=False, allow_blank=False)


class PortfolioSummaryQuerySerializer(serializers.Serializer):
    security_type = serializers.ChoiceField(
        choices=SecurityGroup.choices, required=False
    )


class PortfolioPositionSerializer(serializers.Serializer):
    secid = serializers.CharField()
    shortname = serializers.CharField()
    security_type = serializers.CharField()
    primaryboard = serializers.CharField()
    quantity = serializers.IntegerField()
    avg_buy_price = serializers.DecimalField(max_digits=30, decimal_places=2)
    current_price = serializers.DecimalField(max_digits=30, decimal_places=2)
    cost_basis = serializers.DecimalField(max_digits=30, decimal_places=2)
    market_value = serializers.DecimalField(max_digits=30, decimal_places=2)
    unrealized_pnl = serializers.DecimalField(max_digits=30, decimal_places=2)
    unrealized_pnl_percent = serializers.DecimalField(max_digits=30, decimal_places=2)
    weight_percent = serializers.DecimalField(max_digits=30, decimal_places=2)


class PortfolioSummarySerializer(serializers.Serializer):
    total_market_value = serializers.DecimalField(max_digits=30, decimal_places=2)
    total_cost_basis = serializers.DecimalField(max_digits=30, decimal_places=2)
    total_unrealized_pnl = serializers.DecimalField(max_digits=30, decimal_places=2)
    total_unrealized_pnl_percent = serializers.DecimalField(
        max_digits=30, decimal_places=2
    )
    positions = PortfolioPositionSerializer(many=True)


class PortfolioForecastQuerySerializer(serializers.Serializer):
    years = serializers.IntegerField(min_value=1, max_value=30, default=10)
    target_secid = serializers.CharField(required=False, allow_blank=False)
    monthly_contribution = serializers.DecimalField(
        max_digits=18, decimal_places=2, min_value=0, default=Decimal("0.00")
    )
    annual_inflation_percent = serializers.DecimalField(
        max_digits=8, decimal_places=2, min_value=0, default=Decimal("7.5")
    )


class AssetMetricsSerializer(serializers.Serializer):
    cagr_percent = serializers.DecimalField(max_digits=18, decimal_places=2)
    annualized_volatility_percent = serializers.DecimalField(
        max_digits=18, decimal_places=2
    )
    sharpe_ratio = serializers.DecimalField(max_digits=18, decimal_places=2)
    max_drawdown_percent = serializers.DecimalField(max_digits=18, decimal_places=2)
    observations = serializers.IntegerField()


class PredictiveYearlyPointSerializer(serializers.Serializer):
    year = serializers.IntegerField()
    total_contributions = serializers.DecimalField(max_digits=30, decimal_places=2)
    pessimistic_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    base_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    optimistic_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    real_base_amount = serializers.DecimalField(max_digits=30, decimal_places=2)


class PredictiveForecastSerializer(serializers.Serializer):
    total_contributions = serializers.DecimalField(max_digits=30, decimal_places=2)
    pessimistic_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    base_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    optimistic_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    real_base_amount = serializers.DecimalField(max_digits=30, decimal_places=2)
    by_years = PredictiveYearlyPointSerializer(many=True)


class PortfolioAnalyticsSerializer(serializers.Serializer):
    portfolio = PortfolioSummarySerializer()
    metrics = AssetMetricsSerializer()
    forecast = PredictiveForecastSerializer()
