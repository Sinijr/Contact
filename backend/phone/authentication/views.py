import logging
from typing import cast
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password
from django.utils import timezone
from rest_framework import generics, permissions, status
from .permissions import IsEmailVerified
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.tokens import RefreshToken
from .models import EmailOTP
from .serializers import (AccountDetailSerializer, AccountRegistrationSerializer, ChangePasswordSerializer, CustomAuthSerializer, VerifyEmailOTPSerializer)
from .utils import send_email_otp

logger = logging.getLogger(__name__)
Account = get_user_model()


class AccountLoginView(APIView):
    serializer_class = CustomAuthSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)

        validated_data = cast(dict, serializer.validated_data)
        user = validated_data["user"]

        refresh = RefreshToken.for_user(user)
        access_lifetime = api_settings.ACCESS_TOKEN_LIFETIME
        refresh_lifetime = api_settings.REFRESH_TOKEN_LIFETIME
        expires_at = timezone.now() + refresh_lifetime

        response = Response(
            {
                "message": "Login successful",
                "user": {"first_name": user.first_name, "email": user.email, "is_email_verified": user.is_email_verified},
                "session_expires_at": int(expires_at.timestamp() * 1000),
            },
            status=status.HTTP_200_OK,
        )

        response.set_cookie(
            key="access_token",
            value=str(refresh.access_token),
            httponly=True,
            samesite="Lax",
            secure=not settings.DEBUG,
            path="/",
            max_age=int(access_lifetime.total_seconds()),
        )
        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=True,
            samesite="Lax",
            secure=not settings.DEBUG,
            path="/",
            max_age=int(refresh_lifetime.total_seconds()),
        )

        return response


class AccountRegisterView(generics.CreateAPIView):
    queryset = Account.objects.all()
    serializer_class = AccountRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        otp_sent = True
        try:
            send_email_otp(user)
        except Exception:
            otp_sent = False
            logger.exception("Failed to send verification OTP to %s", user.email)

        refresh = RefreshToken.for_user(user)
        access_lifetime = api_settings.ACCESS_TOKEN_LIFETIME
        refresh_lifetime = api_settings.REFRESH_TOKEN_LIFETIME
        expires_at = timezone.now() + refresh_lifetime

        response = Response(
            {
                "message": (
                    "Registration successful. Verification code sent."
                    if otp_sent
                    else "Registration successful, but we could not send the verification email. Please request a new code."
                ),
                "user": AccountRegistrationSerializer(user).data,
                "otp_sent": otp_sent,
                "session_expires_at": int(expires_at.timestamp() * 1000),
            },
            status=status.HTTP_201_CREATED,
        )

        response.set_cookie(
            key="access_token",
            value=str(refresh.access_token),
            httponly=True,
            samesite="Lax",
            secure=not settings.DEBUG,
            path="/",
            max_age=int(access_lifetime.total_seconds()),
        )
        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=True,
            samesite="Lax",
            secure=not settings.DEBUG,
            path="/",
            max_age=int(refresh_lifetime.total_seconds()),
        )

        return response


class AccountProfileView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AccountDetailSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsEmailVerified()]

    def get_object(self):
        return self.request.user

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        response = Response(status=status.HTTP_204_NO_CONTENT)

        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")

        return response


class AccountLogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.COOKIES.get("refresh_token")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()

            response = Response(
                {"message": "You have successfully logged out"},
                status=status.HTTP_200_OK,
            )

            response.delete_cookie("access_token")
            response.delete_cookie("refresh_token")

            return response

        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AccountChangePasswordView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated, IsEmailVerified]

    def put(self, request, *args, **kwargs):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data["new_password"])  # type: ignore
            user.save()
            return Response(
                {"message": "Password updated successfully."}, status=status.HTTP_200_OK
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CookieTokenRefreshView(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return Response(
                {"detail": "Refresh token missing."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        serializer = TokenRefreshSerializer(data={"refresh": refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            return Response(
                {"detail": "Refresh token invalid or expired."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        data = cast(dict, serializer.validated_data)
        access_lifetime = api_settings.ACCESS_TOKEN_LIFETIME
        refresh_lifetime = api_settings.REFRESH_TOKEN_LIFETIME
        expires_at = timezone.now() + refresh_lifetime

        response = Response(
            {
                "detail": "Token refreshed.",
                "session_expires_at": int(expires_at.timestamp() * 1000),
            },
            status=status.HTTP_200_OK,
        )

        response.set_cookie(
            key="access_token",
            value=data["access"],
            httponly=True,
            samesite="Lax",
            secure=not settings.DEBUG,
            path="/",
            max_age=int(access_lifetime.total_seconds()),
        )

        if "refresh" in data:
            response.set_cookie(
                key="refresh_token",
                value=data["refresh"],
                httponly=True,
                samesite="Lax",
                secure=not settings.DEBUG,
                path="/",
                max_age=int(refresh_lifetime.total_seconds()),
            )

        return response


class VerifyEmailOTPView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        if user.is_email_verified:
            return Response(
                {"message": "Email is already verified."},
                status=status.HTTP_200_OK,
            )

        serializer = VerifyEmailOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code = cast(dict, serializer.validated_data)["code"]

        try:
            otp = EmailOTP.objects.get(account=user)
        except EmailOTP.DoesNotExist:
            return Response(
                {"error": "No verification code found. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if timezone.now() > otp.expires_at:
            otp.delete()
            return Response(
                {"error": "Verification code has expired. Please request a new one."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        max_attempts = getattr(settings, "OTP_MAX_ATTEMPTS", 5)
        if otp.attempts >= max_attempts:
            return Response(
                {"error": "Too many failed attempts. Please request a new code."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        if not check_password(code, otp.code_hash):
            otp.attempts += 1
            otp.save(update_fields=["attempts"])
            remaining = max(0, max_attempts - otp.attempts)
            return Response(
                {
                    "error": f"Invalid verification code. {remaining} attempt(s) remaining."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.is_email_verified = True
        user.save(update_fields=["is_email_verified"])
        otp.delete()

        return Response(
            {"message": "Email verified successfully.", "is_email_verified": True},
            status=status.HTTP_200_OK,
        )


class ResendEmailOTPView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        if user.is_email_verified:
            return Response(
                {"message": "Email is already verified."},
                status=status.HTTP_200_OK,
            )

        cooldown = getattr(settings, "OTP_RESEND_COOLDOWN_SECONDS", 60)
        existing = EmailOTP.objects.filter(account=user).first()
        if existing:
            elapsed = (timezone.now() - existing.last_sent_at).total_seconds()
            if elapsed < cooldown:
                wait_seconds = int(cooldown - elapsed)
                return Response(
                    {
                        "error": f"Please wait {wait_seconds} second(s) before requesting a new code."
                    },
                    status=status.HTTP_429_TOO_MANY_REQUESTS,
                )

        try:
            send_email_otp(user)
        except Exception:
            logger.exception("Failed to resend verification OTP to %s", user.email)
            return Response(
                {"error": "Failed to send verification email. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response(
            {"message": "A new verification code has been sent."},
            status=status.HTTP_200_OK,
        )