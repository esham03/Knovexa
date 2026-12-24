"""ContentSource, Article, and Fact Django Admin with review & verification tracking."""

from django.contrib import admin, messages
from django.utils import timezone

from .admin_filters import ReviewStatusFilter
from .models import Article, ContentSource, ContentStatus, Fact


@admin.register(ContentSource)
class ContentSourceAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "publisher",
        "source_type",
        "reliability_tier",
        "accessed_date",
    )
    list_filter = ("source_type", "reliability_tier")
    search_fields = ("title", "publisher", "url")


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "category",
        "status",
        "is_featured",
        "reading_time_minutes",
        "published_at",
        "last_verified_at",
        "next_review_date",
    )
    list_filter = ("status", "is_featured", "category", ReviewStatusFilter)
    search_fields = ("title", "slug", "summary", "content_markdown")
    prepopulated_fields = {"slug": ("title",)}
    date_hierarchy = "published_at"
    filter_horizontal = ("sources",)
    readonly_fields = ("reading_time_minutes", "view_count", "created_at", "updated_at")
    autocomplete_fields = ("category", "topic")
    actions = ("submit_for_review", "publish_selected", "archive_selected")

    fieldsets = (
        ("Core Content", {"fields": ("title", "slug", "category", "topic", "summary", "content_markdown")}),
        ("Media & Attribution", {"fields": ("cover_image_url", "cover_image_alt", "cover_image_attribution", "sources")}),
        ("Editorial Workflow", {"fields": ("status", "is_featured", "published_at", "author", "verified_by", "last_verified_at", "next_review_date")}),
        ("Metrics & Timestamps", {"fields": ("reading_time_minutes", "view_count", "created_at", "updated_at"), "classes": ("collapse",)}),
    )

    def save_model(self, request, obj, form, change):
        if not obj.author_id:
            obj.author = request.user
        if obj.status == ContentStatus.PUBLISHED:
            if not obj.published_at:
                obj.published_at = timezone.now()
            if not obj.verified_by_id:
                obj.verified_by = request.user
            if not obj.last_verified_at:
                obj.last_verified_at = timezone.now()
        super().save_model(request, obj, form, change)

    @admin.action(description="Move selected articles to IN_REVIEW")
    def submit_for_review(self, request, queryset):
        updated = queryset.update(status=ContentStatus.IN_REVIEW)
        self.message_user(request, f"Moved {updated} article(s) to IN_REVIEW.", messages.INFO)

    @admin.action(description="Publish selected articles (verifies source citation)")
    def publish_selected(self, request, queryset):
        if not (request.user.is_superuser or request.user.has_perm("articles.change_article")):
            self.message_user(request, "Permission denied.", messages.ERROR)
            return
        now = timezone.now()
        published = 0
        skipped = 0
        for article in queryset:
            if not article.sources.exists():
                skipped += 1
                continue
            article.status = ContentStatus.PUBLISHED
            article.published_at = article.published_at or now
            article.verified_by = request.user
            article.last_verified_at = now
            article.save()
            published += 1
        if skipped:
            self.message_user(
                request,
                f"Skipped {skipped} article(s) lacking a ContentSource reference (BR-003).",
                messages.WARNING,
            )
        if published:
            self.message_user(request, f"Published {published} article(s).", messages.SUCCESS)

    @admin.action(description="Archive selected articles")
    def archive_selected(self, request, queryset):
        updated = queryset.update(status=ContentStatus.ARCHIVED)
        self.message_user(request, f"Archived {updated} article(s).", messages.INFO)


@admin.register(Fact)
class FactAdmin(admin.ModelAdmin):
    list_display = (
        "short_title",
        "fact_type",
        "category",
        "status",
        "featured_date",
        "last_verified_at",
        "next_review_date",
    )
    list_filter = ("status", "fact_type", "category", ReviewStatusFilter)
    search_fields = ("title", "content")
    readonly_fields = ("created_at", "updated_at")
    actions = ("submit_for_review", "publish_selected", "archive_selected")

    @admin.display(description="Fact")
    def short_title(self, obj):
        return obj.title or obj.content[:65]

    @admin.action(description="Move selected facts to IN_REVIEW")
    def submit_for_review(self, request, queryset):
        updated = queryset.update(status=ContentStatus.IN_REVIEW)
        self.message_user(request, f"Moved {updated} fact(s) to IN_REVIEW.", messages.INFO)

    @admin.action(description="Publish selected facts (requires source)")
    def publish_selected(self, request, queryset):
        now = timezone.now()
        published = 0
        skipped = 0
        for fact in queryset:
            if not fact.source_id:
                skipped += 1
                continue
            fact.status = ContentStatus.PUBLISHED
            fact.verified_by = request.user
            fact.last_verified_at = now
            fact.save()
            published += 1
        if skipped:
            self.message_user(
                request,
                f"Skipped {skipped} fact(s) missing a ContentSource (BR-003).",
                messages.WARNING,
            )
        if published:
            self.message_user(request, f"Published {published} fact(s).", messages.SUCCESS)

    @admin.action(description="Archive selected facts")
    def archive_selected(self, request, queryset):
        updated = queryset.update(status=ContentStatus.ARCHIVED)
        self.message_user(request, f"Archived {updated} fact(s).", messages.INFO)
