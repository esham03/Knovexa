"""URL routes for /api/v1/attempts/."""

from django.urls import path

from .views import (
    AttemptDetailView,
    AttemptListView,
    AttemptResultView,
    AttemptSaveAnswerView,
    AttemptSubmitView,
)

attempts_urlpatterns = [
    path("", AttemptListView.as_view(), name="attempt-list"),
    path("<uuid:attempt_id>/", AttemptDetailView.as_view(), name="attempt-detail"),
    path(
        "<uuid:attempt_id>/answers/",
        AttemptSaveAnswerView.as_view(),
        name="attempt-save-answer",
    ),
    path(
        "<uuid:attempt_id>/submit/",
        AttemptSubmitView.as_view(),
        name="attempt-submit",
    ),
    path(
        "<uuid:attempt_id>/result/",
        AttemptResultView.as_view(),
        name="attempt-result",
    ),
]
