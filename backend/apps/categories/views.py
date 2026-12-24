"""Public read API views for GK Categories and Topics."""

from django.db.models import Count, Prefetch, Q
from rest_framework import generics
from rest_framework.permissions import AllowAny

from apps.articles.models import ContentStatus

from .models import Category, SubCategory, Topic
from .serializers import (
    CategoryDetailSerializer,
    CategoryListSerializer,
    TopicSummarySerializer,
)


def _annotated_categories_qs():
    return Category.objects.filter(is_active=True).annotate(
        subcategory_count=Count(
            "subcategories",
            filter=Q(subcategories__is_active=True),
            distinct=True,
        ),
        article_count=Count(
            "articles",
            filter=Q(articles__status=ContentStatus.PUBLISHED),
            distinct=True,
        ),
        quiz_count=Count(
            "quizzes",
            filter=Q(quizzes__status=ContentStatus.PUBLISHED),
            distinct=True,
        ),
        fact_count=Count(
            "facts",
            filter=Q(facts__status=ContentStatus.PUBLISHED),
            distinct=True,
        ),
    )


class CategoryListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CategoryListSerializer

    def get_queryset(self):
        qs = _annotated_categories_qs()
        featured = self.request.query_params.get("featured")
        if featured and featured.lower() == "true":
            qs = qs.filter(is_featured=True)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(description__icontains=search))
        return qs.order_by("display_order", "name")


class CategoryDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = CategoryDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        topic_qs = Topic.objects.filter(is_active=True).select_related(
            "subcategory", "subcategory__category"
        ).annotate(
            article_count=Count(
                "articles",
                filter=Q(articles__status=ContentStatus.PUBLISHED),
                distinct=True,
            ),
            quiz_count=Count(
                "quizzes",
                filter=Q(quizzes__status=ContentStatus.PUBLISHED),
                distinct=True,
            ),
            fact_count=Count(
                "facts",
                filter=Q(facts__status=ContentStatus.PUBLISHED),
                distinct=True,
            ),
        )
        return _annotated_categories_qs().prefetch_related(
            Prefetch(
                "subcategories",
                queryset=SubCategory.objects.filter(is_active=True).prefetch_related(
                    Prefetch("topics", queryset=topic_qs)
                ),
            )
        )


def _annotated_topics_qs():
    return (
        Topic.objects.filter(
            is_active=True,
            subcategory__is_active=True,
            subcategory__category__is_active=True,
        )
        .select_related("subcategory", "subcategory__category")
        .annotate(
            article_count=Count(
                "articles",
                filter=Q(articles__status=ContentStatus.PUBLISHED),
                distinct=True,
            ),
            quiz_count=Count(
                "quizzes",
                filter=Q(quizzes__status=ContentStatus.PUBLISHED),
                distinct=True,
            ),
            fact_count=Count(
                "facts",
                filter=Q(facts__status=ContentStatus.PUBLISHED),
                distinct=True,
            ),
        )
    )


class TopicListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = TopicSummarySerializer

    def get_queryset(self):
        qs = _annotated_topics_qs()
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(subcategory__category__slug=category)
        subcategory = self.request.query_params.get("subcategory")
        if subcategory:
            qs = qs.filter(subcategory__slug=subcategory)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(description__icontains=search))
        return qs.order_by("display_order", "name")


class TopicDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = TopicSummarySerializer
    lookup_field = "slug"

    def get_queryset(self):
        return _annotated_topics_qs()
