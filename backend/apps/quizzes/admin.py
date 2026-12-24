"""Quiz and QuizQuestion Django Admin enforcing BR-007."""

from django.contrib import admin, messages
from django.utils import timezone

from apps.articles.models import ContentStatus

from .models import Quiz, QuizQuestion


class QuizQuestionInline(admin.TabularInline):
    model = QuizQuestion
    extra = 1
    fields = ("question", "display_order", "marks")
    autocomplete_fields = ("question",)


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "quiz_type",
        "difficulty",
        "category",
        "is_timed",
        "status",
        "is_featured",
        "daily_date",
    )
    list_filter = ("status", "quiz_type", "difficulty", "is_timed", "is_featured", "category")
    search_fields = ("title", "slug", "description")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at", "updated_at")
    inlines = (QuizQuestionInline,)
    actions = ("publish_selected", "archive_selected")

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        if obj.status == ContentStatus.PUBLISHED and not obj.published_at:
            obj.published_at = timezone.now()
        super().save_model(request, obj, form, change)

    @admin.action(description="Publish selected quizzes (enforces BR-007)")
    def publish_selected(self, request, queryset):
        now = timezone.now()
        published = 0
        skipped = 0
        for quiz in queryset:
            has_q = quiz.quiz_questions.filter(
                question__status=ContentStatus.PUBLISHED,
                question__is_active=True,
            ).exists()
            if not has_q:
                skipped += 1
                continue
            quiz.status = ContentStatus.PUBLISHED
            quiz.published_at = quiz.published_at or now
            quiz.save()
            published += 1
        if skipped:
            self.message_user(
                request,
                f"Skipped {skipped} quiz(zes) lacking >= 1 published active question (BR-007).",
                messages.WARNING,
            )
        if published:
            self.message_user(request, f"Published {published} quiz(zes).", messages.SUCCESS)

    @admin.action(description="Archive selected quizzes")
    def archive_selected(self, request, queryset):
        updated = queryset.update(status=ContentStatus.ARCHIVED)
        self.message_user(request, f"Archived {updated} quiz(zes).", messages.INFO)
