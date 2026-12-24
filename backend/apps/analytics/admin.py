"""DailyActivity Django Admin."""

from django.contrib import admin

from .models import DailyActivity


@admin.register(DailyActivity)
class DailyActivityAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "activity_date",
        "quizzes_completed",
        "questions_answered",
        "correct_answers",
        "articles_read",
        "goal_met",
    )
    list_filter = ("goal_met", "activity_date")
    search_fields = ("user__email", "user__username")
    date_hierarchy = "activity_date"
