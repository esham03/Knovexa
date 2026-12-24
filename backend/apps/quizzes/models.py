"""Quiz and QuizQuestion models."""

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q

from apps.articles.models import ContentStatus


class QuizType(models.TextChoices):
    STANDARD = "STANDARD", "Standard"
    DAILY = "DAILY", "Daily Quiz"
    CATEGORY = "CATEGORY", "Category Drill"
    TOPIC = "TOPIC", "Topic Drill"
    TIMED = "TIMED", "Timed Challenge"
    RANDOM_TEMPLATE = "RANDOM_TEMPLATE", "Random Template"


class QuizDifficulty(models.TextChoices):
    EASY = "EASY", "Easy"
    MEDIUM = "MEDIUM", "Medium"
    HARD = "HARD", "Hard"
    MIXED = "MIXED", "Mixed"


class Quiz(models.Model):
    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="quizzes",
    )
    topic = models.ForeignKey(
        "categories.Topic",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="quizzes",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_quizzes",
    )
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, db_index=True)
    description = models.TextField(blank=True, default="")
    quiz_type = models.CharField(
        max_length=20,
        choices=QuizType.choices,
        default=QuizType.STANDARD,
        db_index=True,
    )
    difficulty = models.CharField(
        max_length=10,
        choices=QuizDifficulty.choices,
        default=QuizDifficulty.MIXED,
        db_index=True,
    )
    is_timed = models.BooleanField(default=False)
    time_limit_seconds = models.PositiveIntegerField(null=True, blank=True)
    daily_date = models.DateField(null=True, blank=True)
    passing_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=60.00,
    )
    status = models.CharField(
        max_length=16,
        choices=ContentStatus.choices,
        default=ContentStatus.DRAFT,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "quizzes_quiz"
        ordering = ["-is_featured", "-published_at", "-created_at"]
        verbose_name_plural = "quizzes"
        constraints = [
            models.UniqueConstraint(
                fields=["daily_date"],
                condition=Q(quiz_type="DAILY") & Q(daily_date__isnull=False),
                name="uniq_daily_quiz_date",
            ),
            models.CheckConstraint(
                condition=Q(is_timed=False) | Q(time_limit_seconds__gt=0),
                name="chk_quiz_timed_limit_positive",
            ),
        ]

    def clean(self):
        if self.status == ContentStatus.PUBLISHED and self.pk:
            published_q_count = self.quiz_questions.filter(
                question__status=ContentStatus.PUBLISHED,
                question__is_active=True,
            ).count()
            if published_q_count < 1:
                raise ValidationError(
                    "A quiz must contain at least one published active question before publishing (BR-007)."
                )

    def __str__(self):
        return self.title


class QuizQuestion(models.Model):
    quiz = models.ForeignKey(
        Quiz,
        on_delete=models.CASCADE,
        related_name="quiz_questions",
    )
    question = models.ForeignKey(
        "questions.Question",
        on_delete=models.PROTECT,
        related_name="quiz_links",
    )
    display_order = models.PositiveIntegerField(default=1)
    marks = models.DecimalField(max_digits=5, decimal_places=2, default=1.00)

    class Meta:
        db_table = "quizzes_quizquestion"
        ordering = ["display_order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["quiz", "question"],
                name="uniq_quiz_question_link",
            ),
        ]

    def __str__(self):
        return f"{self.quiz.slug} #{self.display_order}"
