"""DailyActivity model for learning logs, streaks, and student charts."""

from django.conf import settings
from django.db import models


class DailyActivity(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="daily_activities",
    )
    activity_date = models.DateField(db_index=True)
    quizzes_completed = models.PositiveIntegerField(default=0)
    questions_answered = models.PositiveIntegerField(default=0)
    correct_answers = models.PositiveIntegerField(default=0)
    articles_read = models.PositiveIntegerField(default=0)
    facts_viewed = models.PositiveIntegerField(default=0)
    goal_met = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "analytics_dailyactivity"
        ordering = ["-activity_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "activity_date"],
                name="uniq_daily_activity_user_date",
            ),
        ]

    def __str__(self):
        return f"Activity<{self.user_id}:{self.activity_date}>"
