"""Question & QuestionOption Django Admin with duplicate normalized_hash alerts."""

from django.contrib import admin, messages
from django.db.models import Count
from django.utils import timezone

from apps.articles.admin_filters import ReviewStatusFilter
from apps.articles.models import ContentStatus

from .models import Question, QuestionOption, compute_question_hash


class QuestionOptionInline(admin.TabularInline):
    model = QuestionOption
    extra = 4
    min_num = 2
    fields = ("option_label", "option_text", "is_correct", "display_order")


class DuplicateQuestionFilter(admin.SimpleListFilter):
    title = "duplicate status"
    parameter_name = "dup_status"

    def lookups(self, request, model_admin):
        return [("duplicates", "Potential duplicates (same hash)")]

    def queryset(self, request, queryset):
        if self.value() == "duplicates":
            dup_hashes = (
                Question.objects.values("normalized_hash")
                .annotate(cnt=Count("id"))
                .filter(cnt__gt=1)
                .values_list("normalized_hash", flat=True)
            )
            return queryset.filter(normalized_hash__in=dup_hashes)
        return queryset


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = (
        "short_question",
        "category",
        "difficulty",
        "status",
        "duplicate_flag",
        "daily_featured_date",
        "next_review_date",
    )
    list_filter = (
        "status",
        "difficulty",
        "is_active",
        "category",
        DuplicateQuestionFilter,
        ReviewStatusFilter,
    )
    search_fields = ("question_text", "explanation", "normalized_hash")
    readonly_fields = ("normalized_hash", "created_at", "updated_at")
    inlines = (QuestionOptionInline,)
    actions = ("submit_for_review", "publish_selected", "archive_selected")

    fieldsets = (
        ("Question & Explanation", {"fields": ("category", "topic", "difficulty", "question_text", "explanation", "source")}),
        ("Publishing & Scheduling", {"fields": ("status", "is_active", "daily_featured_date", "created_by", "verified_by", "last_verified_at", "next_review_date")}),
        ("Deduplication & Audit", {"fields": ("normalized_hash", "created_at", "updated_at"), "classes": ("collapse",)}),
    )

    @admin.display(description="Question")
    def short_question(self, obj):
        return obj.question_text[:75]

    @admin.display(description="Duplicate Check")
    def duplicate_flag(self, obj):
        count = Question.objects.filter(normalized_hash=obj.normalized_hash).count()
        return f"DUPLICATE ({count})" if count > 1 else "Unique"

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        candidate_hash = compute_question_hash(obj.question_text)
        duplicates = Question.objects.filter(normalized_hash=candidate_hash).exclude(pk=obj.pk)
        if duplicates.exists():
            self.message_user(
                request,
                f"Warning: {duplicates.count()} existing question(s) share the same normalized text hash ({candidate_hash[:10]}...). Review before publishing.",
                messages.WARNING,
            )
        if obj.status == ContentStatus.PUBLISHED and not obj.last_verified_at:
            obj.verified_by = request.user
            obj.last_verified_at = timezone.now()
        super().save_model(request, obj, form, change)

    @admin.action(description="Move selected questions to IN_REVIEW")
    def submit_for_review(self, request, queryset):
        updated = queryset.update(status=ContentStatus.IN_REVIEW)
        self.message_user(request, f"Moved {updated} question(s) to IN_REVIEW.", messages.INFO)

    @admin.action(description="Publish selected questions")
    def publish_selected(self, request, queryset):
        now = timezone.now()
        published = 0
        skipped = 0
        for q in queryset:
            if not q.options.filter(is_correct=True).exists():
                skipped += 1
                continue
            q.status = ContentStatus.PUBLISHED
            q.verified_by = request.user
            q.last_verified_at = now
            q.save()
            published += 1
        if skipped:
            self.message_user(
                request,
                f"Skipped {skipped} question(s) with no correct option marked.",
                messages.WARNING,
            )
        if published:
            self.message_user(request, f"Published {published} question(s).", messages.SUCCESS)

    @admin.action(description="Archive selected questions")
    def archive_selected(self, request, queryset):
        updated = queryset.update(status=ContentStatus.ARCHIVED)
        self.message_user(request, f"Archived {updated} question(s).", messages.INFO)
