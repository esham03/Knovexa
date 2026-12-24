"""Shared Django Admin filters and editorial workflow helpers."""

from django.contrib import admin
from django.utils import timezone


class ReviewStatusFilter(admin.SimpleListFilter):
    title = "review schedule"
    parameter_name = "review_schedule"

    def lookups(self, request, model_admin):
        return [
            ("overdue", "Overdue review"),
            ("upcoming_30", "Due within 30 days"),
            ("unverified", "Never verified"),
        ]

    def queryset(self, request, queryset):
        today = timezone.now().date()
        val = self.value()
        if val == "overdue":
            return queryset.filter(next_review_date__isnull=False, next_review_date__lte=today)
        if val == "upcoming_30":
            from datetime import timedelta

            return queryset.filter(
                next_review_date__gt=today,
                next_review_date__lte=today + timedelta(days=30),
            )
        if val == "unverified":
            return queryset.filter(last_verified_at__isnull=True)
        return queryset
