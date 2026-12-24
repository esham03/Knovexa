"""QuizAttempt (UUID PK) and AttemptAnswer models."""

import uuid

from django.conf import settings
from django.db import models
from django.db.models import Q


class AttemptMode(models.TextChoices):
    QUIZ = "QUIZ", "Quiz"
    RANDOM = "RANDOM", "Random Quiz"
    DAILY = "DAILY", "Daily Quiz"


class AttemptStatus(models.TextChoices):
    IN_PROGRESS = "IN_PROGRESS", "In Progress"
    SUBMITTED = "SUBMITTED", "Submitted"
    EXPIRED = "EXPIRED", "Expired"


class QuizAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="quiz_attempts",
    )
    quiz = models.ForeignKey(
        "quizzes.Quiz",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="attempts",
    )
    title_snapshot = models.CharField(max_length=200, default="Practice Quiz")
    attempt_mode = models.CharField(
        max_length=12,
        choices=AttemptMode.choices,
        default=AttemptMode.QUIZ,
    )
    status = models.CharField(
        max_length=16,
        choices=AttemptStatus.choices,
        default=AttemptStatus.IN_PROGRESS,
        db_index=True,
    )
    total_questions = models.PositiveIntegerField(default=0)
    correct_count = models.PositiveIntegerField(default=0)
    incorrect_count = models.PositiveIntegerField(default=0)
    unanswered_count = models.PositiveIntegerField(default=0)
    score = models.DecimalField(max_digits=7, decimal_places=2, default=0.00)
    max_score = models.DecimalField(max_digits=7, decimal_places=2, default=0.00)
    percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    time_limit_seconds = models.PositiveIntegerField(null=True, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    time_taken_seconds = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        db_table = "results_quizattempt"
        ordering = ["-started_at"]
        indexes = [
            models.Index(fields=["user", "status", "submitted_at"]),
            models.Index(fields=["quiz", "status"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(percentage__gte=0) & Q(percentage__lte=100),
                name="chk_attempt_percentage_bounds",
            ),
        ]

    def __str__(self):
        return f"Attempt<{self.id}> ({self.status})"


class AttemptAnswer(models.Model):
    attempt = models.ForeignKey(
        QuizAttempt,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    question = models.ForeignKey(
        "questions.Question",
        on_delete=models.PROTECT,
        related_name="attempt_answers",
    )
    selected_option = models.ForeignKey(
        "questions.QuestionOption",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="attempt_selections",
    )
    question_order = models.PositiveIntegerField(default=1)
    max_marks = models.DecimalField(max_digits=5, decimal_places=2, default=1.00)
    is_correct = models.BooleanField(null=True, blank=True)
    marks_awarded = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    answered_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "results_attemptanswer"
        ordering = ["question_order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "question"],
                name="uniq_attempt_answer_question",
            ),
        ]

    def __str__(self):
        return f"Answer<{self.attempt_id}:{self.question_id}>"
