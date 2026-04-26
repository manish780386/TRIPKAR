from rest_framework import serializers
from .models import Trip, BudgetItem, ChatMessage


# ── Budget item ───────────────────────────────────────────────────
class BudgetItemSerializer(serializers.ModelSerializer):
    class Meta:
        model  = BudgetItem
        fields = ["id", "category", "label", "amount"]


# ── Trip list (lightweight) ───────────────────────────────────────
class TripListSerializer(serializers.ModelSerializer):
    """Used for GET /api/trips/ — returns minimal fields."""
    duration_days     = serializers.IntegerField(read_only=True)
    budget_breakdown  = serializers.DictField(read_only=True)

    class Meta:
        model  = Trip
        fields = [
            "id", "title", "destination", "origin",
            "status", "start_date", "end_date",
            "travelers", "budget", "budget_breakdown",
            "tags", "weather", "duration_days",
            "created_at",
        ]


# ── Trip detail (full) ────────────────────────────────────────────
class TripDetailSerializer(serializers.ModelSerializer):
    """Used for GET /api/trips/<id>/ — returns full itinerary JSON."""
    budget_items     = BudgetItemSerializer(many=True, read_only=True)
    budget_breakdown = serializers.DictField(read_only=True)
    duration_days    = serializers.IntegerField(read_only=True)

    class Meta:
        model  = Trip
        fields = [
            "id", "title", "destination", "origin",
            "status", "start_date", "end_date",
            "travelers", "budget", "budget_breakdown", "budget_items",
            "itinerary", "tips", "tags",
            "weather", "best_season", "duration_days",
            "created_at", "updated_at",
        ]


# ── Trip create ───────────────────────────────────────────────────
class TripCreateSerializer(serializers.ModelSerializer):
    """
    Used for POST /api/trips/
    User submits basic details; AI fills in the rest via the chat endpoint.
    """

    class Meta:
        model  = Trip
        fields = [
            "title", "destination", "origin",
            "start_date", "end_date",
            "travelers", "budget", "tags",
        ]

    def validate(self, attrs):
        start = attrs.get("start_date")
        end   = attrs.get("end_date")
        if start and end and end < start:
            raise serializers.ValidationError(
                {"end_date": "End date must be after start date."}
            )
        return attrs

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


# ── Trip update (partial) ─────────────────────────────────────────
class TripUpdateSerializer(serializers.ModelSerializer):
    """Used for PATCH /api/trips/<id>/"""

    class Meta:
        model  = Trip
        fields = [
            "title", "destination", "origin",
            "status", "start_date", "end_date",
            "travelers", "budget",
            "itinerary", "tips", "tags",
            "weather", "best_season",
        ]

    def validate(self, attrs):
        start = attrs.get("start_date", self.instance.start_date if self.instance else None)
        end   = attrs.get("end_date",   self.instance.end_date   if self.instance else None)
        if start and end and end < start:
            raise serializers.ValidationError(
                {"end_date": "End date must be after start date."}
            )
        return attrs


# ── Chat message ──────────────────────────────────────────────────
class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model  = ChatMessage
        fields = ["id", "role", "content", "timestamp"]