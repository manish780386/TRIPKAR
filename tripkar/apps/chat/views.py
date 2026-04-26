from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.throttling import UserRateThrottle
from rest_framework import status

from django.shortcuts import get_object_or_404

from apps.trips.models import Trip, ChatMessage, BudgetItem
from apps.trips.serializers import TripDetailSerializer
from .services import claude


# ── Custom throttle for AI endpoint ──────────────────────────────
class ChatRateThrottle(UserRateThrottle):
    scope = "chat"           # maps to "chat": "10/minute" in settings


# ── Chat message view ─────────────────────────────────────────────
class ChatMessageView(APIView):
    """
    POST /api/chat/message/

    Send a message to Claude AI and receive a reply.

    Request body:
    {
        "message":  "Delhi to Manali, 5 days, ₹20k",
        "history":  [{"role": "user", "content": "..."}, ...],
        "trip_id":  "uuid"   (optional — link conversation to a trip)
    }

    Response:
    {
        "success": true,
        "reply":   "Here is your Manali itinerary...",
        "trip_id": "uuid"   (if linked)
    }
    """

    permission_classes = [IsAuthenticated]
    throttle_classes   = [ChatRateThrottle]

    def post(self, request):
        message  = request.data.get("message", "").strip()
        history  = request.data.get("history", [])
        trip_id  = request.data.get("trip_id")

        # ── Validate ───────────────────────────────────────────────
        if not message:
            return Response(
                {"success": False, "error": {"message": "Message cannot be empty."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(message) > 2000:
            return Response(
                {"success": False, "error": {"message": "Message too long (max 2000 characters)."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Validate history format ────────────────────────────────
        valid_history = []
        for msg in history:
            if isinstance(msg, dict) and msg.get("role") in ("user", "assistant") and msg.get("content"):
                valid_history.append({
                    "role":    msg["role"],
                    "content": str(msg["content"])[:1000],   # truncate per message
                })

        # ── Call Claude ────────────────────────────────────────────
        try:
            reply = claude.chat(message=message, history=valid_history)
        except Exception as e:
            return Response(
                {"success": False, "error": {"message": "AI service unavailable. Please try again."}},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # ── Persist messages if linked to a trip ───────────────────
        if trip_id:
            try:
                trip = Trip.objects.get(id=trip_id, user=request.user)
                ChatMessage.objects.bulk_create([
                    ChatMessage(trip=trip, user=request.user, role="user",      content=message),
                    ChatMessage(trip=trip, user=request.user, role="assistant", content=reply),
                ])
            except Trip.DoesNotExist:
                pass    # silently skip if trip not found

        return Response({
            "success": True,
            "reply":   reply,
            "trip_id": trip_id,
        })


# ── Generate + save itinerary ─────────────────────────────────────
class GenerateItineraryView(APIView):
    """
    POST /api/chat/generate/

    Generate a full structured itinerary and save it to a trip.

    Request body:
    {
        "trip_id":     "uuid",
        "destination": "Manali",
        "origin":      "Delhi",
        "days":        5,
        "budget":      20000,
        "travelers":   2,
        "preferences": ["adventure", "budget"]
    }
    """

    permission_classes = [IsAuthenticated]
    throttle_classes   = [ChatRateThrottle]

    def post(self, request):
        trip_id     = request.data.get("trip_id")
        destination = request.data.get("destination", "").strip()
        origin      = request.data.get("origin", "").strip()
        days        = int(request.data.get("days", 3))
        budget      = int(request.data.get("budget", 10000))
        travelers   = int(request.data.get("travelers", 1))
        preferences = request.data.get("preferences", [])

        # ── Validate ───────────────────────────────────────────────
        if not destination:
            return Response(
                {"success": False, "error": {"message": "Destination is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if days < 1 or days > 30:
            return Response(
                {"success": False, "error": {"message": "Duration must be between 1 and 30 days."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Generate via Claude ────────────────────────────────────
        try:
            result = claude.generate_itinerary(
                destination = destination,
                origin      = origin,
                days        = days,
                budget      = budget,
                travelers   = travelers,
                preferences = preferences,
            )
        except Exception:
            return Response(
                {"success": False, "error": {"message": "Failed to generate itinerary. Please try again."}},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # ── Save to trip if trip_id provided ───────────────────────
        if trip_id:
            try:
                trip = Trip.objects.get(id=trip_id, user=request.user)

                trip.itinerary   = result.get("itinerary", {})
                trip.tips        = result.get("tips", [])
                trip.weather     = result.get("weather", "")
                trip.best_season = result.get("best_season", "")
                trip.title       = result.get("title", trip.title)
                trip.status      = Trip.Status.UPCOMING
                trip.save()

                # Save budget items
                budget_items = result.get("budget_items", [])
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

                return Response({
                    "success": True,
                    "trip":    TripDetailSerializer(trip, context={"request": request}).data,
                    "raw":     result,
                })

            except Trip.DoesNotExist:
                pass

        # ── Return raw result without saving ───────────────────────
        return Response({
            "success": True,
            "raw":     result,
        })


# ── Chat history for a trip ───────────────────────────────────────
class TripChatHistoryView(APIView):
    """
    GET /api/chat/history/<trip_id>/
    Returns all chat messages for a specific trip.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, trip_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)

        messages = trip.messages.all().values(
            "id", "role", "content", "timestamp"
        )

        return Response({
            "success":  True,
            "trip_id":  str(trip.id),
            "messages": list(messages),
        })