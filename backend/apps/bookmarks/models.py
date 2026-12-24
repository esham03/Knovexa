"""Bookmark model with explicit typed nullable FKs and strict single-target CHECK constraint."""

from django.conf import settings
from django.db import models
from django.db.models import Q


class BookmarkTargetType(models.TextChoices):
    ARTICLE = "ARTICLE", "Article"
    QUESTION = "QUESTION", "Question"
    FACT = "FACT", "Fact"
    CURRENT_AFFAIR = "CURRENT_AFFAIR", "Current Affair"


class Bookmark(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookmarks",
    )
    target_type = models.CharField(
        max_length=16,
        choices=BookmarkTargetType.choices,
        db_index=True,
    )
    article = models.ForeignKey(
        "articles.Article",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="bookmarks",
    )
    question = models.ForeignKey(
        "questions.Question",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="bookmarks",
    )
    fact = models.ForeignKey(
        "articles.Fact",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="bookmarks",
    )
    current_affair = models.ForeignKey(
        "current_affairs.CurrentAffair",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="bookmarks",
    )
    note = models.CharField(max_length=300, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "bookmarks_bookmark"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "target_type", "created_at"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(target_type="ARTICLE", article__isnull=False, question__isnull=True, fact__isnull=True, current_affair__isnull=True)
                    | Q(target_type="QUESTION", article__isnull=True, question__isnull=False, fact__isnull=True, current_affair__isnull=True)
                    | Q(target_type="FACT", article__isnull=True, question__isnull=True, fact__isnull=False, current_affair__isnull=True)
                    | Q(target_type="CURRENT_AFFAIR", article__isnull=True, question__isnull=True, fact__isnull=True, current_affair__isnull=False)
                ),
                name="chk_bookmark_single_matching_target",
            ),
            models.UniqueConstraint(
                fields=["user", "article"],
                condition=Q(article__isnull=False),
                name="uniq_bookmark_user_article",
            ),
            models.UniqueConstraint(
                fields=["user", "question"],
                condition=Q(question__isnull=False),
                name="uniq_bookmark_user_question",
            ),
            models.UniqueConstraint(
                fields=["user", "fact"],
                condition=Q(fact__isnull=False),
                name="uniq_bookmark_user_fact",
            ),
            models.UniqueConstraint(
                fields=["user", "current_affair"],
                condition=Q(current_affair__isnull=False),
                name="uniq_bookmark_user_current_affair",
            ),
        ]

    def __str__(self):
        return f"Bookmark<{self.user_id}:{self.target_type}>"
