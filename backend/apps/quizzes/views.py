"""Quiz catalog, Daily Quiz, Daily GK Question, Random Builder & Start endpoints."""

from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.analytics.services import today_in_daily_tz
from apps.articles.models import ContentStatus
from apps.articles.serializers import ContentSourceSerializer
from apps.questions.models import Question, QuestionOption
from apps.results.models import QuizAttempt
from apps.results.services import (
    serialize_pre_submit_attempt,
    start_quiz_attempt,
    start_random_attempt,
)

from .models import Quiz, QuizType
from .serializers import (
    DailyQuestionCheckSerializer,
    QuestionPreSubmitSerializer,
    QuizDetailSerializer,
    QuizListSerializer,
    RandomQuizStartSerializer,
)


def _published_quizzes_qs():
    return (
        Quiz.objects.filter(status=ContentStatus.PUBLISHED)
        .select_related("category", "topic")
        .annotate(
            question_count=Count(
                "quiz_questions",
                filter=Q(
                    quiz_questions__question__status=ContentStatus.PUBLISHED,
                    quiz_questions__question__is_active=True,
                ),
                distinct=True,
            )
        )
    )


class QuizListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = QuizListSerializer

    def get_queryset(self):
        qs = _published_quizzes_qs()
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category)
        topic = self.request.query_params.get("topic")
        if topic:
            qs = qs.filter(topic__slug=topic)
        difficulty = self.request.query_params.get("difficulty")
        if difficulty:
            qs = qs.filter(difficulty=difficulty.upper())
        quiz_type = self.request.query_params.get("quiz_type")
        if quiz_type:
            qs = qs.filter(quiz_type=quiz_type.upper())
        featured = self.request.query_params.get("featured")
        if featured and featured.lower() == "true":
            qs = qs.filter(is_featured=True)
        return qs.order_by("-is_featured", "-published_at", "-created_at")


class QuizDetailView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request, slug):
        quiz = get_object_or_404(_published_quizzes_qs(), slug=slug)
        quiz.user_attempt_count = (
            QuizAttempt.objects.filter(user=request.user, quiz=quiz).count()
            if request.user.is_authenticated
            else 0
        )
        return Response(QuizDetailSerializer(quiz).data)


class DailyQuizView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        today = today_in_daily_tz()
        quiz = _published_quizzes_qs().filter(quiz_type=QuizType.DAILY, daily_date=today).first()
        if not quiz:
            quiz = (
                _published_quizzes_qs()
                .filter(quiz_type=QuizType.DAILY)
                .order_by("-daily_date", "-published_at")
                .first()
            )
        if not quiz:
            return Response(
                {
                    "error": {
                        "code": "NOT_FOUND",
                        "message": "No daily quiz published yet.",
                        "details": None,
                    }
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(QuizListSerializer(quiz).data)


class DailyQuestionView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        today = today_in_daily_tz()
        question = (
            Question.objects.filter(
                status=ContentStatus.PUBLISHED,
                is_active=True,
                daily_featured_date=today,
            )
            .select_related("category")
            .prefetch_related("options")
            .first()
        )
        if not question:
            question = (
                Question.objects.filter(
                    status=ContentStatus.PUBLISHED,
                    is_active=True,
                    daily_featured_date__isnull=False,
                )
                .select_related("category")
                .prefetch_related("options")
                .order_by("-daily_featured_date")
                .first()
            )
        if not question:
            return Response(
                {
                    "error": {
                        "code": "NOT_FOUND",
                        "message": "No daily GK question published yet.",
                        "details": None,
                    }
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        # Strict pre-submit serializer: NO is_correct or explanation!
        payload = {
            "id": question.id,
            "category": (
                {
                    "id": question.category.id,
                    "name": question.category.name,
                    "slug": question.category.slug,
                }
                if question.category
                else None
            ),
            "difficulty": question.difficulty,
            "question_text": question.question_text,
            "options": [
                {
                    "id": opt.id,
                    "option_label": opt.option_label,
                    "option_text": opt.option_text,
                }
                for opt in question.options.all()
            ],
        }
        data = QuestionPreSubmitSerializer(payload).data
        data["date"] = (
            question.daily_featured_date.isoformat()
            if question.daily_featured_date
            else today.isoformat()
        )
        return Response(data)


class DailyQuestionCheckView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "daily_check"

    @extend_schema(request=dict, responses={200: dict})
    def post(self, request):
        serializer = DailyQuestionCheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        question = get_object_or_404(
            Question.objects.select_related("source").prefetch_related("options"),
            pk=serializer.validated_data["question_id"],
            status=ContentStatus.PUBLISHED,
            is_active=True,
        )
        selected = get_object_or_404(
            QuestionOption,
            pk=serializer.validated_data["selected_option_id"],
            question=question,
        )
        correct_opt = question.options.filter(is_correct=True).first()
        return Response(
            {
                "is_correct": selected.is_correct,
                "correct_option_id": correct_opt.id if correct_opt else None,
                "explanation": question.explanation,
                "source": (
                    ContentSourceSerializer(question.source).data
                    if question.source
                    else None
                ),
            }
        )


class QuizStartView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=None, responses={201: dict})
    def post(self, request, slug):
        quiz = get_object_or_404(_published_quizzes_qs(), slug=slug)
        attempt = start_quiz_attempt(request.user, quiz)
        return Response(serialize_pre_submit_attempt(attempt), status=status.HTTP_201_CREATED)


class RandomQuizStartView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=dict, responses={201: dict})
    def post(self, request):
        serializer = RandomQuizStartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        attempt = start_random_attempt(
            user=request.user,
            category_slug=serializer.validated_data.get("category_slug", ""),
            topic_slug=serializer.validated_data.get("topic_slug", ""),
            difficulty=serializer.validated_data.get("difficulty", ""),
            count=serializer.validated_data["question_count"],
            is_timed=serializer.validated_data.get("is_timed", False),
        )
        return Response(serialize_pre_submit_attempt(attempt), status=status.HTTP_201_CREATED)
