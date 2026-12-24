"""
Global cross-content search & debounced suggestions API (/api/v1/search/).
Uses PostgreSQL Full-Text Search (SearchVector/SearchRank) + pg_trgm when running on PostgreSQL,
and falls back cleanly to portable ORM icontains matching on SQLite local setup.
Strictly filters to PUBLISHED / active public records only.
"""

from django.db import connection
from django.db.models import Q
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.articles.models import Article, ContentStatus, Fact
from apps.categories.models import Category, Topic
from apps.current_affairs.models import CurrentAffair
from apps.quizzes.models import Quiz


def _is_postgres():
    return connection.vendor == "postgresql"


def _search_articles(q, category_slug=""):
    qs = Article.objects.filter(
        status=ContentStatus.PUBLISHED, category__is_active=True
    ).select_related("category")
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    if _is_postgres():
        from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector

        vector = SearchVector("title", weight="A") + SearchVector(
            "summary", weight="B"
        ) + SearchVector("content_markdown", weight="C")
        query = SearchQuery(q)
        return (
            qs.annotate(rank=SearchRank(vector, query))
            .filter(Q(rank__gte=0.05) | Q(title__icontains=q) | Q(summary__icontains=q))
            .order_by("-rank", "-published_at")
        )
    return qs.filter(
        Q(title__icontains=q) | Q(summary__icontains=q) | Q(content_markdown__icontains=q)
    ).order_by("-published_at")


def _search_facts(q, category_slug=""):
    qs = Fact.objects.filter(status=ContentStatus.PUBLISHED).select_related("category")
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    return qs.filter(Q(title__icontains=q) | Q(content__icontains=q)).order_by("-featured_date")


def _search_current_affairs(q, category_slug=""):
    qs = CurrentAffair.objects.filter(status=ContentStatus.PUBLISHED).select_related("category")
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    if _is_postgres():
        from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector

        vector = SearchVector("headline", weight="A") + SearchVector("summary", weight="B")
        query = SearchQuery(q)
        return (
            qs.annotate(rank=SearchRank(vector, query))
            .filter(Q(rank__gte=0.05) | Q(headline__icontains=q) | Q(summary__icontains=q))
            .order_by("-rank", "-published_date")
        )
    return qs.filter(
        Q(headline__icontains=q) | Q(summary__icontains=q) | Q(content_markdown__icontains=q)
    ).order_by("-published_date")


def _search_quizzes(q, category_slug=""):
    qs = Quiz.objects.filter(status=ContentStatus.PUBLISHED).select_related("category")
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    return qs.filter(Q(title__icontains=q) | Q(description__icontains=q)).order_by("-is_featured")


def _search_categories(q):
    return Category.objects.filter(is_active=True).filter(
        Q(name__icontains=q) | Q(description__icontains=q)
    ).order_by("display_order")


def _search_topics(q, category_slug=""):
    qs = Topic.objects.filter(
        is_active=True, subcategory__is_active=True, subcategory__category__is_active=True
    ).select_related("subcategory__category")
    if category_slug:
        qs = qs.filter(subcategory__category__slug=category_slug)
    return qs.filter(Q(name__icontains=q) | Q(description__icontains=q)).order_by("display_order")


class GlobalSearchView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        r_type = (request.query_params.get("type") or "all").lower()
        category = (request.query_params.get("category") or "").strip()
        try:
            page = max(1, int(request.query_params.get("page", 1)))
        except ValueError:
            page = 1
        try:
            page_size = min(30, max(1, int(request.query_params.get("page_size", 8))))
        except ValueError:
            page_size = 8

        if len(q) < 1:
            return Response(
                {
                    "query": "",
                    "engine": "postgres_fts" if _is_postgres() else "sqlite_fallback",
                    "counts": {
                        "articles": 0,
                        "facts": 0,
                        "current_affairs": 0,
                        "quizzes": 0,
                        "categories": 0,
                        "topics": 0,
                    },
                    "results": {
                        "articles": [],
                        "facts": [],
                        "current_affairs": [],
                        "quizzes": [],
                        "categories": [],
                        "topics": [],
                    },
                }
            )

        offset = (page - 1) * page_size
        end = offset + page_size

        articles_qs = _search_articles(q, category)
        facts_qs = _search_facts(q, category)
        ca_qs = _search_current_affairs(q, category)
        quizzes_qs = _search_quizzes(q, category)
        cats_qs = _search_categories(q)
        topics_qs = _search_topics(q, category)

        counts = {
            "articles": articles_qs.count(),
            "facts": facts_qs.count(),
            "current_affairs": ca_qs.count(),
            "quizzes": quizzes_qs.count(),
            "categories": cats_qs.count(),
            "topics": topics_qs.count(),
        }

        results = {
            "articles": [],
            "facts": [],
            "current_affairs": [],
            "quizzes": [],
            "categories": [],
            "topics": [],
        }

        if r_type in ("all", "articles"):
            results["articles"] = [
                {
                    "id": a.id,
                    "title": a.title,
                    "slug": a.slug,
                    "summary": a.summary,
                    "category": a.category.name if a.category else None,
                    "reading_time_minutes": a.reading_time_minutes,
                    "published_at": a.published_at,
                }
                for a in articles_qs[offset:end]
            ]
        if r_type in ("all", "facts"):
            results["facts"] = [
                {
                    "id": f.id,
                    "title": f.title or "Interesting Fact",
                    "content": f.content,
                    "fact_type": f.fact_type,
                    "category": f.category.name if f.category else None,
                }
                for f in facts_qs[offset:end]
            ]
        if r_type in ("all", "current_affairs"):
            results["current_affairs"] = [
                {
                    "id": c.id,
                    "headline": c.headline,
                    "slug": c.slug,
                    "summary": c.summary,
                    "section": c.section,
                    "published_date": c.published_date,
                }
                for c in ca_qs[offset:end]
            ]
        if r_type in ("all", "quizzes"):
            results["quizzes"] = [
                {
                    "id": z.id,
                    "title": z.title,
                    "slug": z.slug,
                    "description": z.description,
                    "difficulty": z.difficulty,
                }
                for z in quizzes_qs[offset:end]
            ]
        if r_type in ("all", "categories"):
            results["categories"] = [
                {
                    "id": c.id,
                    "name": c.name,
                    "slug": c.slug,
                    "description": c.description,
                }
                for c in cats_qs[offset:end]
            ]
        if r_type in ("all", "topics"):
            results["topics"] = [
                {
                    "id": t.id,
                    "name": t.name,
                    "slug": t.slug,
                    "category": t.subcategory.category.name,
                }
                for t in topics_qs[offset:end]
            ]

        return Response(
            {
                "query": q,
                "page": page,
                "page_size": page_size,
                "engine": "postgres_fts" if _is_postgres() else "sqlite_fallback",
                "counts": counts,
                "results": results,
            }
        )


class SearchSuggestionsView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        try:
            limit = min(10, max(1, int(request.query_params.get("limit", 8))))
        except ValueError:
            limit = 8

        if len(q) < 2:
            return Response({"suggestions": []})

        suggestions = []
        for c in _search_categories(q)[:2]:
            suggestions.append(
                {
                    "type": "Category",
                    "title": c.name,
                    "slug": c.slug,
                    "url": f"/categories/{c.slug}",
                    "subtitle": "GK Category",
                }
            )
        for a in _search_articles(q)[:3]:
            suggestions.append(
                {
                    "type": "Article",
                    "title": a.title,
                    "slug": a.slug,
                    "url": f"/articles/{a.slug}",
                    "subtitle": a.category.name if a.category else "Article",
                }
            )
        for z in _search_quizzes(q)[:2]:
            suggestions.append(
                {
                    "type": "Quiz",
                    "title": z.title,
                    "slug": z.slug,
                    "url": f"/quizzes/{z.slug}",
                    "subtitle": f"{z.difficulty} Quiz",
                }
            )
        for ca in _search_current_affairs(q)[:2]:
            suggestions.append(
                {
                    "type": "Current Affairs",
                    "title": ca.headline,
                    "slug": ca.slug,
                    "url": f"/current-affairs/{ca.slug}",
                    "subtitle": str(ca.published_date),
                }
            )

        return Response({"suggestions": suggestions[:limit]})
