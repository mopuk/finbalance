from collections import defaultdict
from collections.abc import Mapping, Sequence
from typing import Any

from django.contrib.auth.models import AbstractBaseUser
from django.db import transaction
from django.shortcuts import get_object_or_404

from ..models import Transaction


def validate_transaction_history(
    transactions: Sequence[Mapping[str, Any]],
    candidate: Mapping[str, Any] | None = None,
) -> None:
    """Raise ValueError if dated buys and sells ever produce negative holdings."""
    ordered_transactions = list(transactions)
    if candidate is not None:
        next_id = (
            max(
                (int(transaction.get("id", 0)) for transaction in ordered_transactions),
                default=0,
            )
            + 1
        )
        ordered_transactions.append({**candidate, "id": next_id})

    balances: dict[str, int] = defaultdict(int)
    for transaction in sorted(
        ordered_transactions,
        key=lambda item: (item["date"], item.get("id", 0)),
    ):
        secid = str(transaction["secid"])
        quantity = int(transaction["quantity"])
        operation_type = transaction["operation_type"]

        if operation_type == "BUY":
            balances[secid] += quantity
        elif operation_type == "SELL":
            if quantity > balances[secid]:
                raise ValueError(
                    f"Cannot sell {quantity} units of {secid}; "
                    f"only {balances[secid]} available on {transaction['date']}."
                )
            balances[secid] -= quantity
        else:
            raise ValueError(f"Unsupported operation type: {operation_type}")


def create_transaction_for_user(
    user: AbstractBaseUser, transaction_data: Mapping[str, Any]
) -> Transaction:
    """Atomically validate and save a transaction for its owning user."""
    with transaction.atomic():
        existing = list(
            Transaction.objects.select_for_update()
            .filter(user=user, secid=transaction_data["secid"])
            .values("id", "operation_type", "date", "secid", "quantity")
        )
        validate_transaction_history(existing, transaction_data)
        return Transaction.objects.create(user=user, **transaction_data)


def delete_transaction_for_user(user: AbstractBaseUser, transaction_id: int) -> None:
    """Delete a user's transaction only if the remaining history stays valid."""
    with transaction.atomic():
        instance = get_object_or_404(
            Transaction.objects.select_for_update().filter(user=user),
            pk=transaction_id,
        )
        remaining = list(
            Transaction.objects.select_for_update()
            .filter(user=user, secid=instance.secid)
            .exclude(pk=instance.pk)
            .values("id", "operation_type", "date", "secid", "quantity")
        )
        validate_transaction_history(remaining)
        instance.delete()
