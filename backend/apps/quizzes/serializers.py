"""Quiz serializers — STRICT PRE-SUBMISSION ISOLATION (no is_correct / explanation)."""

from rest_framework import serializers

from apps.articles.serializers import ArticleCategoryRefSerializer

from .models import Quiz


class OptionPreSubmitSerializer(serializers.Serializer):
    """EXPLICIT allowlist: NEVER includes is_correct."""

    id = serializers.IntegerField()
    option_label = serializers.CharField()
    option_text = serializers.CharField()


class QuestionPreSubmitSerializer(serializers.Serializer):
    """EXPLICIT allowlist: NEVER includes explanation or correct_option_id."""

    id = serializers.IntegerField()
    question_order = serializers.IntegerField(required=False)
    category = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    difficulty = serializers.CharField()
    question_text = serializers.CharField()
    options = OptionPreSubmitSerializer(many=True)


class QuizListSerializer(serializers.ModelSerializer):
    category = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    topic = ArticleCategoryRefSerializer(read_only=True, allow_null=True)
    question_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Quiz
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "quiz_type",
            "difficulty",
            "is_timed",
            "time_limit_seconds",
            "daily_date",
            "passing_percentage",
            "is_featured",
            "category",
            "topic",
            "question_count",
            "published_at",
        ]


class QuizDetailSerializer(QuizListSerializer):
    user_attempt_count = serializers.IntegerField(read_only=True, default=0)

    class Meta(QuizListSerializer.Meta):
        fields = QuizListSerializer.Meta.fields + ["user_attempt_count"]


class RandomQuizStartSerializer(serializers.Serializer):
    category_slug = serializers.SlugField(required=False, allow_blank=True, default="")
    topic_slug = serializers.SlugField(required=False, allow_blank=True, default="")
    difficulty = serializers.ChoiceField(
        choices=["", "EASY", "MEDIUM", "HARD"],
        required=False,
        default="",
    )
    question_count = serializers.ChoiceField(choices=[5, 10, 15, 20], default=5)
    is_timed = serializers.BooleanField(required=False, default=False)


class DailyQuestionCheckSerializer(serializers.Serializer):
    question_id = serializers.IntegerField(min_value=1)
    selected_option_id = serializers.IntegerField(min_value=1)
