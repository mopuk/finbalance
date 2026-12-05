from typing import cast

from django.http import HttpResponse
import pytest
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

from .models import User


@pytest.mark.django_db
def test_register_ignores_stale_access_cookie_and_hashes_password():
    client = APIClient()
    stale_token = AccessToken()
    stale_token["user_id"] = 999999
    client.cookies["access_token"] = str(stale_token)

    password = "Not-Guessable_9xQ!"
    response = cast(
        HttpResponse,
        client.post(
            "/auth/register/",
            {"email": "new-user@example.com", "password": password},
            format="json",
        ),
    )

    assert response.status_code == 201
    user = User.objects.get(email="new-user@example.com")
    assert user.check_password(password)


@pytest.mark.django_db
def test_login_ignores_stale_access_cookie():
    password = "Not-Guessable_9xQ!"
    User.objects.create_user(email="existing@example.com", password=password)

    client = APIClient()
    stale_token = AccessToken()
    stale_token["user_id"] = 999999
    client.cookies["access_token"] = str(stale_token)
    response = cast(
        HttpResponse,
        client.post(
            "/auth/login/",
            {"email": "existing@example.com", "password": password},
            format="json",
        ),
    )

    assert response.status_code == 200
