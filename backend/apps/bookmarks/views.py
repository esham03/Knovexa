"""Bookmarks API (typed nullable FKs, owner isolation, toggle endpoint)."""

from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, serializers, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.articles.models import Article, ContentStatus, Fact
from apps.current_affairs.models import CurrentAffair
from apps.questions.models import Question

from .models import Bookmark, BookmarkTargetType


def _target_lookup(target_type, target_id):
    if target_type == BookmarkTargetType.ARTICLE:
        obj = get_object_or_404(Article, pk=target_id, status=ContentStatus.PUBLISHED)
        return {"article": obj}, "article_id"
    if target_type == BookmarkTargetType.FACT:
        obj = get_object_or_404(Fact, pk=target_id, status=ContentStatus.PUBLISHED)
        return {"fact": obj}, "fact_id"
    if target_type == BookmarkTargetType.CURRENT_AFFAIR:
        obj = get_object_or_404(CurrentAffair, pk=target_id, status=ContentStatus.PUBLISHED)
        return {"current_affair": obj}, "current_affair_id"
    if target_type == BookmarkTargetType.QUESTION:
        obj = get_object_or_404(Question, pk=target_id, status=ContentStatus.PUBLISHED)
        return {"question": obj}, "question_id"
    raise serializers.ValidationError({"target_type": "Invalid bookmark target_type."})


class BookmarkSerializer(serializers.ModelSerializer):
    target_id = serializers.SerializerMethodField()
    preview = serializers.SerializerMethodField()

    class Meta:
        model = Bookmark
        fields = ["id", "target_type", "target_id", "note", "preview", "created_at"]

    def get_target_id(self, obj) -> int | None:
        return obj.article_id or obj.question_id or obj.fact_id or obj.current_affair_id

    def get_preview(self, obj) -> dict:
        if obj.article:
            return {
                "title": obj.article.title,
                "slug": obj.article.slug,
                "subtitle": obj.article.category.name if obj.article.category else "",
                "url": f"/articles/{obj.article.slug}",
            }
        if obj.fact:
            return {
                "title": obj.fact.title or obj.fact.content[:90],
                "subtitle": obj.fact.fact_type,
                "url": "/facts",
            }
        if obj.current_affair:
            return {
                "title": obj.current_affair.headline,
                "slug": obj.current_affair.slug,
                "subtitle": f"{obj.current_affair.published_date}",
                "url": "/current-affairs",
            }
        if obj.question:
            # Never expose answer key or explanation in bookmark previews!
            return {
                "title": obj.question.question_text[:140],
                "subtitle": obj.question.difficulty,
                "url": "/quizzes",
            }
        return {}


class BookmarkMutationSerializer(serializers.Serializer):
    target_type = serializers.ChoiceField(choices=BookmarkTargetType.choices)
    target_id = serializers.IntegerField(min_value=1)
    note = serializers.CharField(max_length=300, required=False, allow_blank=True, default="")


class BookmarkListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = BookmarkSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Bookmark.objects.none()
        qs = Bookmark.objects.filter(user=self.request.user).select_related(
            "article", "article__category", "question", "fact", "current_affair"
        )
        b_type = self.request.query_params.get("type")
        if b_type and b_type.upper() != "ALL":
            qs = qs.filter(target_type=b_type.upper())
        return qs.order_by("-created_at")

    def create(self, request, *args, **kwargs):
        mutation = BookmarkMutationSerializer(data=request.data)
        mutation.is_valid(raise_exception=True)
        target_kwargs, _ = _target_lookup(
            mutation.validated_data["target_type"],
            mutation.validated_data["target_id"],
        )
        bookmark, created = Bookmark.objects.get_or_create(
            user=request.user,
            target_type=mutation.validated_data["target_type"],
            defaults={"note": mutation.validated_data.get("note", ""), **target_kwargs},
            **target_kwargs,
        )
        return Response(
            BookmarkSerializer(bookmark).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class BookmarkToggleView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=BookmarkMutationSerializer, responses={200: dict, 201: dict})
    def post(self, request):
        mutation = BookmarkMutationSerializer(data=request.data)
        mutation.is_valid(raise_exception=True)
        target_type = mutation.validated_data["target_type"]
        target_id = mutation.validated_data["target_id"]
        target_kwargs, _ = _target_lookup(target_type, target_id)

        existing = Bookmark.objects.filter(
            user=request.user, target_type=target_type, **target_kwargs
        ).first()
        if existing:
            existing.delete()
            return Response({"is_bookmarked": False, "bookmark_id": None})

        created = Bookmark.objects.create(
            user=request.user,
            target_type=target_type,
            note=mutation.validated_data.get("note", ""),
            **target_kwargs,
        )
        return Response({"is_bookmarked": True, "bookmark_id": created.id})


class BookmarkDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={204: None})
    def delete(self, request, pk):
        bookmark = get_object_or_404(Bookmark, pk=pk, user=request.user)
        bookmark.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
