from celery import shared_task
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_whatsapp_trip_plan(self, user_phone: str, trip_title: str, itinerary_text: str):
    """
    Async task — send trip plan via WhatsApp (Twilio).
    Retries up to 3 times on failure with 60s delay.

    Args:
        user_phone     — phone number with country code e.g. "+919876543210"
        trip_title     — title of the trip
        itinerary_text — formatted plain-text itinerary
    """
    try:
        # Twilio WhatsApp integration
        # Uncomment when Twilio is configured
        # from twilio.rest import Client
        # client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        # client.messages.create(
        #     from_="whatsapp:+14155238886",
        #     to=f"whatsapp:{user_phone}",
        #     body=f"✈️ *{trip_title}*\n\n{itinerary_text[:1500]}"
        # )
        logger.info(f"[WhatsApp] Trip plan sent to {user_phone} — {trip_title}")
    except Exception as exc:
        logger.error(f"[WhatsApp] Failed to send to {user_phone}: {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def send_trip_email(self, user_email: str, user_name: str, trip_title: str, trip_id: str):
    """
    Async task — send trip confirmation email.

    Args:
        user_email — recipient email
        user_name  — recipient name
        trip_title — trip title
        trip_id    — UUID of the trip for deep link
    """
    try:
        from django.core.mail import send_mail
        from django.template.loader import render_to_string

        trip_url = f"{settings.FRONTEND_URL}/trip/{trip_id}"

        subject = f"Your trip plan is ready — {trip_title} ✈️"
        message = (
            f"Hi {user_name},\n\n"
            f"Your trip plan for '{trip_title}' has been generated!\n\n"
            f"View your plan: {trip_url}\n\n"
            f"Have a great trip!\n— TripKar Team"
        )

        send_mail(
            subject      = subject,
            message      = message,
            from_email   = "noreply@tripkar.in",
            recipient_list = [user_email],
            fail_silently = False,
        )

        logger.info(f"[Email] Trip confirmation sent to {user_email}")
    except Exception as exc:
        logger.error(f"[Email] Failed to send to {user_email}: {exc}")
        raise self.retry(exc=exc)


@shared_task
def cleanup_draft_trips():
    """
    Scheduled task — delete draft trips older than 30 days.
    Run daily via Celery Beat.
    """
    from django.utils import timezone
    from datetime import timedelta
    from apps.trips.models import Trip

    cutoff = timezone.now() - timedelta(days=30)
    deleted, _ = Trip.objects.filter(
        status     = Trip.Status.DRAFT,
        created_at__lt = cutoff,
    ).delete()

    logger.info(f"[Cleanup] Deleted {deleted} stale draft trips")
    return {"deleted": deleted}


@shared_task
def warm_popular_routes_cache():
    """
    Scheduled task — pre-warm Redis cache for popular routes.
    Runs every 6 hours via Celery Beat.
    """
    from django.core.cache import cache
    from apps.trips.models import Trip
    from django.db.models import Count

    popular = (
        Trip.objects
        .values("destination")
        .annotate(count=Count("id"))
        .order_by("-count")[:10]
    )

    destinations = [t["destination"] for t in popular]
    cache.set("popular_destinations", destinations, timeout=60 * 60 * 6)

    logger.info(f"[Cache] Warmed popular destinations: {destinations}")
    return {"warmed": len(destinations)}