from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserSerializer,
    ProfileUpdateSerializer,
    ChangePasswordSerializer,
    get_tokens_for_user,
)


# ── Register ──────────────────────────────────────────────────────
class RegisterView(generics.CreateAPIView):
    """
    POST /api/auth/register/
    Create a new user and return tokens immediately.
    """
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user   = serializer.save()
        tokens = get_tokens_for_user(user)

        return Response(
            {
                "success": True,
                "user":    UserSerializer(user, context={"request": request}).data,
                **tokens,
            },
            status=status.HTTP_201_CREATED,
        )


# ── Login ─────────────────────────────────────────────────────────
class LoginView(APIView):
    """
    POST /api/auth/login/
    Authenticate with email + password, return JWT pair.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)

        user   = serializer.validated_data["user"]
        tokens = get_tokens_for_user(user)

        return Response(
            {
                "success": True,
                "user":    UserSerializer(user, context={"request": request}).data,
                **tokens,
            },
            status=status.HTTP_200_OK,
        )


# ── Logout ────────────────────────────────────────────────────────
class LogoutView(APIView):
    """
    POST /api/auth/logout/
    Blacklist the refresh token so it cannot be reused.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"success": True, "message": "Logged out successfully."})
        except Exception:
            return Response(
                {"success": False, "error": {"message": "Invalid token."}},
                status=status.HTTP_400_BAD_REQUEST,
            )


# ── Profile — GET / PATCH ─────────────────────────────────────────
class ProfileView(generics.RetrieveUpdateAPIView):
    """
    GET  /api/auth/me/  — return current user profile
    PATCH /api/auth/me/ — update name / language
    """
    permission_classes = [permissions.IsAuthenticated]
    http_method_names  = ["get", "patch"]

    def get_serializer_class(self):
        if self.request.method == "PATCH":
            return ProfileUpdateSerializer
        return UserSerializer

    def get_object(self):
        return self.request.user

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx

    def partial_update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        instance   = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "success": True,
                "user": UserSerializer(user, context={"request": request}).data,
            }
        )


# ── Change password ───────────────────────────────────────────────
class ChangePasswordView(APIView):
    """
    POST /api/auth/change-password/
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"success": True, "message": "Password changed successfully."}
        )