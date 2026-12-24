# Phase 12 — Current Affairs & Advanced Search

## 1. Current Affairs Discovery
- **Backend (`apps/current_affairs/views.py`, `urls.py`):**
  - `GET /api/v1/current-affairs/` supports `?date=YYYY-MM-DD`, `?month=YYYY-MM`, `?section=`, `?category=`, `?search=`, and `?ordering=`.
  - `GET /api/v1/current-affairs/months/` returns available `YYYY-MM` periods with published entry counts.
  - `GET /api/v1/current-affairs/monthly/<year_month>/` returns monthly entries grouped by section.
  - `GET /api/v1/current-affairs/<slug>/` includes `scheme_metadata`, `sources`, and `related_entries`.
- **Frontend:**
  - `CurrentAffairsPage.jsx` (`/current-affairs`)
  - `CurrentAffairDetailPage.jsx` (`/current-affairs/:slug`)
  - `MonthlySummaryPage.jsx` (`/current-affairs/monthly/:yearMonth`)

## 2. Global Search & Autocomplete
- **Backend (`config/search.py`):**
  - `GET /api/v1/search/?q=&type=&category=` searches across `categories`, `topics`, `articles`, `quizzes`, `current_affairs`, and `facts`.
  - `GET /api/v1/search/suggestions/?q=` returns up to 8–10 debounced autocomplete suggestions across published/active entities.
  - Uses PostgreSQL `SearchVector` + `SearchRank` when running on PostgreSQL, with a transparent `icontains` fallback for local SQLite development. Strictly filters out `DRAFT`, `IN_REVIEW`, `ARCHIVED`, and inactive items.
- **Frontend (`SearchPage.jsx`, `PublicNavbar.jsx`):**
  - Debounced search input (300ms), live suggestions dropdown, type tabs, category filter, and deep links.
