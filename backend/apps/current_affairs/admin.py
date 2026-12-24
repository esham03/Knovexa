"""CurrentAffair Django Admin enforcing BR-002 (mandatory published_date & ContentSource)."""

from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.utils import timezone

from apps.articles.models import ContentStatus

from .models import CurrentAffair


@admin.register(CurrentAffair)
class CurrentAffairAdmin(admin.ModelAdmin):
    list_display = (
        "headline",
        "section",
        "published_date",
        "summary_month",
        "status",
        "is_highlighted",
        "last_verified_at",
    )
    list_filter = ("status", "section", "is_highlighted", "summary_month")
    search_fields = ("headline", "slug", "summary", "content_markdown")
    prepopulated_fields = {"slug": ("headline",)}
    date_hierarchy = "published_date"
    filter_horizontal = ("sources",)
    readonly_fields = ("summary_month", "created_at", "updated_at")
    actions = ("submit_for_review", "publish_selected", "archive_selected")

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)
        obj = form.instance
        if obj.status == ContentStatus.PUBLISHED and (not obj.published_date or not obj.sources.exists()):
            obj.status = ContentStatus.IN_REVIEW
            obj.save(update_fields=["status"])
            self.message_user(
                request,
                "Reverted to IN_REVIEW: CurrentAffair requires published_date and >= 1 ContentSource before publishing (BR-002).",
                messages.ERROR,
            )

    def save_model(self, request, obj, form, change):
        if not obj.created_by_id:
            obj.created_by = request.user
        if obj.status == ContentStatus.PUBLISHED and not obj.last_verified_at:
            obj.verified_by = request.user
            obj.last_verified_at = timezone.now()
        super().save_model(request, obj, form, change)

    @admin.action(description="Move selected entries to IN_REVIEW")
    def submit_for_review(self, request, queryset):
        updated = queryset.update(status=ContentStatus.IN_REVIEW)
        self.message_user(request, f"Moved {updated} entry(ies) to IN_REVIEW.", messages.INFO)

    @admin.action(description="Publish selected entries (enforces BR-002)")
    def publish_selected(self, request, queryset):
        now = timezone.now()
        published = 0
        skipped = 0
        for item in queryset:
            if not item.published_date or not item.sources.exists():
                skipped += 1
                continue
            item.status = ContentStatus.PUBLISHED
            item.verified_by = request.user
            item.last_verified_at = now
            try:
                item.full_clean()
                item.save()
                published += 1
            except ValidationError:
                skipped += 1
        if skipped:
            self.message_user(
                request,
                f"Blocked {skipped} entry(ies) missing published_date or ContentSource (BR-002).",
                messages.WARNING,
            )
        if published:
            self.message_user(request, f"Published {published} entry(ies).", messages.SUCCESS)

    @admin.action(description="Archive selected entries")
    def archive_selected(self, request, queryset):
        updated = queryset.update(status=ContentStatus.ARCHIVED)
        self.message_user(request, f"Archived {updated} entry(ies).", messages.INFO)
