"""Idempotent achievement evaluation engine."""

from django.db.models import Avg, Count, Sum

from apps.analytics.models import DailyActivity
from apps.results.models import AttemptStatus, QuizAttempt

from .models import Achievement, AchievementCriteriaType, UserAchievement


def get_user_metric_map(user):
    profile = getattr(user, "profile", None)
    completed = QuizAttempt.objects.filter(
        user=user,
        status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED],
    )
    agg = completed.aggregate(
        quizzes=Count("id"),
        correct=Sum("correct_count"),
        avg_pct=Avg("percentage"),
    )
    articles_read = (
        DailyActivity.objects.filter(user=user).aggregate(total=Sum("articles_read"))["total"] or 0
    )
    categories_explored = (
        completed.filter(quiz__category__isnull=False)
        .values("quiz__category_id")
        .distinct()
        .count()
    )
    return {
        AchievementCriteriaType.QUIZZES_COMPLETED: agg["quizzes"] or 0,
        AchievementCriteriaType.QUESTIONS_CORRECT: agg["correct"] or 0,
        AchievementCriteriaType.STREAK_DAYS: profile.longest_streak if profile else 0,
        AchievementCriteriaType.HIGH_ACCURACY: int(round(agg["avg_pct"] or 0))
        if (agg["quizzes"] or 0) >= 1
        else 0,
        AchievementCriteriaType.ARTICLES_READ: articles_read,
        AchievementCriteriaType.CATEGORIES_EXPLORED: categories_explored,
    }


def evaluate_and_award_achievements(user):
    """Evaluates active achievements and returns newly unlocked Achievement rows."""
    metrics = get_user_metric_map(user)
    existing_ids = set(
        UserAchievement.objects.filter(user=user).values_list("achievement_id", flat=True)
    )
    newly_awarded = []
    for achievement in Achievement.objects.filter(is_active=True):
        if achievement.id in existing_ids:
            continue
        current_value = metrics.get(achievement.criteria_type, 0)
        if current_value >= achievement.criteria_threshold:
            _, created = UserAchievement.objects.get_or_create(
                user=user,
                achievement=achievement,
            )
            if created:
                newly_awarded.append(achievement)
    return newly_awarded
