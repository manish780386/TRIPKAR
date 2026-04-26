from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display  = ["user", "plan", "amount_inr", "status", "razorpay_order_id", "created_at"]
    list_filter   = ["status", "plan"]
    search_fields = ["user__email", "razorpay_order_id", "razorpay_payment_id"]
    ordering      = ["-created_at"]
    readonly_fields = [
        "id", "razorpay_order_id", "razorpay_payment_id",
        "razorpay_signature", "created_at", "updated_at",
    ]