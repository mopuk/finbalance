from typing import cast

from adrf.views import APIView
from asgiref.sync import sync_to_async
from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .cookies import clear_auth_cookies, set_auth_cookies
from .serializers import LoginSerializer, RegisterSerializer, UserOutputSerializer
from .services import authenticate_user, create_user


class RegisterView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)

    async def post(self, request: Request) -> Response:
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        validated_data = cast(dict[str, str], serializer.validated_data)
        user = await create_user(
            email=validated_data["email"],
            password=validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "A user with this email already exists."},
                status=status.HTTP_409_CONFLICT,
            )

        refresh = await sync_to_async(RefreshToken.for_user)(user)
        response = Response(UserOutputSerializer(user).data, status=status.HTTP_201_CREATED)
        set_auth_cookies(response, str(refresh.access_token), str(refresh))
        return response


class LoginView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)

    async def post(self, request: Request) -> Response:
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        validated_data = cast(dict[str, str], serializer.validated_data)
        user = await authenticate_user(
            email=validated_data["email"],
            password=validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = await sync_to_async(RefreshToken.for_user)(user)
        response = Response(UserOutputSerializer(user).data, status=status.HTTP_200_OK)
        set_auth_cookies(response, str(refresh.access_token), str(refresh))
        return response


class RefreshView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)

    async def post(self, request: Request) -> Response:
        cookie_name = settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"]
        raw_refresh = request.COOKIES.get(cookie_name)
        if not raw_refresh:
            return Response(
                {"detail": "Refresh token cookie missing."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            refresh = RefreshToken(raw_refresh)
            access_token = str(refresh.access_token)
            if settings.SIMPLE_JWT.get("ROTATE_REFRESH_TOKENS"):
                if settings.SIMPLE_JWT.get("BLACKLIST_AFTER_ROTATION"):
                    refresh.blacklist()
                refresh.set_jti()
                refresh.set_exp()
                refresh.set_iat()
            response = Response({"detail": "Token refreshed."}, status=status.HTTP_200_OK)
            set_auth_cookies(response, access_token, str(refresh))
            return response
        except TokenError:
            response = Response(
                {"detail": "Invalid or expired refresh token."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            clear_auth_cookies(response)
            return response


class LogoutView(APIView):
    permission_classes = (IsAuthenticated,)

    async def post(self, request: Request) -> Response:
        cookie_name = settings.SIMPLE_JWT["AUTH_COOKIE_REFRESH"]
        raw_refresh = request.COOKIES.get(cookie_name)
        if raw_refresh:
            try:
                await sync_to_async(RefreshToken(raw_refresh).blacklist)()
            except TokenError:
                pass

        response = Response(status=status.HTTP_204_NO_CONTENT)
        clear_auth_cookies(response)
        return response


class MeView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request: Request) -> Response:
        return Response(UserOutputSerializer(request.user).data, status=status.HTTP_200_OK)