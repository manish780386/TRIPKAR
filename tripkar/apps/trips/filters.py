import django_filters
from .models import Trip


class TripFilter(django_filters.FilterSet):
    """
    Filter trips by status, destination, budget range, and date range.

    Usage:
        GET /api/trips/?status=upcoming
        GET /api/trips/?min_budget=5000&max_budget=20000
        GET /api/trips/?start_after=2025-01-01
    """

    status      = django_filters.ChoiceFilter(choices=Trip.Status.choices)
    destination = django_filters.CharFilter(lookup_expr="icontains")
    min_budget  = django_filters.NumberFilter(field_name="budget", lookup_expr="gte")
    max_budget  = django_filters.NumberFilter(field_name="budget", lookup_expr="lte")
    start_after = django_filters.DateFilter(field_name="start_date", lookup_expr="gte")
    start_before= django_filters.DateFilter(field_name="start_date", lookup_expr="lte")
    travelers   = django_filters.NumberFilter(field_name="travelers")

    class Meta:
        model  = Trip
        fields = [
            "status", "destination",
            "min_budget", "max_budget",
            "start_after", "start_before",
            "travelers",
        ]