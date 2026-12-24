"""Quiz attempt lifecycle, history, incremental save, submit & review endpoints."""

from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AttemptStatus, QuizAttempt
from .serializers import (
    AttemptResultSerializer,
    AttemptSummarySerializer,
    SaveAnswerSerializer,
    SubmitAttemptSerializer,
)
from .services import (
    AttemptAlreadyFinalizedError,
    save_attempt_answer,
    serialize_pre_submit_attempt,
    submit_and_grade_attempt,
)


def _get_attempt_for_user(request, attempt_id):
    qs = QuizAttempt.objects.select_related("quiz").prefetch_related(
        "answers__question__options",
        "answers__question__source",
        "answers__question__category",
    )
    if getattr(request.user, "role", None) == "ADMIN" or request.user.is_superuser:
        return get_object_or_404(qs, pk=attempt_id)
    return get_object_or_404(qs, pk=attempt_id, user=request.user)


class AttemptListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = AttemptSummarySerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return QuizAttempt.objects.none()
        qs = QuizAttempt.objects.filter(user=self.request.user).select_related("quiz")
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param.upper())
        difficulty = self.request.query_params.get("difficulty")
        if difficulty:
            qs = qs.filter(quiz__difficulty=difficulty.upper())
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(quiz__category__slug=category)
        return qs.order_by("-started_at")


class AttemptDetailView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request, attempt_id):
        attempt = get_object_or_404(QuizAttempt, pk=attempt_id, user=request.user)
        if attempt.status != AttemptStatus.IN_PROGRESS:
            return Response(
                {
                    "error": {
                        "code": "CONFLICT",
                        "message": "Attempt is already submitted. Use the result endpoint.",
                        "details": None,
                    }
                },
                status=status.HTTP_409_CONFLICT,
            )
        return Response(serialize_pre_submit_attempt(attempt))


class AttemptSaveAnswerView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=SaveAnswerSerializer, responses={200: dict})
    def post(self, request, attempt_id):
        attempt = get_object_or_404(QuizAttempt, pk=attempt_id, user=request.user)
        serializer = SaveAnswerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            answer = save_attempt_answer(
                attempt,
                serializer.validated_data["question_id"],
                serializer.validated_data.get("selected_option_id"),
            )
        except AttemptAlreadyFinalizedError as exc:
            return Response(
                {"error": {"code": "CONFLICT", "message": str(exc), "details": None}},
                status=status.HTTP_409_CONFLICT,
            )
        # Strictly NO correctness info returned!
        return Response(
            {
                "question_id": answer.question_id,
                "selected_option_id": answer.selected_option_id,
                "saved_at": answer.answered_at.isoformat() if answer.answered_at else None,
            }
        )


class AttemptSubmitView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=SubmitAttemptSerializer, responses={200: AttemptResultSerializer})
    def post(self, request, attempt_id):
        serializer = SubmitAttemptSerializer(data=request.data or {})
        serializer.is_valid(raise_exception=True)
        try:
            attempt, newly_unlocked = submit_and_grade_attempt(
                attempt_id,
                request.user,
                final_answers=serializer.validated_data.get("answers"),
            )
        except AttemptAlreadyFinalizedError as exc:
            return Response(
                {"error": {"code": "CONFLICT", "message": str(exc), "details": None}},
                status=status.HTTP_409_CONFLICT,
            )
        if not attempt:
            return Response(
                {"error": {"code": "NOT_FOUND", "message": "Attempt not found.", "details": None}},
                status=status.HTTP_404_NOT_FOUND,
            )
        attempt = _get_attempt_for_user(request, attempt.id)
        data = AttemptResultSerializer(attempt).data
        data["newly_unlocked_achievements"] = [
            {
                "code": a.code,
                "name": a.name,
                "description": a.description,
                "icon_name": a.icon_name,
                "points": a.points,
            }
            for a in newly_unlocked
        ]
        return Response(data)


class AttemptResultView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: AttemptResultSerializer})
    def get(self, request, attempt_id):
        attempt = _get_attempt_for_user(request, attempt_id)
        if attempt.status == AttemptStatus.IN_PROGRESS:
            return Response(
                {
                    "error": {
                        "code": "CONFLICT",
                        "message": "Submit the quiz before viewing answers and explanations.",
                        "details": None,
                    }
                },
                status=status.HTTP_409_CONFLICT,
            )
        return Response(AttemptResultSerializer(attempt).data)
