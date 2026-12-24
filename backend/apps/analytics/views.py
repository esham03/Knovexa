"""Student Dashboard analytics, activity, progress & achievements API views."""

from datetime import timedelta

from django.db.models import Avg, Count, Q, Sum
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import StudentProfile, UserPreference
from apps.achievements.models import Achievement, UserAchievement
from apps.achievements.services import get_user_metric_map
from apps.articles.models import Article, ContentStatus
from apps.bookmarks.models import Bookmark
from apps.categories.models import Category
from apps.quizzes.models import Quiz
from apps.results.models import AttemptAnswer, AttemptStatus, QuizAttempt

from .models import DailyActivity
from .services import today_in_daily_tz


class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        user = request.user
        profile, _ = StudentProfile.objects.get_or_create(user=user)
        prefs, _ = UserPreference.objects.get_or_create(user=user)
        completed = QuizAttempt.objects.filter(
            user=user,
            status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED],
        )
        agg = completed.aggregate(
            total_quizzes=Count("id"),
            total_correct=Sum("correct_count"),
            total_incorrect=Sum("incorrect_count"),
            avg_accuracy=Avg("percentage"),
        )
        total_answered = (agg["total_correct"] or 0) + (agg["total_incorrect"] or 0)
        articles_read = (
            DailyActivity.objects.filter(user=user).aggregate(t=Sum("articles_read"))["t"] or 0
        )
        today_activity = DailyActivity.objects.filter(
            user=user, activity_date=today_in_daily_tz()
        ).first()

        return Response(
            {
                "total_quizzes_attempted": agg["total_quizzes"] or 0,
                "total_questions_answered": total_answered,
                "overall_accuracy": round(float(agg["avg_accuracy"] or 0), 1),
                "current_streak": profile.current_streak,
                "longest_streak": profile.longest_streak,
                "articles_read": articles_read,
                "bookmarks_count": Bookmark.objects.filter(user=user).count(),
                "achievements_earned": UserAchievement.objects.filter(user=user).count(),
                "daily_goal_status": {
                    "quiz_goal": prefs.daily_quiz_goal,
                    "quizzes_today": today_activity.quizzes_completed if today_activity else 0,
                    "article_goal": prefs.daily_article_goal,
                    "articles_today": today_activity.articles_read if today_activity else 0,
                    "goal_met": today_activity.goal_met if today_activity else False,
                },
            }
        )


class DashboardAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        range_param = request.query_params.get("range", "30d")
        days = {"7d": 7, "30d": 30, "90d": 90}.get(range_param, 30)
        cutoff = today_in_daily_tz() - timedelta(days=days)

        attempts = (
            QuizAttempt.objects.filter(
                user=request.user,
                status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED],
                submitted_at__date__gte=cutoff,
            )
            .order_by("submitted_at")
        )
        accuracy_trend = [
            {
                "id": str(a.id),
                "label": a.submitted_at.strftime("%d %b") if a.submitted_at else "",
                "title": a.title_snapshot,
                "percentage": float(a.percentage),
                "score": float(a.score),
            }
            for a in attempts
        ]

        cat_rows = (
            AttemptAnswer.objects.filter(
                attempt__user=request.user,
                attempt__status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED],
            )
            .values("question__category__name", "question__category__slug")
            .annotate(
                total=Count("id"),
                correct=Count("id", filter=Q(is_correct=True)),
            )
            .order_by("-total")
        )
        category_performance = [
            {
                "category": row["question__category__name"] or "General",
                "slug": row["question__category__slug"] or "",
                "total": row["total"],
                "correct": row["correct"],
                "accuracy": round((row["correct"] / row["total"]) * 100, 1)
                if row["total"] > 0
                else 0.0,
            }
            for row in cat_rows
        ]

        diff_rows = (
            AttemptAnswer.objects.filter(
                attempt__user=request.user,
                attempt__status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED],
            )
            .values("question__difficulty")
            .annotate(
                total=Count("id"),
                correct=Count("id", filter=Q(is_correct=True)),
            )
        )
        difficulty_breakdown = [
            {
                "difficulty": row["question__difficulty"],
                "total": row["total"],
                "correct": row["correct"],
                "accuracy": round((row["correct"] / row["total"]) * 100, 1)
                if row["total"] > 0
                else 0.0,
            }
            for row in diff_rows
        ]

        return Response(
            {
                "range": range_param,
                "accuracy_trend": accuracy_trend,
                "category_performance": category_performance,
                "difficulty_breakdown": difficulty_breakdown,
            }
        )


class DashboardActivityView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        try:
            days = min(90, max(7, int(request.query_params.get("days", 30))))
        except ValueError:
            days = 30
        cutoff = today_in_daily_tz() - timedelta(days=days - 1)
        rows = DailyActivity.objects.filter(
            user=request.user, activity_date__gte=cutoff
        ).order_by("activity_date")
        return Response(
            [
                {
                    "activity_date": row.activity_date.isoformat(),
                    "quizzes_completed": row.quizzes_completed,
                    "questions_answered": row.questions_answered,
                    "correct_answers": row.correct_answers,
                    "articles_read": row.articles_read,
                    "goal_met": row.goal_met,
                }
                for row in rows
            ]
        )


class DashboardProgressView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        categories = Category.objects.filter(is_active=True).order_by("display_order", "name")
        completed_by_cat = dict(
            QuizAttempt.objects.filter(
                user=request.user,
                status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED],
                quiz__category__isnull=False,
            )
            .values("quiz__category_id")
            .annotate(cnt=Count("quiz_id", distinct=True))
            .values_list("quiz__category_id", "cnt")
        )
        article_totals = dict(
            Article.objects.filter(status=ContentStatus.PUBLISHED)
            .values("category_id")
            .annotate(cnt=Count("id"))
            .values_list("category_id", "cnt")
        )
        quiz_totals = dict(
            Quiz.objects.filter(status=ContentStatus.PUBLISHED, category__isnull=False)
            .values("category_id")
            .annotate(cnt=Count("id"))
            .values_list("category_id", "cnt")
        )
        results = []
        for cat in categories:
            total_quizzes = quiz_totals.get(cat.id, 0)
            total_articles = article_totals.get(cat.id, 0)
            quizzes_done = completed_by_cat.get(cat.id, 0)
            pct = round((quizzes_done / total_quizzes) * 100) if total_quizzes > 0 else 0
            if total_quizzes == 0 and total_articles == 0:
                continue
            results.append(
                {
                    "category": {"id": cat.id, "name": cat.name, "slug": cat.slug},
                    "total_articles": total_articles,
                    "quizzes_completed": quizzes_done,
                    "total_quizzes": total_quizzes,
                    "progress_pct": min(100, pct),
                }
            )
        return Response(results)


class DashboardAchievementsView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        metrics = get_user_metric_map(request.user)
        earned_map = {
            ua.achievement_id: ua.earned_at
            for ua in UserAchievement.objects.filter(user=request.user)
        }
        earned = []
        locked = []
        for ach in Achievement.objects.filter(is_active=True):
            base = {
                "code": ach.code,
                "name": ach.name,
                "description": ach.description,
                "icon_name": ach.icon_name,
                "criteria_type": ach.criteria_type,
                "criteria_threshold": ach.criteria_threshold,
                "points": ach.points,
            }
            if ach.id in earned_map:
                earned.append({**base, "earned_at": earned_map[ach.id].isoformat()})
            else:
                locked.append(
                    {
                        **base,
                        "current_value": min(
                            ach.criteria_threshold,
                            metrics.get(ach.criteria_type, 0),
                        ),
                    }
                )
        return Response({"earned": earned, "locked": locked})
