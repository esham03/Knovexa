"""Read-only QuizAttempt and AttemptAnswer Django Admin."""

from django.contrib import admin

from .models import AttemptAnswer, QuizAttempt


class AttemptAnswerInline(admin.TabularInline):
    model = AttemptAnswer
    extra = 0
    can_delete = False
    readonly_fields = (
        "question_order",
        "question",
        "selected_option",
        "is_correct",
        "marks_awarded",
        "answered_at",
    )


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "title_snapshot",
        "attempt_mode",
        "status",
        "percentage",
        "started_at",
        "submitted_at",
    )
    list_filter = ("status", "attempt_mode")
    search_fields = ("user__email", "user__username", "title_snapshot")
    readonly_fields = (
        "id",
        "user",
        "quiz",
        "title_snapshot",
        "attempt_mode",
        "status",
        "total_questions",
        "correct_count",
        "incorrect_count",
        "unanswered_count",
        "score",
        "max_score",
        "percentage",
        "started_at",
        "expires_at",
        "submitted_at",
        "time_taken_seconds",
    )
    inlines = (AttemptAnswerInline,)
