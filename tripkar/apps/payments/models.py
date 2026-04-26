import uuid
from django.db import models
from django.conf import settings


class Payment(models.Model):
    """
    Records every Razorpay payment attempt.
    """

    class Status(models.TextChoices):
        CREATED   = "created",   "Created"
        PENDING   = "pending",   "Pending"
        CAPTURED  = "captured",  "Captured"
        FAILED    = "failed",    "Failed"
        REFUNDED  = "refunded",  "Refunded"

    class Plan(models.TextChoices):
        PRO  = "pro",  "Pro (₹199/trip)"
        TEAM = "team", "Team (₹499/month)"

    id                 = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user               = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payments",
    )

    # Razorpay IDs
    razorpay_order_id   = models.CharField(max_length=100, unique=True)
    razorpay_payment_id = models.CharField(max_length=100, blank=True)
    razorpay_signature  = models.CharField(max_length=300, blank=True)

    # Plan & amount
    plan    = models.CharField(max_length=10, choices=Plan.choices)
    amount  = models.PositiveIntegerField(help_text="Amount in paise (₹1 = 100 paise)")
    status  = models.CharField(max_length=20, choices=Status.choices, default=Status.CREATED)

    # Linked trip (for per-trip Pro payments)
    trip    = models.ForeignKey(
        "trips.Trip",
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="payments",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email} — {self.plan} — ₹{self.amount // 100} ({self.status})"

    @property
    def amount_inr(self):
        return self.amount / 100