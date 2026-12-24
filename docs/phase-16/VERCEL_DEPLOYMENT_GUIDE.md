# Vercel Deployment Guide (KnowSphere Frontend)

## Verified Project Configuration
- **Framework Preset:** `Vite`
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Node.js Version:** `20.x` or `22.x`
- **SPA Routing:** Handled by `frontend/vercel.json` (rewrites client routes to `/index.html` while preserving `/assets/*`, `/robots.txt`, `/favicon.svg`, `/icons.svg`).

---

## Step-by-Step Vercel Dashboard Instructions

1. **Sign in to Vercel:** Log in at `https://vercel.com`.
2. **Import Repository:** Click **Add New → Project** and import your `KnowSphere` GitHub repository.
3. **Set Root Directory:** Under **Root Directory**, click **Edit** and select `frontend`.
4. **Select Framework & Build Settings:**
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
5. **Configure Environment Variables (Browser-Safe Only):**
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/v1`
   - `VITE_REALTIME_ENABLED` = `false`
   - `VITE_REALTIME_POLL_INTERVAL_MS` = `60000`
   > **Security:** Never add `SECRET_KEY`, `DATABASE_URL`, or any non-`VITE_` secret to Vercel.
6. **Deploy Manually:** Click **Deploy** and wait for the build to complete.
7. **Record Frontend Origin:** Copy the assigned production URL (e.g. `https://knowsphere-app.vercel.app`, no trailing slash).
8. **Update Render CORS/CSRF:** Return to the Render Dashboard and set `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, and `FRONTEND_BASE_URL` to your exact Vercel URL, then redeploy Render.
9. **Verify:** Visit the Vercel URL, refresh a nested route such as `/categories` (must not 404), and confirm `/robots.txt` loads.
