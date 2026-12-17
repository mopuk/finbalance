from django.conf import settings
from django.db import models


class SecurityGroup(models.TextChoices):
    SHARE = "SHARES", "Акции"
    BOND = "BONDS", "Облигации"


class Transaction(models.Model):
    class OperationType(models.TextChoices):
        BUY = "BUY", "Покупка"
        SELL = "SELL", "Продажа"

    operation_type = models.CharField(
        choices=OperationType.choices, default=OperationType.BUY, max_length=10
    )
    security_type = models.CharField(
        choices=SecurityGroup.choices, default=SecurityGroup.SHARE, max_length=10
    )

    date = models.DateField()
    secid = models.CharField(max_length=100)
    shortname = models.CharField(max_length=100)
    primaryboard = models.CharField(max_length=16)  # For example: TQBR, TQOB, TQCB
    price = models.DecimalField(
        max_digits=14,
        decimal_places=4,  # Many securities have prices with 4 decimal places, e.g., 0.0001
    )
    quantity = models.PositiveIntegerField()

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="transaction",
    )
    user_id: int

    created_at = models.DateField(auto_now_add=True)
    updated_at = models.DateField(auto_now=True)

    class Meta:
        ordering = ("-date", "-created_at")
        indexes = (
            models.Index(
                fields=["user", "secid"], name="market_tran_user_id_6d8d45_idx"
            ),
        )

    @property
    def full_price(self):
        """Return the transaction's total value before fees."""
        return self.price * self.quantity

    def __str__(self):
        """Describe the transaction by owner, operation, and security quantity."""
        return f"{self.user_id} | {self.operation_type} {self.secid} x {self.quantity}"


class SecurityCandle(models.Model):
    secid = models.CharField(max_length=100)
    date = models.DateField()
    close = models.DecimalField(max_digits=14, decimal_places=4)
    primaryboard = models.CharField(max_length=16)  # For example: TQBR, TQOB, TQCB
    security_group = models.CharField(
        choices=SecurityGroup.choices, default=SecurityGroup.SHARE, max_length=10
    )

    created_at = models.DateField(auto_now_add=True)
    updated_at = models.DateField(auto_now=True)

    class Meta:
        constraints = (
            models.UniqueConstraint(
                fields=["secid", "date"], name="unique_security_candle"
            ),
        )

        ordering = ("date",)
        indexes = (
            models.Index(fields=["secid", "date"], name="market_secu_secid_9e2f6d_idx"),
        )
