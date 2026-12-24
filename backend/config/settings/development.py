"""
Local development settings for KnowSphere.
Uses Neon PostgreSQL by default when configured via environment variables.
"""

from decouple import config

from .base import *  # noqa: F403, F401

DEBUG = config("DEBUG", default=True, cast=bool)

# Optional opt-in fallback solely for offline local verification before Neon is configured.
# Production settings NEVER allow SQLite fallback.
USE_SQLITE_FOR_LOCAL_SETUP = config(
    "USE_SQLITE_FOR_LOCAL_SETUP", default=False, cast=bool
)
if USE_SQLITE_FOR_LOCAL_SETUP:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
        }
    }

# Browsable API enabled in development only
REST_FRAMEWORK = {
    **REST_FRAMEWORK,  # noqa: F405
    "DEFAULT_RENDERER_CLASSES": (
        "rest_framework.renderers.JSONRenderer",
        "rest_framework.renderers.BrowsableAPIRenderer",
    ),
}
