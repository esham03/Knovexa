"""URL routes for /api/v1/current-affairs/."""

from django.urls import path

from .views import (
    CurrentAffairDetailView,
    CurrentAffairListView,
    CurrentAffairMonthlySummaryView,
    CurrentAffairMonthsView,
)

current_affairs_urlpatterns = [
    path("", CurrentAffairListView.as_view(), name="current-affair-list"),
    path("months/", CurrentAffairMonthsView.as_view(), name="current-affair-months"),
    path(
        "monthly/<str:year_month>/",
        CurrentAffairMonthlySummaryView.as_view(),
        name="current-affair-monthly",
    ),
    path("<slug:slug>/", CurrentAffairDetailView.as_view(), name="current-affair-detail"),
]
