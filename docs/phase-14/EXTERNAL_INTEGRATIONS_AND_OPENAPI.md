# Phase 14 — External Integrations & OpenAPI

## 1. OpenAPI / Swagger / ReDoc (`drf-spectacular`)
- `drf_spectacular` (`0.30.0`) configured in `config/settings/base.py` (`DEFAULT_SCHEMA_CLASS = "drf_spectacular.openapi.AutoSchema"`).
- Mounted at `/api/v1/schema/`, `/api/v1/docs/` (Swagger UI), and `/api/v1/redoc/`.

## 2. Transactional Email (`UD-005`) & Media Storage (`UD-004`)
- **Email (`config/settings/base.py`, `backend/.env.example`):** Configurable `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`, `DEFAULT_FROM_EMAIL`, `FRONTEND_BASE_URL` (defaults to `console.EmailBackend` locally).
- **Media Upload (`config/media_upload.py`):** `POST /api/v1/admin/media/upload/` (`IsEditorOrAdmin`) validates file presence, max size (`MAX_UPLOAD_SIZE_BYTES = 5 MB`), allowed MIME types (`image/jpeg`, `image/png`, `image/webp`), and Pillow `Image.verify()` integrity. Uses `FileSystemStorage` locally and exposes `USE_S3_MEDIA_STORAGE` / `AWS_*` env variables for production object storage.

## 3. Realtime & Neon PostgreSQL Boundaries
- **LiveUpdateOrchestrator:** Remains honestly in `fallback_polling` mode until Django Channels/WebSocket consumers are deployed.
- **Pending Credentials:** Live Neon PostgreSQL, production SMTP/Resend/Brevo, and S3/R2 credentials are not stored in the repository; `.env` is intentionally absent.
