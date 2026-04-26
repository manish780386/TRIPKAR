import hmac
import hashlib
import razorpay

from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status

from .models import Payment

# ── Razorpay client ───────────────────────────────────────────────
rzp_client = razorpay.Client(
    auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
)

# ── Plan config ───────────────────────────────────────────────────
PLAN_PRICES = {
    "pro":  199 * 100,    # ₹199 in paise
    "team": 499 * 100,    # ₹499 in paise
}


# ── Create Razorpay order ─────────────────────────────────────────
class CreateOrderView(APIView):
    """
    POST /api/payments/create-order/

    Creates a Razorpay order and returns the order_id to the frontend.
    Frontend uses order_id to open Razorpay checkout modal.

    Request body:
    {
        "plan":    "pro" | "team",
        "trip_id": "uuid"   (optional, for pro per-trip payment)
    }
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        plan    = request.data.get("plan", "").lower()
        trip_id = request.data.get("trip_id")

        if plan not in PLAN_PRICES:
            return Response(
                {"success": False, "error": {"message": "Invalid plan. Choose 'pro' or 'team'."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        amount = PLAN_PRICES[plan]

        # ── Create Razorpay order ──────────────────────────────────
        try:
            order = rzp_client.order.create({
                "amount":   amount,
                "currency": "INR",
                "receipt":  f"tripkar_{request.user.id}_{plan}",
                "notes": {
                    "user_id": str(request.user.id),
                    "plan":    plan,
                    "trip_id": trip_id or "",
                },
            })
        except Exception as e:
            return Response(
                {"success": False, "error": {"message": "Payment gateway error. Please try again."}},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # ── Save payment record ────────────────────────────────────
        payment = Payment.objects.create(
            user               = request.user,
            razorpay_order_id  = order["id"],
            plan               = plan,
            amount             = amount,
            status             = Payment.Status.PENDING,
            trip_id            = trip_id or None,
        )

        return Response({
            "success":          True,
            "order_id":         order["id"],
            "amount":           amount,
            "currency":         "INR",
            "razorpay_key_id":  settings.RAZORPAY_KEY_ID,
            "plan":             plan,
            "payment_id":       str(payment.id),
        })


# ── Verify payment after Razorpay callback ────────────────────────
class VerifyPaymentView(APIView):
    """
    POST /api/payments/verify/

    Called by frontend after Razorpay checkout success.
    Verifies signature, marks payment captured, upgrades user plan.

    Request body:
    {
        "razorpay_order_id":   "...",
        "razorpay_payment_id": "...",
        "razorpay_signature":  "..."
    }
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        order_id   = request.data.get("razorpay_order_id", "")
        payment_id = request.data.get("razorpay_payment_id", "")
        signature  = request.data.get("razorpay_signature", "")

        if not all([order_id, payment_id, signature]):
            return Response(
                {"success": False, "error": {"message": "Missing payment details."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Verify HMAC signature ──────────────────────────────────
        generated_sig = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            f"{order_id}|{payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(generated_sig, signature):
            return Response(
                {"success": False, "error": {"message": "Payment verification failed. Invalid signature."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Update payment record ──────────────────────────────────
        try:
            payment = Payment.objects.get(
                razorpay_order_id = order_id,
                user              = request.user,
            )
            payment.razorpay_payment_id = payment_id
            payment.razorpay_signature  = signature
            payment.status              = Payment.Status.CAPTURED
            payment.save()
        except Payment.DoesNotExist:
            return Response(
                {"success": False, "error": {"message": "Payment record not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Upgrade user plan ──────────────────────────────────────
        user      = request.user
        user.plan = payment.plan
        user.save(update_fields=["plan"])

        from apps.users.serializers import UserSerializer
        return Response({
            "success": True,
            "message": f"Payment successful! Your plan has been upgraded to {payment.plan.upper()}.",
            "user":    UserSerializer(user, context={"request": request}).data,
        })


# ── Razorpay webhook ──────────────────────────────────────────────
@method_decorator(csrf_exempt, name="dispatch")
class RazorpayWebhookView(APIView):
    """
    POST /api/payments/webhook/

    Handles async Razorpay webhook events.
    Verifies webhook signature using Razorpay-Signature header.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        webhook_secret = settings.RAZORPAY_KEY_SECRET
        webhook_sig    = request.headers.get("X-Razorpay-Signature", "")
        payload        = request.body

        # ── Verify webhook signature ───────────────────────────────
        generated_sig = hmac.new(
            webhook_secret.encode(),
            payload,
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(generated_sig, webhook_sig):
            return Response(
                {"error": "Invalid signature."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Handle event ───────────────────────────────────────────
        import json
        event = json.loads(payload)
        event_type = event.get("event")

        if event_type == "payment.captured":
            payment_entity = event["payload"]["payment"]["entity"]
            order_id       = payment_entity.get("order_id")

            try:
                payment        = Payment.objects.get(razorpay_order_id=order_id)
                payment.status = Payment.Status.CAPTURED
                payment.razorpay_payment_id = payment_entity.get("id", "")
                payment.save()

                # Upgrade plan
                user      = payment.user
                user.plan = payment.plan
                user.save(update_fields=["plan"])
            except Payment.DoesNotExist:
                pass

        elif event_type == "payment.failed":
            order_id = event["payload"]["payment"]["entity"].get("order_id")
            try:
                payment        = Payment.objects.get(razorpay_order_id=order_id)
                payment.status = Payment.Status.FAILED
                payment.save()
            except Payment.DoesNotExist:
                pass

        return Response({"status": "ok"})