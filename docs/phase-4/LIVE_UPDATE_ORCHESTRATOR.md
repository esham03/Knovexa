# KnowSphere — Live Update Orchestrator Architecture

**Document ID:** `KS-P4-008`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

## 1. Purpose & Implementation Boundary

The **Live Update Orchestrator** (`frontend/src/services/realtime/`) provides a single, testable frontend coordinator for real-time updates across KnowSphere using **Django Channels + WebSockets** as the intended backend architecture.

> [!IMPORTANT]
> **Phase 4 Status:** `VITE_REALTIME_ENABLED` defaults to `false`. No Django Channels backend WebSocket server exists yet — the orchestrator gracefully enters **`fallback_polling`** mode and does **not** pretend a live WebSocket connection is active.

## 2. Module Breakdown

| File | Responsibility |
| --- | --- |
| `realtimeConfig.js` | Status enum, defaults, URL sanitizer stripping sensitive query params (`token`, `access`, `access_token`, `jwt`, `auth`) |
| `eventRegistry.js` | Canonical 7-event contract, envelope validator, TanStack Query invalidation mapping |
| `reconnectManager.js` | Exponential backoff (`base * 2^attempt`, capped at `30s`) with bounded retry count (`5`) and cancel/reset cleanup |
| `WebSocketClient.js` | Duplicate-connection guard, injectable factory (unit-testable), JSON parse guard, clean disconnect |
| `LiveUpdateOrchestrator.js` | Central coordinator: lifecycle, online/offline listeners, retry→fallback transition, event dispatch, Query invalidation, gated dev-only emission |
| `index.js` | Barrel export |

## 3. Lifecycle Flow

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> fallback_polling : enabled=false
    idle --> offline : navigator.onLine=false
    idle --> connecting : enabled=true & online
    connecting --> connected : onOpen
    connecting --> reconnecting : error/close (retries left)
    connected --> reconnecting : unexpected close
    reconnecting --> connecting : backoff timer fires
    reconnecting --> fallback_polling : max retries exhausted
    connected --> offline : browser offline event
    offline --> connecting : browser online event
    connected --> disconnected : explicit disconnect()
    fallback_polling --> disconnected : explicit disconnect()
```

## 4. Security & Authentication Requirements

1. **Zero JWTs in URLs or Logs:** `sanitizeWebSocketUrl()` removes sensitive query params before connecting.
2. **Future Django Channels Auth:** Authenticate WebSockets using `HttpOnly` cookies (preferred) or a first-frame auth handshake over `wss://` — never `?token=...`.
3. **Read-Only Client Contract:** Browsers consume broadcast events only; privileged admin mutations always go through authenticated DRF REST endpoints.
4. **Private Data Isolation:** Never broadcast `user.progress.updated` or `notification.created` to public rooms — use per-user private channel groups (`user_{id}`).

## 5. Required Backend Integration (Future Backend Phase)

1. Add `channels` + `daphne` (or uvicorn ASGI server) and `channels-redis` (or equivalent channel layer) on Render.
2. Mount WebSocket route `/ws/updates/` in `config/asgi.py` with auth middleware.
3. Dispatch group broadcasts from Django signals/services on article/quiz/current-affair publish, notification creation, and quiz submission completion.
4. Switch Vercel env `VITE_REALTIME_ENABLED=true` and `VITE_WS_BASE_URL=wss://<api-domain>/ws/updates/`.
