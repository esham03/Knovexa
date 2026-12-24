"""URL routes for /api/v1/dashboard/."""

from django.urls import path

from .views import (
    DashboardAchievementsView,
    DashboardActivityView,
    DashboardAnalyticsView,
    DashboardProgressView,
    DashboardSummaryView,
)

dashboard_urlpatterns = [
    path("summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("analytics/", DashboardAnalyticsView.as_view(), name="dashboard-analytics"),
    path("activity/", DashboardActivityView.as_view(), name="dashboard-activity"),
    path("progress/", DashboardProgressView.as_view(), name="dashboard-progress"),
    path("achievements/", DashboardAchievementsView.as_view(), name="dashboard-achievements"),
]
