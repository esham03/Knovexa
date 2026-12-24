"""URL routing for /api/v1/auth/ and /api/v1/users/."""

from django.urls import path

from .views import (
    LoginView,
    LogoutView,
    PasswordChangeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    RegisterView,
    TokenRefreshCookieView,
    UserDeactivateView,
    UserMeView,
    UserPreferencesView,
)

auth_urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("token/refresh/", TokenRefreshCookieView.as_view(), name="auth-token-refresh"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("password/change/", PasswordChangeView.as_view(), name="auth-password-change"),
    path("password/reset/", PasswordResetRequestView.as_view(), name="auth-password-reset"),
    path(
        "password/reset/confirm/",
        PasswordResetConfirmView.as_view(),
        name="auth-password-reset-confirm",
    ),
]

users_urlpatterns = [
    path("me/", UserMeView.as_view(), name="users-me"),
    path("me/deactivate/", UserDeactivateView.as_view(), name="users-me-deactivate"),
    path("me/preferences/", UserPreferencesView.as_view(), name="users-me-preferences"),
]
