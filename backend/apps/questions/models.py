"""Question and QuestionOption models with duplicate detection hash."""

import hashlib
import re

from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.articles.models import ContentStatus


class Difficulty(models.TextChoices):
    EASY = "EASY", "Easy"
    MEDIUM = "MEDIUM", "Medium"
    HARD = "HARD", "Hard"


class QuestionType(models.TextChoices):
    MCQ = "MCQ", "Multiple Choice"


def compute_question_hash(text):
    normalized = re.sub(r"[^a-z0-9\s]", "", (text or "").lower())
    normalized = re.sub(r"\s+", " ", normalized).strip()
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


class Question(models.Model):
    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.PROTECT,
        related_name="questions",
    )
    topic = models.ForeignKey(
        "categories.Topic",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="questions",
    )
    source = models.ForeignKey(
        "articles.ContentSource",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="questions",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_questions",
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_questions",
    )
    question_text = models.TextField()
    normalized_hash = models.CharField(max_length=64, db_index=True, editable=False)
    difficulty = models.CharField(
        max_length=10,
        choices=Difficulty.choices,
        default=Difficulty.MEDIUM,
        db_index=True,
    )
    explanation = models.TextField(blank=True, default="")
    question_type = models.CharField(
        max_length=10,
        choices=QuestionType.choices,
        default=QuestionType.MCQ,
    )
    status = models.CharField(
        max_length=16,
        choices=ContentStatus.choices,
        default=ContentStatus.DRAFT,
        db_index=True,
    )
    daily_featured_date = models.DateField(null=True, blank=True)
    last_verified_at = models.DateTimeField(null=True, blank=True)
    next_review_date = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "questions_question"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["category", "difficulty", "status"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["daily_featured_date"],
                condition=Q(daily_featured_date__isnull=False),
                name="uniq_question_daily_featured_date",
            ),
        ]

    def save(self, *args, **kwargs):
        self.normalized_hash = compute_question_hash(self.question_text)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.question_text[:70]


class QuestionOption(models.Model):
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name="options",
    )
    option_label = models.CharField(max_length=4)
    option_text = models.TextField()
    is_correct = models.BooleanField(default=False)
    display_order = models.PositiveSmallIntegerField(default=1)

    class Meta:
        db_table = "questions_questionoption"
        ordering = ["display_order", "option_label"]
        constraints = [
            models.UniqueConstraint(
                fields=["question", "option_label"],
                name="uniq_option_question_label",
            ),
            models.UniqueConstraint(
                fields=["question"],
                condition=Q(is_correct=True),
                name="uniq_single_correct_option_per_question",
            ),
        ]

    def __str__(self):
        return f"{self.option_label}: {self.option_text[:40]}"
