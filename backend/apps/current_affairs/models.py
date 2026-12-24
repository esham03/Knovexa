"""CurrentAffair model enforcing mandatory published_date and sources (BR-002)."""

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from apps.articles.models import ContentStatus


class CurrentAffairSection(models.TextChoices):
    NATIONAL = "NATIONAL", "National News"
    INTERNATIONAL = "INTERNATIONAL", "International News"
    SCIENCE_TECH = "SCIENCE_TECH", "Science & Technology"
    SPORTS = "SPORTS", "Sports"
    AWARDS_APPOINTMENTS = "AWARDS_APPOINTMENTS", "Awards & Appointments"
    GOVERNMENT_SCHEMES = "GOVERNMENT_SCHEMES", "Government Schemes"


class CurrentAffair(models.Model):
    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="current_affairs",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_current_affairs",
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_current_affairs",
    )
    sources = models.ManyToManyField(
        "articles.ContentSource",
        blank=True,
        related_name="current_affairs",
    )
    headline = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, db_index=True)
    summary = models.CharField(max_length=500)
    content_markdown = models.TextField()
    section = models.CharField(
        max_length=24,
        choices=CurrentAffairSection.choices,
        db_index=True,
    )
    published_date = models.DateField(db_index=True)
    summary_month = models.CharField(max_length=7, db_index=True, editable=False)
    image_url = models.URLField(blank=True, default="")
    scheme_metadata = models.JSONField(null=True, blank=True)
    status = models.CharField(
        max_length=16,
        choices=ContentStatus.choices,
        default=ContentStatus.DRAFT,
        db_index=True,
    )
    is_highlighted = models.BooleanField(default=False, db_index=True)
    last_verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "current_affairs_currentaffair"
        ordering = ["-published_date", "-created_at"]
        indexes = [
            models.Index(fields=["status", "published_date"]),
            models.Index(fields=["summary_month", "section"]),
        ]

    def clean(self):
        if self.status == ContentStatus.PUBLISHED:
            if not self.published_date:
                raise ValidationError("published_date is mandatory before publishing (BR-002).")
            if self.pk and not self.sources.exists():
                raise ValidationError(
                    "At least one credible ContentSource is required before publishing (BR-002)."
                )

    def save(self, *args, **kwargs):
        if self.published_date:
            self.summary_month = self.published_date.strftime("%Y-%m")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"[{self.published_date}] {self.headline}"
