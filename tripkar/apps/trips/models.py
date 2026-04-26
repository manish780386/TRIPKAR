import uuid
from django.db import models
from django.conf import settings


class Trip(models.Model):
    """
    A complete AI-generated trip plan belonging to a user.
    """

    class Status(models.TextChoices):
        DRAFT     = "draft",    "Draft"
        UPCOMING  = "upcoming", "Upcoming"
        ONGOING   = "ongoing",  "Ongoing"
        COMPLETED = "completed","Completed"

    id          = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user        = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="trips",
    )

    # Core fields
    title       = models.CharField(max_length=200)
    destination = models.CharField(max_length=200)
    origin      = models.CharField(max_length=200, blank=True)
    status      = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)

    # Dates
    start_date  = models.DateField(null=True, blank=True)
    end_date    = models.DateField(null=True, blank=True)

    # People & budget
    travelers   = models.PositiveSmallIntegerField(default=1)
    budget      = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    # AI-generated rich content stored as JSON
    itinerary   = models.JSONField(default=dict, blank=True)
    tips        = models.JSONField(default=list, blank=True)   # hidden gems & tips
    tags        = models.JSONField(default=list, blank=True)   # ["beach", "budget", ...]

    # Weather & travel info
    weather     = models.CharField(max_length=100, blank=True)
    best_season = models.CharField(max_length=100, blank=True)

    # Meta
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name        = "Trip"
        verbose_name_plural = "Trips"
        ordering            = ["-created_at"]

    def __str__(self):
        return f"{self.title} — {self.user.email}"

    @property
    def duration_days(self):
        if self.start_date and self.end_date:
            return (self.end_date - self.start_date).days + 1
        return None

    @property
    def budget_breakdown(self):
        """
        Aggregate cost from all budget line items.
        Returns dict: { "transport": 5000, "hotel": 8000, ... }
        """
        breakdown = {}
        for item in self.budget_items.all():
            breakdown[item.category] = (
                breakdown.get(item.category, 0) + float(item.amount)
            )
        return breakdown


class BudgetItem(models.Model):
    """
    Individual budget line item for a trip.
    e.g. Transport ₹5,000 / Hotel ₹8,000
    """

    class Category(models.TextChoices):
        TRANSPORT   = "transport",   "Transport"
        HOTEL       = "hotel",       "Hotel"
        FOOD        = "food",        "Food"
        ACTIVITIES  = "activities",  "Activities"
        SHOPPING    = "shopping",    "Shopping"
        MISC        = "misc",        "Miscellaneous"

    trip     = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="budget_items")
    category = models.CharField(max_length=20, choices=Category.choices)
    label    = models.CharField(max_length=200)
    amount   = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        ordering = ["category"]

    def __str__(self):
        return f"{self.label} — ₹{self.amount}"


class ChatMessage(models.Model):
    """
    Stores individual messages from a trip planning chat session.
    """

    class Role(models.TextChoices):
        USER      = "user",      "User"
        ASSISTANT = "assistant", "Assistant"

    id        = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    trip      = models.ForeignKey(
        Trip, on_delete=models.CASCADE,
        related_name="messages",
        null=True, blank=True,
    )
    user      = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="chat_messages",
    )
    role      = models.CharField(max_length=10, choices=Role.choices)
    content   = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["timestamp"]

    def __str__(self):
        return f"[{self.role}] {self.content[:60]}"