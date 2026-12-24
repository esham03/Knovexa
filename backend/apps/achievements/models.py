"""Achievement and UserAchievement models."""

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class AchievementCriteriaType(models.TextChoices):
    QUIZZES_COMPLETED = "QUIZZES_COMPLETED", "Quizzes Completed"
    QUESTIONS_CORRECT = "QUESTIONS_CORRECT", "Questions Correct"
    STREAK_DAYS = "STREAK_DAYS", "Streak Days"
    HIGH_ACCURACY = "HIGH_ACCURACY", "High Accuracy (%)"
    ARTICLES_READ = "ARTICLES_READ", "Articles Read"
    CATEGORIES_EXPLORED = "CATEGORIES_EXPLORED", "Categories Explored"


class Achievement(models.Model):
    code = models.CharField(max_length=60, unique=True)
    name = models.CharField(max_length=100)
    description = models.CharField(max_length=300)
    icon_name = models.CharField(max_length=60, default="Award")
    criteria_type = models.CharField(
        max_length=24,
        choices=AchievementCriteriaType.choices,
    )
    criteria_threshold = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    points = models.PositiveIntegerField(default=10)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "achievements_achievement"
        ordering = ["points", "name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class UserAchievement(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="user_achievements",
    )
    achievement = models.ForeignKey(
        Achievement,
        on_delete=models.CASCADE,
        related_name="earned_by",
    )
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "achievements_userachievement"
        ordering = ["-earned_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "achievement"],
                name="uniq_user_achievement",
            ),
        ]

    def __str__(self):
        return f"{self.user_id}:{self.achievement.code}"
