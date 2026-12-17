from django.conf import settings
from rest_framework.response import Response


def set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    """Attach HTTP-only access and refresh cookies using JWT settings."""
    jwt_settings = settings.SIMPLE_JWT
    response.set_cookie(
        key=jwt_settings["AUTH_COOKIE_ACCESS"],
        value=access_token,
        max_age=int(jwt_settings["ACCESS_TOKEN_LIFETIME"].total_seconds()),
        httponly=jwt_settings["AUTH_COOKIE_HTTP_ONLY"],
        secure=jwt_settings["AUTH_COOKIE_SECURE"],
        samesite=jwt_settings["AUTH_COOKIE_SAMESITE"],
        path="/",
    )
    response.set_cookie(
        key=jwt_settings["AUTH_COOKIE_REFRESH"],
        value=refresh_token,
        max_age=int(jwt_settings["REFRESH_TOKEN_LIFETIME"].total_seconds()),
        httponly=jwt_settings["AUTH_COOKIE_HTTP_ONLY"],
        secure=jwt_settings["AUTH_COOKIE_SECURE"],
        samesite=jwt_settings["AUTH_COOKIE_SAMESITE"],
        path="/api/auth/refresh/",
    )


def clear_auth_cookies(response: Response) -> None:
    """Expire the authentication cookies at their configured paths."""
    jwt_settings = settings.SIMPLE_JWT
    response.delete_cookie(jwt_settings["AUTH_COOKIE_ACCESS"], path="/")
    response.delete_cookie(jwt_settings["AUTH_COOKIE_REFRESH"], path="/api/auth/refresh/")