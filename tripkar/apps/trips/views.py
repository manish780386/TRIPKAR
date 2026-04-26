from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.core.cache import cache
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page

from .models import Trip, BudgetItem
from .serializers import (
    TripListSerializer,
    TripDetailSerializer,
    TripCreateSerializer,
    TripUpdateSerializer,
    BudgetItemSerializer,
)


class IsOwner:
    """
    Object-level permission — only the owner of a trip can access it.
    """
    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class TripViewSet(viewsets.ModelViewSet):
    """
    /api/trips/

    list   GET    — all trips for current user
    create POST   — create a new trip
    retrieve GET  — full trip detail with itinerary
    update PATCH  — partial update
    destroy DELETE— delete trip

    Extra actions:
    POST /api/trips/<id>/save_itinerary/ — save AI-generated itinerary JSON
    GET  /api/trips/<id>/budget/         — return budget breakdown
    """

    permission_classes = [IsAuthenticated]
    filter_backends    = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields   = ["status", "destination"]
    search_fields      = ["title", "destination", "tags"]
    ordering_fields    = ["created_at", "start_date", "budget"]
    ordering           = ["-created_at"]

    def get_queryset(self):
        """Only return trips belonging to the authenticated user."""
        return (
            Trip.objects
            .filter(user=self.request.user)
            .prefetch_related("budget_items")
        )

    def get_serializer_class(self):
        if self.action == "list":
            return TripListSerializer
        if self.action == "create":
            return TripCreateSerializer
        if self.action in ("update", "partial_update"):
            return TripUpdateSerializer
        return TripDetailSerializer

    def get_object(self):
        obj = super().get_object()
        # Enforce ownership at object level
        if obj.user != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You do not have access to this trip.")
        return obj

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        trip = serializer.save()

        # Return full detail after creation
        return Response(
            TripDetailSerializer(trip, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        kwargs["partial"] = True          # always allow partial updates
        instance   = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        trip = serializer.save()

        # Invalidate cache for this trip
        cache.delete(f"trip_{trip.id}")

        return Response(
            TripDetailSerializer(trip, context={"request": request}).data
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(
            {"success": True, "message": "Trip deleted successfully."},
            status=status.HTTP_200_OK,
        )

    # ── Extra actions ─────────────────────────────────────────────

    @action(detail=True, methods=["post"], url_path="save_itinerary")
    def save_itinerary(self, request, pk=None):
        """
        POST /api/trips/<id>/save_itinerary/
        Save the AI-generated itinerary JSON to the trip.
        Body: { itinerary, tips, budget_items, weather, best_season }
        """
        trip = self.get_object()

        itinerary   = request.data.get("itinerary",   {})
        tips        = request.data.get("tips",         [])
        weather     = request.data.get("weather",      "")
        best_season = request.data.get("best_season",  "")
        budget_items = request.data.get("budget_items", [])

        # Update trip fields
        trip.itinerary   = itinerary
        trip.tips        = tips
        trip.weather     = weather
        trip.best_season = best_season
        trip.status      = Trip.Status.UPCOMING
        trip.save()

        # Replace budget items
        if budget_items:
            trip.budget_items.all().delete()
            BudgetItem.objects.bulk_create([
                BudgetItem(
                    trip     = trip,
                    category = item.get("category", "misc"),
                    label    = item.get("label", ""),
                    amount   = item.get("amount", 0),
                )
                for item in budget_items
            ])

        # Invalidate cache
        cache.delete(f"trip_{trip.id}")

        return Response(
            TripDetailSerializer(trip, context={"request": request}).data
        )

    @action(detail=True, methods=["get"], url_path="budget")
    def budget(self, request, pk=None):
        """
        GET /api/trips/<id>/budget/
        Return detailed budget breakdown for a trip.
        """
        trip  = self.get_object()
        items = trip.budget_items.all()

        return Response({
            "total":     float(trip.budget),
            "breakdown": trip.budget_breakdown,
            "items":     BudgetItemSerializer(items, many=True).data,
        })