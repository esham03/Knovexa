# KnowSphere — API Integration Foundation

**Document ID:** `KS-P4-006`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

## 1. Environment Configuration (`frontend/.env.example`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Backend REST API root (override on Vercel for Render prod) |
| `VITE_REALTIME_ENABLED` | `false` | Enables WebSocket connection once Django Channels is deployed |
| `VITE_WS_BASE_URL` | `ws://127.0.0.1:8000/ws/updates/` | WebSocket endpoint URL (`wss://` in production) |
| `VITE_REALTIME_POLL_INTERVAL_MS` | `60000` | Fallback polling interval (ms) when WebSockets are unavailable |

## 2. Axios Client (`src/api/client.js`)

- `baseURL` from `APP_CONFIG.apiBaseUrl` (never hardcoded production URLs).
- `timeout: 15000`, `withCredentials: true` (supports future `HttpOnly` refresh cookies per `UD-007`).
- **Request Interceptor:** Reads in-memory access token via `configureApiAuth()` getter and attaches `Authorization: Bearer <token>` when present.
- **Response Interceptor:** Normalizes server/timeout/network failures via `normalizeApiError()` into `{ status, code, message, details, isNetworkError }` and notifies `onUnauthorized` on HTTP `401`.

## 3. Query Key Factories (`src/config/queryKeys.js`)

Covers `health`, `categories`, `topics`, `articles`, `facts`, `quizzes`, `attempts`, `currentAffairs`, `dashboard`, `bookmarks`, `notifications`, `announcements`, and `admin`.
