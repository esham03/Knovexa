"""
Production settings for KnowSphere (Render + Neon PostgreSQL + Vercel frontend).
All secrets and host allowlists MUST be provided via environment variables.
"""

from urllib.parse import parse_qs, unquote, urlparse

from decouple import Csv, config

from .base import *  # noqa: F403, F401

DEBUG = False

# Fail fast in production if required secrets/host settings are omitted.
SECRET_KEY = config("SECRET_KEY")
ALLOWED_HOSTS = config("ALLOWED_HOSTS", cast=Csv())

# Neon PostgreSQL: support either DATABASE_URL or individual DB_* env vars with SSL.
_database_url = config("DATABASE_URL", default="")
if _database_url:
    _parsed = urlparse(_database_url)
    _query = parse_qs(_parsed.query)
    DATABASES["default"]["NAME"] = _parsed.path.lstrip("/") or "neondb"  # noqa: F405
    DATABASES["default"]["USER"] = unquote(_parsed.username or "")  # noqa: F405
    DATABASES["default"]["PASSWORD"] = unquote(_parsed.password or "")  # noqa: F405
    DATABASES["default"]["HOST"] = _parsed.hostname or ""  # noqa: F405
    DATABASES["default"]["PORT"] = str(_parsed.port or 5432)  # noqa: F405
    DATABASES["default"]["OPTIONS"]["sslmode"] = _query.get("sslmode", ["require"])[0]  # noqa: F405
else:
    DATABASES["default"]["HOST"] = config("DB_HOST")  # noqa: F405
    DATABASES["default"]["USER"] = config("DB_USER")  # noqa: F405
    DATABASES["default"]["PASSWORD"] = config("DB_PASSWORD")  # noqa: F405
    DATABASES["default"]["OPTIONS"]["sslmode"] = config("DB_SSLMODE", default="require")  # noqa: F405

# JSON-only responses in production
REST_FRAMEWORK = {
    **REST_FRAMEWORK,  # noqa: F405
    "DEFAULT_RENDERER_CLASSES": (
        "rest_framework.renderers.JSONRenderer",
    ),
}

# Security headers & HTTPS hardening
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = config("SECURE_SSL_REDIRECT", default=True, cast=bool)
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
REFRESH_COOKIE_SECURE = True
REFRESH_COOKIE_SAMESITE = config("REFRESH_COOKIE_SAMESITE", default="None")
SECURE_HSTS_SECONDS = config("SECURE_HSTS_SECONDS", default=31536000, cast=int)
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"
