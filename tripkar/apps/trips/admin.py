from django.contrib import admin
from .models import Trip, BudgetItem, ChatMessage


class BudgetItemInline(admin.TabularInline):
    model  = BudgetItem
    extra  = 0
    fields = ["category", "label", "amount"]


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display   = ["title", "destination", "user", "status", "travelers", "budget", "created_at"]
    list_filter    = ["status"]
    search_fields  = ["title", "destination", "user__email"]
    ordering       = ["-created_at"]
    inlines        = [BudgetItemInline]
    readonly_fields = ["id", "created_at", "updated_at"]

    fieldsets = (
        ("Core",    {"fields": ("id", "user", "title", "destination", "origin", "status")}),
        ("Dates",   {"fields": ("start_date", "end_date")}),
        ("Budget",  {"fields": ("travelers", "budget")}),
        ("Content", {"fields": ("itinerary", "tips", "tags", "weather", "best_season")}),
        ("Meta",    {"fields": ("created_at", "updated_at")}),
    )


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display  = ["user", "role", "content_preview", "timestamp"]
    list_filter   = ["role"]
    search_fields = ["user__email", "content"]
    ordering      = ["-timestamp"]

    def content_preview(self, obj):
        return obj.content[:80]
    content_preview.short_description = "Content"