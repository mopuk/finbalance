import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="SecurityCandle",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("secid", models.CharField(max_length=100)),
                ("date", models.DateField()),
                ("close", models.DecimalField(decimal_places=4, max_digits=14)),
                ("primaryboard", models.CharField(max_length=16)),
                (
                    "security_group",
                    models.CharField(
                        choices=[("SHARES", "Акции"), ("BONDS", "Облигации")],
                        default="SHARES",
                        max_length=10,
                    ),
                ),
                ("created_at", models.DateField(auto_now_add=True)),
                ("updated_at", models.DateField(auto_now=True)),
            ],
            options={
                "ordering": ("date",),
                "indexes": [
                    models.Index(
                        fields=["secid", "date"], name="market_secu_secid_9e2f6d_idx"
                    )
                ],
                "constraints": [
                    models.UniqueConstraint(
                        fields=("secid", "date"),
                        name="unique_security_candle",
                    )
                ],
            },
        ),
        migrations.CreateModel(
            name="Transaction",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "operation_type",
                    models.CharField(
                        choices=[("BUY", "Покупка"), ("SELL", "Продажа")],
                        default="BUY",
                        max_length=10,
                    ),
                ),
                (
                    "security_type",
                    models.CharField(
                        choices=[("SHARES", "Акции"), ("BONDS", "Облигации")],
                        default="SHARES",
                        max_length=10,
                    ),
                ),
                ("date", models.DateField()),
                ("secid", models.CharField(max_length=100)),
                ("shortname", models.CharField(max_length=100)),
                ("primaryboard", models.CharField(max_length=16)),
                ("price", models.DecimalField(decimal_places=4, max_digits=14)),
                ("quantity", models.PositiveIntegerField()),
                ("created_at", models.DateField(auto_now_add=True)),
                ("updated_at", models.DateField(auto_now=True)),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="transaction",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ("-date", "-created_at"),
                "indexes": [
                    models.Index(
                        fields=["user", "secid"], name="market_tran_user_id_6d8d45_idx"
                    )
                ],
            },
        ),
    ]
