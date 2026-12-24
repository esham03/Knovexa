"""Post-submission result & review serializers (STRICTLY restricted to finalized attempts)."""

from rest_framework import serializers

from apps.articles.serializers import ContentSourceSerializer
from apps.quizzes.serializers import OptionPreSubmitSerializer

from .models import AttemptAnswer, QuizAttempt


class AttemptSummarySerializer(serializers.ModelSerializer):
    quiz_slug = serializers.SerializerMethodField()

    class Meta:
        model = QuizAttempt
        fields = [
            "id",
            "quiz_slug",
            "title_snapshot",
            "attempt_mode",
            "status",
            "total_questions",
            "correct_count",
            "incorrect_count",
            "unanswered_count",
            "score",
            "max_score",
            "percentage",
            "time_limit_seconds",
            "started_at",
            "expires_at",
            "submitted_at",
            "time_taken_seconds",
        ]

    def get_quiz_slug(self, obj) -> str | None:
        return obj.quiz.slug if obj.quiz else None


class AttemptAnswerReviewSerializer(serializers.ModelSerializer):
    question_id = serializers.IntegerField(source="question.id", read_only=True)
    question_text = serializers.CharField(source="question.question_text", read_only=True)
    difficulty = serializers.CharField(source="question.difficulty", read_only=True)
    explanation = serializers.CharField(source="question.explanation", read_only=True)
    options = serializers.SerializerMethodField()
    correct_option_id = serializers.SerializerMethodField()
    source = serializers.SerializerMethodField()

    class Meta:
        model = AttemptAnswer
        fields = [
            "question_order",
            "question_id",
            "question_text",
            "difficulty",
            "options",
            "selected_option_id",
            "correct_option_id",
            "is_correct",
            "marks_awarded",
            "max_marks",
            "explanation",
            "source",
        ]

    def get_options(self, obj) -> list[dict]:
        return OptionPreSubmitSerializer(obj.question.options.all(), many=True).data

    def get_correct_option_id(self, obj) -> int | None:
        for opt in obj.question.options.all():
            if opt.is_correct:
                return opt.id
        return None

    def get_source(self, obj) -> dict | None:
        if obj.question.source:
            return ContentSourceSerializer(obj.question.source).data
        return None


class AttemptResultSerializer(AttemptSummarySerializer):
    items = AttemptAnswerReviewSerializer(source="answers", many=True, read_only=True)

    class Meta(AttemptSummarySerializer.Meta):
        fields = AttemptSummarySerializer.Meta.fields + ["items"]


class SaveAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField(min_value=1)
    selected_option_id = serializers.IntegerField(min_value=1, allow_null=True)


class SubmitAttemptSerializer(serializers.Serializer):
    answers = SaveAnswerSerializer(many=True, required=False, default=list)
