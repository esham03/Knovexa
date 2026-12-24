# Render Deployment Guide (KnowSphere Backend)

## Verified Project Configuration
- **Service Type:** `Web Service`
- **Root Directory:** `backend`
- **Runtime:** `Python 3` (`3.11+` recommended; matches local `Python 3.11`)
- **WSGI Entrypoint:** `config.wsgi:application` (sets `DJANGO_SETTINGS_MODULE=config.settings.production`)
- **Build Command:**
  ```bash
  pip install -r requirements.txt && python manage.py collectstatic --noinput
  ```
- **Start Command:**
  ```bash
  gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 60
  ```
- **Health Check Path:** `/api/v1/health/`

---

## Step-by-Step Render Dashboard Instructions

1. **Sign in to Render:** Log in at `https://dashboard.render.com`.
2. **Create Web Service:** Click **New + → Web Service** and connect your `KnowSphere` GitHub repository.
3. **Configure Service Settings:**
   - **Name:** `knowsphere-api` (or preferred name)
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt && python manage.py collectstatic --noinput`
   - **Start Command:** `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 60`
   - **Health Check Path:** `/api/v1/health/`
4. **Configure Required Environment Variables:**
   - `DJANGO_SETTINGS_MODULE` = `config.settings.production`
   - `SECRET_KEY` = *(generate a strong 50+ character random string)*
   - `DEBUG` = `False`
   - `ALLOWED_HOSTS` = `<your-render-service>.onrender.com`
   - `DATABASE_URL` = *(paste Neon PostgreSQL connection string with `?sslmode=require`)*
   - `CORS_ALLOWED_ORIGINS` = `https://<your-app>.vercel.app` *(update once Vercel URL is known)*
   - `CSRF_TRUSTED_ORIGINS` = `https://<your-app>.vercel.app`
   - `FRONTEND_BASE_URL` = `https://<your-app>.vercel.app`
   - `REFRESH_COOKIE_SAMESITE` = `None`
5. **Deploy Manually:** Click **Create Web Service** and wait for the build and health check to pass.
6. **Run Migrations & Setup Commands (Render Shell):**
   ```bash
   python manage.py migrate
   python manage.py setup_editorial_groups
   python manage.py createsuperuser
   ```
   *(Optional seed / corpus commands — see `NEON_DATABASE_SETUP_GUIDE.md`.)*
7. **Verify Backend:** Open `https://<your-render-service>.onrender.com/api/v1/health/` and confirm `{"status": "ok", "application": "KnowSphere", "database": "connected", ...}`.
