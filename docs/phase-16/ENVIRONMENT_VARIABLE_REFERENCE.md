# Environment Variable Reference

## 1. Vercel Frontend Variables (Browser-Safe Only)

| Variable Name | Purpose | Required | Example Placeholder | Configured In |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | Base URL for Axios requests to Django API | **Required** | `https://knowsphere-api.onrender.com/api/v1` | Vercel Project Settings |
| `VITE_REALTIME_ENABLED` | Enable WebSocket client (keep `false` until Channels deployed) | Optional | `false` | Vercel Project Settings |
| `VITE_WS_BASE_URL` | WebSocket URL when realtime is enabled | Optional | `wss://knowsphere-api.onrender.com/ws/updates/` | Vercel Project Settings |
| `VITE_REALTIME_POLL_INTERVAL_MS` | Fallback polling interval (ms) | Optional | `60000` | Vercel Project Settings |

---

## 2. Render Backend Variables

| Variable Name | Purpose | Required | Example Placeholder | Configured In |
|---|---|---|---|---|
| `DJANGO_SETTINGS_MODULE` | Selects production settings module | **Required** | `config.settings.production` | Render Environment |
| `SECRET_KEY` | Django cryptographic signing key | **Required** | `<50+-char-random-secret>` | Render Environment |
| `DEBUG` | Must be `False` in production (`production.py` forces `False`) | **Required** | `False` | Render Environment |
| `ALLOWED_HOSTS` | Comma-separated allowed hostnames | **Required** | `knowsphere-api.onrender.com` | Render Environment |
| `DATABASE_URL` | Neon PostgreSQL connection URI with SSL (preferred) | **Required** *(or `DB_*`)* | `postgresql://user:pass@ep-host.neon.tech/neondb?sslmode=require` | Render Environment |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `DB_SSLMODE` | Alternative individual DB vars if `DATABASE_URL` is not set | Optional *(fallback)* | `ep-host.neon.tech`, `neondb_owner`, `***`, `neondb`, `5432`, `require` | Render Environment |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins | **Required** | `https://knowsphere-app.vercel.app` | Render Environment |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated trusted HTTPS origins for CSRF | **Required** | `https://knowsphere-app.vercel.app` | Render Environment |
| `FRONTEND_BASE_URL` | Used in password reset links and sitemap `<loc>` | **Required** | `https://knowsphere-app.vercel.app` | Render Environment |
| `REFRESH_COOKIE_SAMESITE` | Cross-origin HttpOnly refresh cookie policy (`None` for Vercel↔Render) | **Required** | `None` | Render Environment |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Access token TTL in minutes | Optional | `30` | Render Environment |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | Refresh token TTL in days | Optional | `7` | Render Environment |
| `EMAIL_BACKEND` | Django email backend (`smtp.EmailBackend` in prod) | Optional | `django.core.mail.backends.smtp.EmailBackend` | Render Environment |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`, `DEFAULT_FROM_EMAIL` | SMTP / Resend / Brevo credentials (`UD-005`) | Optional | `smtp.resend.com`, `587`, `resend`, `***`, `True`, `noreply@knowsphere.app` | Render Environment |
| `MAX_UPLOAD_SIZE_BYTES` | Max editorial image upload size | Optional | `5242880` | Render Environment |
| `USE_S3_MEDIA_STORAGE`, `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_CUSTOM_DOMAIN` | S3/R2 placeholders (`UD-004`; requires `django-storages` before enabling) | Optional | `False` | Render Environment |
