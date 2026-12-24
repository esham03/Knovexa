"""URL routes for /api/v1/bookmarks/."""

from django.urls import path

from .views import BookmarkDeleteView, BookmarkListCreateView, BookmarkToggleView

bookmarks_urlpatterns = [
    path("", BookmarkListCreateView.as_view(), name="bookmark-list-create"),
    path("toggle/", BookmarkToggleView.as_view(), name="bookmark-toggle"),
    path("<int:pk>/", BookmarkDeleteView.as_view(), name="bookmark-delete"),
]
