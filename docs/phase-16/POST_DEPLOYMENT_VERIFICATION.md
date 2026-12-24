# Post-Deployment Verification Checklist

## A. Local Pre-Deployment Checks (Already Verified)
- [x] `npm run lint` (`oxlint`): `0 warnings, 0 errors`
- [x] `node --test src/tests/realtime.test.js`: `9/9` passed
- [x] `npm run build`: clean Vite + Rolldown chunk build
- [x] `manage.py check --deploy`: `0` issues
- [x] `manage.py spectacular --validate --file NUL`: `0` warnings, `0` errors
- [x] `coverage run manage.py test config`: `12/12` passed, `85%` coverage

## B. Live Cloud Verification (Run Manually After Deploying)
1. **Backend Health & DB:** `GET https://<render-url>/api/v1/health/` → `200 OK` with `"database": "connected"`.
2. **OpenAPI & Sitemap:** `GET https://<render-url>/api/v1/docs/` and `GET https://<render-url>/sitemap.xml` → `200 OK`.
3. **Frontend & SPA Routing:** Open `https://<vercel-url>/`, then refresh `/categories` and `/current-affairs` directly (confirm `vercel.json` prevents 404).
4. **Auth & Cross-Origin Cookie Flow:** Register a test user, log out, log in, reload `/dashboard` (confirm `/auth/token/refresh/` succeeds across Vercel ↔ Render with `SameSite=None; Secure`), and verify `CORS` headers.
5. **Quiz & Dashboard:** Start a quiz, submit answers, verify `100%` / grading explanation, and confirm `/dashboard` updates.
6. **Search & Current Affairs:** Search `"Polity"` on `/search`, verify PostgreSQL FTS results, and verify `/current-affairs` filters.
7. **Admin RBAC & Static Assets:** Confirm student gets `403` on `/api/v1/admin/analytics/overview/`, and Django Admin (`/admin/`) renders with WhiteNoise CSS/JS.
8. **Security Hygiene:** Verify `DEBUG=False`, no secrets in browser network/console, and `/robots.txt` loads cleanly.
