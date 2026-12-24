"""URL routes for /api/v1/quizzes/."""

from django.urls import path

from .views import (
    DailyQuestionCheckView,
    DailyQuestionView,
    DailyQuizView,
    QuizDetailView,
    QuizListView,
    QuizStartView,
    RandomQuizStartView,
)

quizzes_urlpatterns = [
    path("", QuizListView.as_view(), name="quiz-list"),
    path("daily/", DailyQuizView.as_view(), name="quiz-daily"),
    path("daily-question/", DailyQuestionView.as_view(), name="quiz-daily-question"),
    path(
        "daily-question/check/",
        DailyQuestionCheckView.as_view(),
        name="quiz-daily-question-check",
    ),
    path("random/start/", RandomQuizStartView.as_view(), name="quiz-random-start"),
    path("<slug:slug>/", QuizDetailView.as_view(), name="quiz-detail"),
    path("<slug:slug>/start/", QuizStartView.as_view(), name="quiz-start"),
]
