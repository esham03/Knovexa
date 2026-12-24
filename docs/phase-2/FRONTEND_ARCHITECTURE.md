# KnowSphere — Frontend Architecture (Phase 2 Foundation)

**Document ID:** `KS-P2-002`  
**Phase:** Phase 2 — Project Architecture & Environment Setup  
**Status:** Active Baseline  
**Last Updated:** 2026-12-24  

---

## 1. Approved Frontend Stack

| Package | Installed Version | Purpose |
| --- | --- | --- |
| `react` / `react-dom` | `^19.3.1` | Core UI library (preserved from Phase 1 scaffold) |
| `vite` | `^8.4.5` | Dev server, HMR, production bundling |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Utility-first styling via official Vite plugin |
| `react-router-dom` | `^7.18.8` | Client-side routing |
| `axios` | `^1.23.0` | Shared HTTP client (`/api/v1/`) |
| `@tanstack/react-query` | `^5.108.9` | Server-state fetching, caching, sync |
| `lucide-react` | `^1.96.0` | Consistent vector iconography |
| `recharts` | `^3.11.3` | Student dashboard charts (Phase 10+) |
| `react-hook-form` | `^7.94.0` | Form state management *(approved Phase 2 addition)* |
| `zod` | `^4.6.7` | Client-side schema validation *(approved Phase 2 addition)* |
| `oxlint` | `^1.98.0` | Fast linting (preserved from scaffold) |

**Language:** JavaScript + JSX (`UD-003` resolved).

---

## 2. Directory Structure

```text
C:\KnowSphere\frontend\
├── public\                   # Static public assets (favicon.svg, icons.svg preserved)
├── src\
│   ├── api\
│   │   └── client.js         # Centralized Axios instance reading APP_CONFIG.apiBaseUrl
│   ├── assets\               # Preserved Vite template assets
│   ├── components\
│   │   ├── common\           # Shared widgets (Phase 4+)
│   │   ├── layout\           # Page shell helpers (Phase 4+)
│   │   ├── navigation\       # Header, Drawer, Footer, Breadcrumbs (Phase 4+)
│   │   └── ui\               # Design-system primitives (Phase 3–4+)
│   ├── config\
│   │   └── env.js            # Centralized public environment & app config
│   ├── context\              # Lightweight React Context (Auth/Toast — Phase 4/8)
│   ├── hooks\                # Custom hooks & TanStack Query hooks (Phase 4+)
│   ├── layouts\              # Route layout wrappers (Phase 4+)
│   ├── pages\                # Route-level page components (Phase 5+)
│   ├── services\             # Domain API modules (Phase 5+)
│   ├── styles\
│   │   └── globals.css       # Tailwind v4 @import + KnowSphere @theme brand tokens
│   ├── utils\                # Shared helpers & validators (Phase 4+)
│   ├── App.css               # Preserved from initial scaffold (unused by startup screen)
│   ├── App.jsx               # Minimal Phase 2 startup & API health check view
│   ├── index.css             # Imports ./styles/globals.css
│   └── main.jsx              # Root wrapped in QueryClientProvider + BrowserRouter
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
└── vite.config.js            # Preserves devtools config + adds tailwindcss()
```

---

## 3. Core Wiring Decisions

1. **Tailwind CSS v4 Vite Integration:** Configured via `@tailwindcss/vite` in `vite.config.js` and `@import "tailwindcss";` in `src/styles/globals.css`. No legacy `tailwind.config.js` or PostCSS config is required.
2. **Centralized Environment Config (`src/config/env.js`):** Exposes `APP_CONFIG` (`name`, `tagline`, `apiBaseUrl`, `environment`). Only public `VITE_*` variables are read. Trailing slashes are stripped from `apiBaseUrl` so endpoint paths remain predictable.
3. **Axios API Client (`src/api/client.js`):** Configured with `baseURL`, `15s` timeout, and JSON headers. JWT request/refresh interceptors will be added during **Phase 8 (Authentication)**.
4. **TanStack Query Defaults (`src/main.jsx`):** `staleTime: 60s`, `retry: 1`, `refetchOnWindowFocus: false`.
5. **Startup Screen (`src/App.jsx`):** Minimal status screen confirming frontend setup and querying `GET /api/v1/health/`. It is **not** the KnowSphere homepage (deferred to Phase 5).
6. **Preserved Assets:** Original `public/`, `src/assets/`, `src/App.css`, `.oxlintrc.json`, `.gitignore`, and `frontend/README.md` remain intact.

---

## 4. Build & Lint Verification Baseline

- `npm run lint` (`oxlint`): 0 warnings, 0 errors across 5 files.
- `npm run build` (`vite build`): builds cleanly into `dist/`. Initial gzipped JS chunk is ~`116.5 KB` (well under the `250 KB` budget in `NFR-006`).
