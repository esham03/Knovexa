# KnowSphere — State Management Strategy

**Document ID:** `KS-P4-005`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

| State Category | Owner | Notes |
| --- | --- | --- |
| **Server State** | TanStack Query (`QueryClient`) | `staleTime: 60s`, `gcTime: 5m`, `retry: 1`, `refetchOnWindowFocus: false`. Keys centralized in `src/config/queryKeys.js`. |
| **Theme Preference** | `ThemeProvider` | Defaults to `'light'` (Light Liquid Glass) for first-time visitors; persists `'light' \| 'dark' \| 'system'` in `localStorage` (`ks-theme-mode`). |
| **Auth Session (Foundation)** | `AuthProvider` | Holds `user` + in-memory `accessTokenRef` (`null` until Phase 8 JWT login). Never writes JWTs to `localStorage` or logs. |
| **Realtime Connection** | `RealtimeProvider` | Owns single `LiveUpdateOrchestrator`, exposes status (`idle`, `connecting`, `connected`, `reconnecting`, `fallback_polling`, `offline`, `disconnected`). |
| **Notifications** | `NotificationProvider` | In-memory array (`[]` initially — zero fake records) subscribed to `notification.created` and `system.announcement.created`. |
| **Toasts** | `ToastProvider` | Max 4 concurrent transient alerts with automatic timer cleanup on unmount. |
| **Local UI State** | Component `useState` | Drawers, search input text, active tabs, modal open flags. |
