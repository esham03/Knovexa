# KnowSphere — Frontend Architecture (Phase 4)

**Document ID:** `KS-P4-001`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

## 1. Overview

Phase 4 transforms the Phase 2/3 React + Vite setup into a scalable, lazy-routed SPA foundation with reusable Liquid Glass UI components, three application shells (`PublicLayout`, `StudentLayout`, `AdminLayout`), centralized Axios + TanStack Query integration, persistent theme management, notification foundation, and the **Live Update Orchestrator** abstraction (intended for Django Channels + WebSockets).

## 2. Technology Stack (Unchanged & Approved)

- React `^19.3.1` (JavaScript + JSX) · Vite `^8.4.5`
- Tailwind CSS `^4.3.5` (`@tailwindcss/vite`)
- React Router DOM `^7.18.8`
- Axios `^1.23.0` · TanStack Query `^5.108.9`
- Lucide React `^1.96.0` · Recharts `^3.11.3`
- React Hook Form `^7.94.0` · Zod `^4.6.7`
- **Motion (`motion@^15.0.3`)** — installed in Phase 4 *(GSAP, Lenis, Three.js, React Three Fiber NOT installed)*

## 3. Application Boot & Provider Hierarchy

`src/main.jsx` → `BrowserRouter` → `AppProviders`:
1. `MotionConfig reducedMotion="user"`
2. `QueryClientProvider` (TanStack Query)
3. `ThemeProvider` (Light default, persistent `ks-theme-mode`)
4. `AuthProvider` (in-memory token foundation — no fake users)
5. `RealtimeProvider` (singleton `LiveUpdateOrchestrator`)
6. `ToastProvider` (transient toast viewport)
7. `NotificationProvider` (event-driven unread/read state)
8. `App` → `AppRouter` (`ErrorBoundary` + `Suspense` + lazy routes)

## 4. Architectural Principles

- **Separation of Concerns:** UI primitives in `components/`, shell layouts in `layouts/`, route definitions/guards in `routes/`, pure orchestration logic in `services/realtime/`, shared hooks in `hooks/`.
- **Zero Fake Production Data:** Placeholders explicitly disclose pending phases; no fake logins, no fake persistent notifications, no fake connected WebSocket claims.
- **Preserved Artifacts:** Phase 1–3 docs untouched; Phase 2 `/api/v1/health/` check preserved inside `HomePage`; Phase 3 `/design-system` preview preserved untouched.
