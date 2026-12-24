"""Achievement and UserAchievement Django Admin."""

from django.contrib import admin

from .models import Achievement, UserAchievement


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = (
        "code",
        "name",
        "criteria_type",
        "criteria_threshold",
        "points",
        "is_active",
    )
    list_filter = ("criteria_type", "is_active")
    search_fields = ("code", "name", "description")


@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ("user", "achievement", "earned_at")
    list_filter = ("achievement",)
    search_fields = ("user__email", "user__username", "achievement__code")
    readonly_fields = ("earned_at",)
