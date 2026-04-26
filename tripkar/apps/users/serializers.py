from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User


# ── Helpers ───────────────────────────────────────────────────────
def get_tokens_for_user(user):
    """Return access + refresh token pair for a user."""
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access":  str(refresh.access_token),
    }


# ── User profile ──────────────────────────────────────────────────
class UserSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()
    is_premium = serializers.BooleanField(read_only=True)

    class Meta:
        model  = User
        fields = [
            "id", "email", "name", "avatar_url",
            "plan", "is_premium", "language",
            "date_joined",
        ]
        read_only_fields = ["id", "email", "plan", "date_joined"]

    def get_avatar_url(self, obj):
        request = self.context.get("request")
        if obj.avatar and request:
            return request.build_absolute_uri(obj.avatar.url)
        return None


# ── Register ──────────────────────────────────────────────────────
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True,
        validators=[validate_password],
        style={"input_type": "password"},
    )

    class Meta:
        model  = User
        fields = ["name", "email", "password"]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return value.lower()

    def create(self, validated_data):
        return User.objects.create_user(
            email    = validated_data["email"],
            name     = validated_data["name"],
            password = validated_data["password"],
        )


class RegisterResponseSerializer(serializers.Serializer):
    """Shape returned after successful registration."""
    user    = UserSerializer()
    access  = serializers.CharField()
    refresh = serializers.CharField()


# ── Login ─────────────────────────────────────────────────────────
class LoginSerializer(serializers.Serializer):
    email    = serializers.EmailField()
    password = serializers.CharField(
        write_only=True, style={"input_type": "password"}
    )

    def validate(self, attrs):
        email    = attrs.get("email", "").lower()
        password = attrs.get("password", "")

        user = authenticate(
            request  = self.context.get("request"),
            username = email,
            password = password,
        )

        if not user:
            raise serializers.ValidationError(
                {"detail": "Invalid email or password. Please try again."}
            )

        if not user.is_active:
            raise serializers.ValidationError(
                {"detail": "This account has been deactivated."}
            )

        attrs["user"] = user
        return attrs


# ── Profile update ────────────────────────────────────────────────
class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ["name", "language"]

    def validate_name(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("Name must be at least 2 characters.")
        return value.strip()


# ── Change password ───────────────────────────────────────────────
class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(
        write_only=True, validators=[validate_password]
    )

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect.")
        return value

    def save(self):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save()
        return user