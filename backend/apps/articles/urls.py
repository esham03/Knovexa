"""URL routes for /api/v1/articles/ and /api/v1/facts/."""

from django.urls import path

from .views import (
    ArticleDetailView,
    ArticleListView,
    ArticleMarkReadView,
    ArticleRelatedView,
    DailyFactView,
    FactListView,
    RandomFactView,
)

articles_urlpatterns = [
    path("", ArticleListView.as_view(), name="article-list"),
    path("<slug:slug>/", ArticleDetailView.as_view(), name="article-detail"),
    path("<slug:slug>/related/", ArticleRelatedView.as_view(), name="article-related"),
    path("<slug:slug>/mark-read/", ArticleMarkReadView.as_view(), name="article-mark-read"),
]

facts_urlpatterns = [
    path("", FactListView.as_view(), name="fact-list"),
    path("daily/", DailyFactView.as_view(), name="fact-daily"),
    path("random/", RandomFactView.as_view(), name="fact-random"),
]
