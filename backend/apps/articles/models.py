"""ContentSource, Article, and Fact models."""

import math
import re

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q


class ContentStatus(models.TextChoices):
    DRAFT = "DRAFT", "Draft"
    IN_REVIEW = "IN_REVIEW", "In Review"
    PUBLISHED = "PUBLISHED", "Published"
    ARCHIVED = "ARCHIVED", "Archived"


class SourceType(models.TextChoices):
    GOVERNMENT = "GOVERNMENT", "Government"
    ACADEMIC = "ACADEMIC", "Academic"
    TEXTBOOK = "TEXTBOOK", "Textbook"
    NEWS = "NEWS", "News"
    INTERNATIONAL_ORG = "INTERNATIONAL_ORG", "International Organization"
    BOOK = "BOOK", "Book"
    OTHER = "OTHER", "Other"


class ReliabilityTier(models.TextChoices):
    PRIMARY = "PRIMARY", "Primary"
    SECONDARY = "SECONDARY", "Secondary"
    TERTIARY = "TERTIARY", "Tertiary"


class FactType(models.TextChoices):
    HISTORICAL = "HISTORICAL", "Historical"
    SCIENTIFIC = "SCIENTIFIC", "Scientific"
    INDIAN = "INDIAN", "Indian"
    WORLD = "WORLD", "World"
    GENERAL = "GENERAL", "General"


class ContentSource(models.Model):
    title = models.CharField(max_length=255)
    publisher = models.CharField(max_length=150)
    source_type = models.CharField(
        max_length=24,
        choices=SourceType.choices,
        default=SourceType.GOVERNMENT,
    )
    url = models.URLField(blank=True, default="")
    publication_date = models.DateField(null=True, blank=True)
    accessed_date = models.DateField(null=True, blank=True)
    reliability_tier = models.CharField(
        max_length=12,
        choices=ReliabilityTier.choices,
        default=ReliabilityTier.PRIMARY,
    )
    license_note = models.CharField(max_length=150, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "articles_contentsource"
        ordering = ["publisher", "title"]

    def __str__(self):
        return f"{self.title} ({self.publisher})"


class Article(models.Model):
    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.PROTECT,
        related_name="articles",
    )
    topic = models.ForeignKey(
        "categories.Topic",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="articles",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="authored_articles",
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_articles",
    )
    sources = models.ManyToManyField(
        ContentSource,
        blank=True,
        related_name="articles",
    )
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, db_index=True)
    summary = models.CharField(max_length=400)
    content_markdown = models.TextField()
    cover_image_url = models.URLField(blank=True, default="")
    cover_image_alt = models.CharField(max_length=200, blank=True, default="")
    cover_image_attribution = models.CharField(max_length=200, blank=True, default="")
    reading_time_minutes = models.PositiveSmallIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )
    status = models.CharField(
        max_length=16,
        choices=ContentStatus.choices,
        default=ContentStatus.DRAFT,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    view_count = models.PositiveIntegerField(default=0)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)
    last_verified_at = models.DateTimeField(null=True, blank=True)
    next_review_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "articles_article"
        ordering = ["-published_at", "-created_at"]
        indexes = [
            models.Index(fields=["status", "published_at"]),
            models.Index(fields=["category", "status"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(reading_time_minutes__gte=1),
                name="chk_article_reading_time_gte_1",
            ),
        ]

    def save(self, *args, **kwargs):
        if self.content_markdown:
            words = len(re.findall(r"\w+", self.content_markdown))
            self.reading_time_minutes = max(1, math.ceil(words / 200))
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Fact(models.Model):
    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="facts",
    )
    topic = models.ForeignKey(
        "categories.Topic",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="facts",
    )
    source = models.ForeignKey(
        ContentSource,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="facts",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_facts",
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_facts",
    )
    title = models.CharField(max_length=180, blank=True, default="")
    content = models.TextField()
    fact_type = models.CharField(
        max_length=16,
        choices=FactType.choices,
        default=FactType.GENERAL,
        db_index=True,
    )
    image_url = models.URLField(blank=True, default="")
    featured_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=16,
        choices=ContentStatus.choices,
        default=ContentStatus.DRAFT,
        db_index=True,
    )
    last_verified_at = models.DateTimeField(null=True, blank=True)
    next_review_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "articles_fact"
        ordering = ["-featured_date", "-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["featured_date"],
                condition=Q(featured_date__isnull=False),
                name="uniq_fact_featured_date",
            ),
        ]

    def __str__(self):
        return self.title or self.content[:60]
