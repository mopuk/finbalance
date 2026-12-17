import json
from datetime import date, timedelta
from decimal import Decimal
from typing import cast

import pytest
from django.http import HttpResponse
from rest_framework.test import APIClient

from .models import Transaction
from users.models import User


@pytest.mark.django_db
def test_empty_portfolio_returns_zero_totals():
    user = User.objects.create_user(email="empty@example.com", password="secret")
    client = APIClient()
    client.force_authenticate(user)

    response = cast(HttpResponse, client.get("/api/market/portfolio/"))

    assert response.status_code == 200
    assert json.loads(response.content) == {
        "total_market_value": "0.00",
        "total_cost_basis": "0.00",
        "total_unrealized_pnl": "0.00",
        "total_unrealized_pnl_percent": "0.00",
        "positions": [],
    }


@pytest.mark.django_db
def test_cannot_create_sell_larger_than_current_balance():
    user = User.objects.create_user(email="seller@example.com", password="secret")
    client = APIClient()
    client.force_authenticate(user)

    response = cast(
        HttpResponse,
        client.post(
            "/api/market/transactions/",
            {
                "operation_type": "SELL",
                "security_type": "SHARES",
                "date": date.today().isoformat(),
                "secid": "SBER",
                "shortname": "Sberbank",
                "primaryboard": "TQBR",
                "price": "100.00",
                "quantity": 1,
            },
            format="json",
        ),
    )

    assert response.status_code == 400
    assert Transaction.objects.filter(user=user).count() == 0


@pytest.mark.django_db
def test_cannot_delete_buy_that_funds_a_later_sell():
    user = User.objects.create_user(email="history@example.com", password="secret")
    buy = Transaction.objects.create(
        user=user,
        operation_type="BUY",
        security_type="SHARES",
        date=date.today() - timedelta(days=2),
        secid="SBER",
        shortname="Sberbank",
        primaryboard="TQBR",
        price=Decimal("100.00"),
        quantity=2,
    )
    Transaction.objects.create(
        user=user,
        operation_type="SELL",
        security_type="SHARES",
        date=date.today() - timedelta(days=1),
        secid="SBER",
        shortname="Sberbank",
        primaryboard="TQBR",
        price=Decimal("110.00"),
        quantity=1,
    )
    client = APIClient()
    client.force_authenticate(user)

    response = cast(
        HttpResponse,
        client.delete(f"/api/market/transactions/{buy.pk}/"),
    )

    assert response.status_code == 400
    assert Transaction.objects.filter(pk=buy.pk).exists()


@pytest.mark.django_db
def test_user_cannot_delete_another_users_transaction():
    owner = User.objects.create_user(email="owner@example.com", password="secret")
    other_user = User.objects.create_user(email="other@example.com", password="secret")
    transaction = Transaction.objects.create(
        user=owner,
        operation_type="BUY",
        security_type="SHARES",
        date=date.today(),
        secid="SBER",
        shortname="Sberbank",
        primaryboard="TQBR",
        price=Decimal("100.00"),
        quantity=1,
    )
    client = APIClient()
    client.force_authenticate(other_user)

    response = cast(
        HttpResponse,
        client.delete(f"/api/market/transactions/{transaction.pk}/"),
    )

    assert response.status_code == 404
    assert Transaction.objects.filter(pk=transaction.pk).exists()
