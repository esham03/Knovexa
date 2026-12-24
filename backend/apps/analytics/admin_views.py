"""Admin analytics overview API view (real DB metrics only, IsEditorOrAdmin)."""

from django.contrib.auth import get_user_model
from django.db.models import Count
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.articles.models import Article, ContentSource, ContentStatus, Fact
from apps.categories.models import Category, Topic
from apps.current_affairs.models import CurrentAffair
from apps.questions.models import Question
from apps.quizzes.models import Quiz
from apps.results.models import AttemptStatus, QuizAttempt
from config.permissions import IsEditorOrAdmin

User = get_user_model()


class AdminAnalyticsOverviewView(APIView):
    permission_classes = [IsEditorOrAdmin]

    @extend_schema(responses={200: dict})
    def get(self, request):
        today = timezone.now().date()
        is_admin = getattr(request.user, "role", None) == "ADMIN" or request.user.is_superuser

        dup_question_groups = (
            Question.objects.values("normalized_hash")
            .annotate(cnt=Count("id"))
            .filter(cnt__gt=1)
            .count()
        )

        stale_articles = Article.objects.filter(
            next_review_date__isnull=False, next_review_date__lte=today
        ).count()
        stale_facts = Fact.objects.filter(
            next_review_date__isnull=False, next_review_date__lte=today
        ).count()
        stale_questions = Question.objects.filter(
            next_review_date__isnull=False, next_review_date__lte=today
        ).count()

        payload = {
            "role": getattr(request.user, "role", "EDITOR"),
            "cms_mode": "django_admin",
            "django_admin_path": "/admin/",
            "content": {
                "categories_active": Category.objects.filter(is_active=True).count(),
                "topics_active": Topic.objects.filter(is_active=True).count(),
                "sources_total": ContentSource.objects.count(),
                "articles": {
                    "published": Article.objects.filter(status=ContentStatus.PUBLISHED).count(),
                    "in_review": Article.objects.filter(status=ContentStatus.IN_REVIEW).count(),
                    "draft": Article.objects.filter(status=ContentStatus.DRAFT).count(),
                    "stale": stale_articles,
                },
                "facts": {
                    "published": Fact.objects.filter(status=ContentStatus.PUBLISHED).count(),
                    "in_review": Fact.objects.filter(status=ContentStatus.IN_REVIEW).count(),
                    "draft": Fact.objects.filter(status=ContentStatus.DRAFT).count(),
                    "stale": stale_facts,
                },
                "questions": {
                    "published": Question.objects.filter(status=ContentStatus.PUBLISHED).count(),
                    "in_review": Question.objects.filter(status=ContentStatus.IN_REVIEW).count(),
                    "draft": Question.objects.filter(status=ContentStatus.DRAFT).count(),
                    "stale": stale_questions,
                    "duplicate_hash_groups": dup_question_groups,
                },
                "quizzes": {
                    "published": Quiz.objects.filter(status=ContentStatus.PUBLISHED).count(),
                    "draft": Quiz.objects.filter(status=ContentStatus.DRAFT).count(),
                },
                "current_affairs": {
                    "published": CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED).count(),
                    "in_review": CurrentAffair.objects.filter(status=ContentStatus.IN_REVIEW).count(),
                    "draft": CurrentAffair.objects.filter(status=ContentStatus.DRAFT).count(),
                },
            },
        }

        if is_admin:
            payload["platform"] = {
                "total_users": User.objects.count(),
                "active_users": User.objects.filter(is_active=True).count(),
                "students": User.objects.filter(role="STUDENT", is_active=True).count(),
                "editors": User.objects.filter(role="EDITOR", is_active=True).count(),
                "completed_quiz_attempts": QuizAttempt.objects.filter(
                    status__in=[AttemptStatus.SUBMITTED, AttemptStatus.EXPIRED]
                ).count(),
            }

        return Response(payload)
