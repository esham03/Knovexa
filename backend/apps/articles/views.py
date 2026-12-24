"""Public read API views for Educational Articles and Interesting Facts."""

import random
from zoneinfo import ZoneInfo

from django.conf import settings
from django.db.models import F, Q
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.analytics.services import record_article_read
from apps.bookmarks.models import Bookmark, BookmarkTargetType

from .models import Article, ContentStatus, Fact
from .serializers import ArticleDetailSerializer, ArticleListSerializer, FactSerializer


def _today_ist():
    return timezone.now().astimezone(ZoneInfo(settings.DAILY_BOUNDARY_TZ)).date()


def _published_articles_qs():
    return (
        Article.objects.filter(
            status=ContentStatus.PUBLISHED,
            category__is_active=True,
        )
        .select_related("category", "topic", "author")
        .prefetch_related("sources")
    )


def _related_articles_for(article, limit=4):
    base = _published_articles_qs().exclude(pk=article.pk)
    picked = []
    seen = set()

    if article.topic_id:
        for item in base.filter(topic_id=article.topic_id)[:limit]:
            picked.append(item)
            seen.add(item.pk)

    if len(picked) < limit:
        for item in base.filter(category_id=article.category_id).exclude(pk__in=seen)[: limit - len(picked)]:
            picked.append(item)
            seen.add(item.pk)

    return picked


class ArticleListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ArticleListSerializer

    def get_queryset(self):
        qs = _published_articles_qs()
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category)
        topic = self.request.query_params.get("topic")
        if topic:
            qs = qs.filter(topic__slug=topic)
        featured = self.request.query_params.get("featured")
        if featured and featured.lower() == "true":
            qs = qs.filter(is_featured=True)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(summary__icontains=search))
        ordering = self.request.query_params.get("ordering")
        allowed_orderings = {
            "-published_at",
            "published_at",
            "reading_time_minutes",
            "-reading_time_minutes",
            "-view_count",
        }
        return qs.order_by(ordering if ordering in allowed_orderings else "-published_at")

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        if self.request.user.is_authenticated:
            ctx["bookmarked_article_ids"] = set(
                Bookmark.objects.filter(
                    user=self.request.user,
                    target_type=BookmarkTargetType.ARTICLE,
                ).values_list("article_id", flat=True)
            )
        return ctx


class ArticleDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ArticleDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return _published_articles_qs()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Article.objects.filter(pk=instance.pk).update(view_count=F("view_count") + 1)
        instance.view_count += 1
        related = _related_articles_for(instance, limit=4)
        context = self.get_serializer_context()
        context["related_articles"] = related
        return Response(self.get_serializer(instance, context=context).data)


class ArticleRelatedView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: ArticleListSerializer(many=True)})
    def get(self, request, slug):
        article = generics.get_object_or_404(_published_articles_qs(), slug=slug)
        try:
            limit = min(8, max(1, int(request.query_params.get("limit", 4))))
        except ValueError:
            limit = 4
        related = _related_articles_for(article, limit=limit)
        return Response(
            ArticleListSerializer(related, many=True, context={"request": request}).data
        )


class ArticleMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=None, responses={200: dict})
    def post(self, request, slug):
        article = generics.get_object_or_404(_published_articles_qs(), slug=slug)
        activity = record_article_read(request.user, article)
        return Response(
            {
                "logged": True,
                "articles_read_today": activity.articles_read,
            },
            status=status.HTTP_200_OK,
        )


def _published_facts_qs():
    return Fact.objects.filter(status=ContentStatus.PUBLISHED).select_related(
        "category", "topic", "source"
    )


class FactListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = FactSerializer

    def get_queryset(self):
        qs = _published_facts_qs()
        fact_type = self.request.query_params.get("fact_type")
        if fact_type:
            qs = qs.filter(fact_type=fact_type.upper())
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category)
        topic = self.request.query_params.get("topic")
        if topic:
            qs = qs.filter(topic__slug=topic)
        return qs.order_by("-featured_date", "-created_at")

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        if self.request.user.is_authenticated:
            ctx["bookmarked_fact_ids"] = set(
                Bookmark.objects.filter(
                    user=self.request.user,
                    target_type=BookmarkTargetType.FACT,
                ).values_list("fact_id", flat=True)
            )
        return ctx


class DailyFactView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: FactSerializer})
    def get(self, request):
        today = _today_ist()
        fact = _published_facts_qs().filter(featured_date=today).first()
        if not fact:
            fact = _published_facts_qs().order_by("-featured_date", "-created_at").first()
        if not fact:
            return Response(
                {"error": {"code": "NOT_FOUND", "message": "No facts published yet.", "details": None}},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(FactSerializer(fact, context={"request": request}).data)


class RandomFactView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: FactSerializer})
    def get(self, request):
        qs = _published_facts_qs()
        fact_type = request.query_params.get("fact_type")
        if fact_type:
            qs = qs.filter(fact_type=fact_type.upper())
        category = request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category)
        exclude_id = request.query_params.get("exclude_id")
        if exclude_id and exclude_id.isdigit():
            filtered = qs.exclude(pk=int(exclude_id))
            if filtered.exists():
                qs = filtered
        ids = list(qs.values_list("id", flat=True))
        if not ids:
            return Response(
                {"error": {"code": "NOT_FOUND", "message": "No matching facts available.", "details": None}},
                status=status.HTTP_404_NOT_FOUND,
            )
        chosen = _published_facts_qs().get(pk=random.choice(ids))
        return Response(FactSerializer(chosen, context={"request": request}).data)
