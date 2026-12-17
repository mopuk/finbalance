from rest_framework.request import Request
from rest_framework_simplejwt.authentication import AuthUser, JWTAuthentication
from rest_framework_simplejwt.tokens import Token


class CookieJWTAuthentication(JWTAuthentication):
    def authenticate(self, request: Request) -> tuple[AuthUser, Token] | None:
        """Authenticate a request using its access-token cookie, if present."""
        raw_jwt = request.COOKIES.get("access_token")
        if raw_jwt is None:
            return None
        validated_token = self.get_validated_token(raw_jwt)
        return self.get_user(validated_token), validated_token