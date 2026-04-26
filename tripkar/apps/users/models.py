import uuid
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    """Custom manager — email is the unique identifier, not username."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required.")
        email = self.normalize_email(email)
        user  = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff",     True)
        extra_fields.setdefault("is_superuser",  True)
        extra_fields.setdefault("is_active",     True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom User model for TripKar.
    Uses email + password auth. Username is not required.
    """

    class Plan(models.TextChoices):
        FREE = "free",  "Free"
        PRO  = "pro",   "Pro"
        TEAM = "team",  "Team"

    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email      = models.EmailField(unique=True, db_index=True)
    name       = models.CharField(max_length=150)
    avatar     = models.ImageField(upload_to="avatars/", null=True, blank=True)
    plan       = models.CharField(max_length=10, choices=Plan.choices, default=Plan.FREE)
    language   = models.CharField(max_length=5, default="en")   # "en" or "hi"

    is_active    = models.BooleanField(default=True)
    is_staff     = models.BooleanField(default=False)
    date_joined  = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD  = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        verbose_name        = "User"
        verbose_name_plural = "Users"
        ordering            = ["-date_joined"]

    def __str__(self):
        return f"{self.name} <{self.email}>"

    @property
    def is_premium(self):
        return self.plan in (self.Plan.PRO, self.Plan.TEAM)

    @property
    def avatar_url(self):
        if self.avatar:
            return self.avatar.url
        return None