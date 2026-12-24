# KnowSphere — Phase 8: Authentication & User Management

**Scope:** Real JWT auth lifecycle, HttpOnly refresh cookies, profile & preferences management, password change/reset, account deactivation, RBAC enforcement, and frontend route guards.

## Endpoints (`/api/v1/auth/`, `/api/v1/users/`)
- `POST /auth/register/` · `POST /auth/login/` (email or username) · `POST /auth/token/refresh/` (rotates HttpOnly cookie `ks_refresh_token` & blacklists old token) · `POST /auth/logout/` · `POST /auth/password/change/` · `POST /auth/password/reset/` (generic anti-enumeration response, console email backend locally until `UD-005`) · `POST /auth/password/reset/confirm/`
- `GET/PATCH /users/me/` (strictly blocks tampering with `role`, `is_staff`, `is_superuser`, `is_active`) · `POST /users/me/deactivate/` (blocks deactivating last active superuser) · `GET/PATCH /users/me/preferences/`
- Rate throttling enabled on auth endpoints (`ScopedRateThrottle`: `10/min`).

## Security Design
- **In-memory access token** in `AuthProvider.jsx` (zero JWTs in `localStorage`).
- **HttpOnly, SameSite=Lax** refresh cookie (`Secure=True` & `SameSite=None` overrideable in `production.py`).
- Single-flight 401 refresh interceptor inside `frontend/src/api/client.js`.
- Real `ProtectedRoute` redirects unauthenticated users to `/login`; `RoleRoute` blocks non-`ADMIN`/`EDITOR` accounts from `/admin`.

## Frontend Pages
`LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `ProfilePage` (Zod validation + React state).
