"""Custom User, StudentProfile, and UserPreference Django Admin."""

from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import StudentProfile, User, UserPreference


class StudentProfileInline(admin.StackedInline):
    model = StudentProfile
    can_delete = False
    extra = 0
    readonly_fields = ("current_streak", "longest_streak", "last_active_date", "updated_at")


class UserPreferenceInline(admin.StackedInline):
    model = UserPreference
    can_delete = False
    extra = 0
    filter_horizontal = ("preferred_categories",)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = (
        "email",
        "username",
        "full_name",
        "role",
        "is_active",
        "is_staff",
        "email_verified",
        "date_joined",
    )
    list_filter = ("role", "is_active", "is_staff", "email_verified")
    search_fields = ("email", "username", "full_name")
    ordering = ("-date_joined",)
    readonly_fields = ("date_joined", "last_login")
    inlines = (StudentProfileInline, UserPreferenceInline)

    fieldsets = (
        (None, {"fields": ("email", "username", "password")}),
        ("Personal Info", {"fields": ("full_name", "email_verified")}),
        (
            "Role & Permissions",
            {
                "fields": (
                    "role",
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Important Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "username",
                    "full_name",
                    "role",
                    "password1",
                    "password2",
                ),
            },
        ),
    )

    actions = ("activate_users", "deactivate_users")

    @admin.action(description="Activate selected users")
    def activate_users(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f"Activated {updated} user(s).", messages.SUCCESS)

    @admin.action(description="Deactivate selected users (protects last superuser)")
    def deactivate_users(self, request, queryset):
        superusers = User.objects.filter(is_superuser=True, is_active=True)
        blocked = 0
        deactivated = 0
        for u in queryset:
            if u.is_superuser and superusers.exclude(pk=u.pk).count() == 0:
                blocked += 1
                continue
            u.is_active = False
            u.save(update_fields=["is_active"])
            deactivated += 1
        if blocked:
            self.message_user(
                request,
                f"Skipped {blocked} superuser(s) to prevent locking out the last active admin.",
                messages.WARNING,
            )
        if deactivated:
            self.message_user(request, f"Deactivated {deactivated} user(s).", messages.SUCCESS)


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "education_level",
        "target_exam",
        "current_streak",
        "longest_streak",
        "last_active_date",
    )
    list_filter = ("education_level",)
    search_fields = ("user__email", "user__username", "target_exam")
    readonly_fields = ("updated_at",)


@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "default_difficulty",
        "daily_quiz_goal",
        "daily_article_goal",
        "receive_daily_digest",
    )
    list_filter = ("default_difficulty", "receive_daily_digest")
    search_fields = ("user__email", "user__username")
    filter_horizontal = ("preferred_categories",)
