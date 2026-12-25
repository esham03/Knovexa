# KnowSphere — Frontend-Only Architecture

## Overview
KnowSphere now operates as a **100% public, frontend-only General Knowledge learning platform**. Visitors can land on the cinematic 3D Knowledge Universe (`/`), open the Dashboard (`/dashboard`), read articles, explore current affairs, save bookmarks, and complete quizzes **with zero login, zero registration, and zero backend dependency**.

## Runtime Stack
- **UI & Bundling:** React 19, Vite 8, Tailwind CSS v4, React Router DOM 7, Motion 15
- **3D Landing Scene:** Three.js 0.188, React Three Fiber 9, Drei 10 (lazy-loaded WebGL chunk)
- **State & Caching:** TanStack Query v5 backed by local async data services
- **Local Persistence:** Browser `localStorage` (`ks_bookmarks_v1`, `ks_quiz_attempts_v1`, `ks_articles_read_v1`, `ks_activity_v1`, `ks_learner_profile_v1`)

## Service Layer Substitution
| Service | Source | Network Calls |
|---|---|---|
| `src/services/contentService.js` | `src/data/knowledgeData.js` + `localStore` | None |
| `src/services/quizService.js` | `src/data/knowledgeData.js` + `localStore` | None |
| `src/services/dashboardService.js` | `src/data/knowledgeData.js` + `localStore` | None |

## Preserved Repository History
The existing `backend/` Django source code and prior phase documentation remain untouched on disk for archival reference and are **not** required to run or build the website.
