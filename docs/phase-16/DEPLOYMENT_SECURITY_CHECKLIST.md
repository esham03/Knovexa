# Deployment Security Checklist

- [x] **No Secrets in Git:** `.env` and `.env.*` (except `.env.example`) are excluded in `.gitignore`.
- [x] **Production `DEBUG=False`:** Hardcoded in `backend/config/settings/production.py`.
- [x] **Strict Secret & Host Enforcement:** `SECRET_KEY` and `ALLOWED_HOSTS` fail fast if omitted in `production.py`.
- [x] **HTTPS & HSTS:** `SECURE_SSL_REDIRECT`, `SECURE_HSTS_SECONDS=31536000`, `SECURE_HSTS_INCLUDE_SUBDOMAINS=True`, `SECURE_HSTS_PRELOAD=True`, `SECURE_CONTENT_TYPE_NOSNIFF=True`, `X_FRAME_OPTIONS="DENY"`.
- [x] **HttpOnly Refresh Cookie:** `REFRESH_COOKIE_SECURE=True`, `REFRESH_COOKIE_SAMESITE="None"`, access token stored in memory only (never `localStorage`).
- [x] **Strict CORS/CSRF Allowlists:** Must be restricted to exact `https://<your-app>.vercel.app` origin (never `*` with `CORS_ALLOW_CREDENTIALS=True`).
- [x] **Neon SSL:** `DB_SSLMODE=require` enforced on `DATABASE_URL` and `DB_*` configs.
- [x] **Quiz Answer Protection:** Pre-submission endpoints exclude `is_correct` and `explanation`.
- [x] **Admin RBAC:** `/api/v1/admin/analytics/overview/` and `/api/v1/admin/media/upload/` require `IsEditorOrAdmin`.
