"""DailyActivity, streak calculation (IST boundary per UD-011), and reading logs."""

from datetime import timedelta
from zoneinfo import ZoneInfo

from django.conf import settings
from django.utils import timezone

from apps.accounts.models import StudentProfile, UserPreference

from .models import DailyActivity


def today_in_daily_tz():
    return timezone.now().astimezone(ZoneInfo(settings.DAILY_BOUNDARY_TZ)).date()


def _update_streak(user, activity_date):
    profile, _ = StudentProfile.objects.get_or_create(user=user)
    if profile.last_active_date == activity_date:
        return profile
    if profile.last_active_date == activity_date - timedelta(days=1):
        profile.current_streak += 1
    else:
        profile.current_streak = 1
    if profile.current_streak > profile.longest_streak:
        profile.longest_streak = profile.current_streak
    profile.last_active_date = activity_date
    profile.save(update_fields=["current_streak", "longest_streak", "last_active_date", "updated_at"])
    return profile


def _evaluate_daily_goal(user, activity):
    prefs, _ = UserPreference.objects.get_or_create(user=user)
    met = (
        activity.quizzes_completed >= prefs.daily_quiz_goal
        or activity.articles_read >= prefs.daily_article_goal
    )
    if met != activity.goal_met:
        activity.goal_met = met
        activity.save(update_fields=["goal_met", "updated_at"])


def record_article_read(user, article):
    today = today_in_daily_tz()
    activity, _ = DailyActivity.objects.get_or_create(user=user, activity_date=today)
    activity.articles_read += 1
    activity.save(update_fields=["articles_read", "updated_at"])
    _evaluate_daily_goal(user, activity)
    _update_streak(user, today)
    from apps.achievements.services import evaluate_and_award_achievements

    evaluate_and_award_achievements(user)
    return activity


def record_quiz_submission(user, total_answered, correct_count):
    today = today_in_daily_tz()
    activity, _ = DailyActivity.objects.get_or_create(user=user, activity_date=today)
    activity.quizzes_completed += 1
    activity.questions_answered += total_answered
    activity.correct_answers += correct_count
    activity.save(
        update_fields=[
            "quizzes_completed",
            "questions_answered",
            "correct_answers",
            "updated_at",
        ]
    )
    _evaluate_daily_goal(user, activity)
    _update_streak(user, today)
    return activity
