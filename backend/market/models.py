from django.contrib.auth.models import User
from django.db import models


class Transaction(models.Model):
    class OperationType(models.TextChoices):
        BUY = "BUY", "Покупка"
        SELL = "SELL", "Продажа"

    class SecurityType(models.TextChoices):
        SHARE = "SHARES", "Акции"
        BOND = "BONDS", "Облигации"

    operation_type = models.CharField(
        choices=OperationType.choices, default=OperationType.BUY, max_length=10
    )
    security_type = models.CharField(
        choices=SecurityType.choices, default=SecurityType.SHARE, max_length=10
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

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="transaction")

    class Meta:
        ordering = ["-date", "-created_at"]
        indexes = [models.Index(fields=["user", "secid"])]

    @property
    def full_price(self):
        return self.price * self.quantity

    def __str__(self):
        return f"{self.user_id} | {self.operation_type} {self.secid} x {self.quantity}"
