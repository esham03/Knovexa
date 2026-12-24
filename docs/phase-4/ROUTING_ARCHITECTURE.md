# KnowSphere — Routing Architecture

**Document ID:** `KS-P4-003`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

## 1. Complete Route Map (Lazy-Loaded via `React.lazy`)

| Path | Page Component | Layout | Guard Foundation | Status |
| --- | --- | --- | --- | --- |
| `/` | `HomePage` | `PublicLayout` | Public | Foundation shell + preserved API health check & live status |
| `/about` | `AboutPage` | `PublicLayout` | Public | Placeholder |
| `/categories` | `CategoriesPage` | `PublicLayout` | Public | Placeholder |
| `/categories/:slug` | `CategoryDetailPage` | `PublicLayout` | Public | Placeholder (`useParams`) |
| `/articles` | `ArticlesPage` | `PublicLayout` | Public | Placeholder |
| `/articles/:slug` | `ArticleDetailPage` | `PublicLayout` | Public | Placeholder (`useParams`) |
| `/quizzes` | `QuizzesPage` | `PublicLayout` | Public | Placeholder |
| `/quizzes/:slug` | `QuizDetailPage` | `PublicLayout` | Public | Placeholder (`useParams`) |
| `/current-affairs` | `CurrentAffairsPage` | `PublicLayout` | Public | Placeholder |
| `/login` | `LoginPage` | `PublicLayout` | Public | Placeholder (no fake auth) |
| `/register` | `RegisterPage` | `PublicLayout` | Public | Placeholder (no fake auth) |
| `/dashboard` | `DashboardPage` | `StudentLayout` | `ProtectedRoute` *(preview mode)* | Shell ready |
| `/admin` | `AdminPage` | `AdminLayout` | `RoleRoute` (`ADMIN`, `EDITOR`, *preview mode*) | Shell ready |
| `/design-system` | `DesignSystemPreview` | Standalone | Public | Preserved Phase 3 showcase |
| `*` | `NotFoundPage` | `PublicLayout` | Public | 404 screen |

## 2. Error Boundary & Suspense

- Outer `<ErrorBoundary>` catches unexpected React render crashes and displays `ErrorState` with a Reset button.
- `<Suspense fallback={<LoadingSpinner fullScreen />}>` wraps lazy route transitions smoothly.

## 3. Security Note on Route Guards

`ProtectedRoute` and `RoleRoute` currently run with preview mode enabled because real JWT auth arrives in **Phase 8**. Frontend guards improve UX only — **true authorization is always enforced server-side by Django DRF.**
