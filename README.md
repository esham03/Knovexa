# KNOVEXA

**Tagline:** *Ignite the Mind. Shape the Future.*

**Supporting Line:** Knowledge. Innovation. Intelligence.

KNOVEXA is a free, modern, public General Knowledge (GK) learning platform designed for school students, college learners, competitive exam aspirants, and curious minds. It runs as a fast, **100% frontend-only React + Vite web application** — no login, signup, database, or backend server is required to explore and learn.

---

## Highlights

- **Cinematic 3D Landing Page** — Custom dual-theme portrait with a tablet, rising particle streams, and six realistic PBR 3D educational models (Science, History, Geography, Technology, Politics & Governance, and General Knowledge).
- **Dual Visual Themes with Eclipse Toggle**
  - **Dark Mode:** Dark Graphite (`#121316`), Soft Cloud White (`#F2F4F1`), and Sunshine Yellow (`#FFC928`).
  - **Light Mode:** Airy Sky Blue (`#DCEBFA`), Powder Blue (`#8DB9F0`), Warm Sunset Peach (`#F5B69E`), and Deep Navy (`#13294B`).
- **Liquid Glass UI** — Curved floating top bar with Solar Eclipse theme switch and **Let's Learn →** dashboard CTA, translucent glass learning cards, and matching curved floating footer with a local session-aware visitor counter.
- **Public Learning Dashboard** — Direct access to categories, topic hubs, Markdown articles, daily facts, current affairs, interactive quizzes with post-submission explanations, bookmarks, quiz history, search, and progress tracking.
- **Local-First Storage** — All learning content is served from structured local datasets (`frontend/src/data/knowledgeData.js`), with bookmarks, quiz history, preferences, and visitor count persisted in `localStorage`.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, JavaScript + JSX, Tailwind CSS v4, React Router DOM 7, Motion 15, TanStack Query v5 |
| **3D & Graphics** | Three.js, React Three Fiber, Drei, Lucide React, Recharts |
| **Linting & Tests** | Oxlint, Node.js test runner (`node --test`) |
| **Archived Backend** | Existing Django + DRF source remains under `backend/` for reference (not required at runtime) |

---

## Project Structure

```text
Knovexa/
├── frontend/                  # Public React + Vite learning app (active runtime)
│   ├── public/                # Static assets (favicon.svg, robots.txt)
│   ├── src/
│   │   ├── assets/            # KNOVEXA 3D logo & dual-theme student portraits
│   │   ├── components/        # home/, layout/, navigation/, common/, ui/, forms/
│   │   ├── config/            # Environment & navigation routes
│   │   ├── data/              # Local GK dataset & localStorage persistence
│   │   ├── hooks/             # Custom React hooks
│   │   ├── layouts/           # Public & dashboard layouts
│   │   ├── pages/             # Landing, dashboard, articles, quizzes, current affairs, search, about
│   │   ├── providers/         # Query & theme providers
│   │   ├── routes/            # React Router route configuration
│   │   ├── services/          # Frontend-only data services (no API dependency)
│   │   ├── styles/            # Tailwind v4 design tokens & themes
│   │   └── tests/             # Unit tests
│   ├── package.json
│   └── vite.config.js
├── backend/                   # Optional legacy Django REST backend (not required)
├── docs/
│   ├── frontend-only/         # Frontend-only architecture, data schema & QA docs
│   └── landing-page-3d/       # 3D landing page assets, completion & responsive QA docs
├── scripts/
│   └── open-knovexa.ps1       # One-click PowerShell launcher
├── open-knovexa.bat           # Windows double-click launcher
└── README.md
```

---

## Quick Start

### Option 1: Double-Click Launcher (Windows)

Run `open-knovexa.bat` in the project root. It starts the Vite dev server and opens `http://localhost:5173` automatically.

### Option 2: Manual Setup

**Prerequisites:** Node.js 20+ and npm 10+

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Available Scripts

Run inside `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Build production assets to `frontend/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint checks |

Run realtime unit tests from the repo root:

```powershell
node --test frontend/src/tests/realtime.test.js
```

---

## Documentation

- **Frontend-Only Architecture:** [docs/frontend-only/FRONTEND_ONLY_ARCHITECTURE.md](docs/frontend-only/FRONTEND_ONLY_ARCHITECTURE.md)
- **Local Data Structure:** [docs/frontend-only/LOCAL_DATA_STRUCTURE.md](docs/frontend-only/LOCAL_DATA_STRUCTURE.md)
- **Public Dashboard:** [docs/frontend-only/PUBLIC_DASHBOARD_REPORT.md](docs/frontend-only/PUBLIC_DASHBOARD_REPORT.md)
- **3D Landing Page:** [docs/landing-page-3d/LANDING_PAGE_COMPLETION_REPORT.md](docs/landing-page-3d/LANDING_PAGE_COMPLETION_REPORT.md)

---

© 2026 KNOVEXA. All rights reserved.  
Designed & Developed by Esham Chari
