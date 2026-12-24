"""URL routes for /api/v1/categories/ and /api/v1/topics/."""

from django.urls import path

from .views import (
    CategoryDetailView,
    CategoryListView,
    TopicDetailView,
    TopicListView,
)

categories_urlpatterns = [
    path("", CategoryListView.as_view(), name="category-list"),
    path("<slug:slug>/", CategoryDetailView.as_view(), name="category-detail"),
]

topics_urlpatterns = [
    path("", TopicListView.as_view(), name="topic-list"),
    path("<slug:slug>/", TopicDetailView.as_view(), name="topic-detail"),
]
