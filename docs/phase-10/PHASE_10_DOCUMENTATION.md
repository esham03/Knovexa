# KnowSphere — Phase 10: Student Dashboard

**Scope:** Authenticated analytics dashboard, learning streaks, daily goals, tabbed bookmarks, quiz history, category progress bars, and achievement badges.

## Backend Services & Endpoints
- `apps/analytics/services.py`: IST calendar-boundary (`Asia/Kolkata` per `UD-011`) `DailyActivity` tracker, `current_streak` / `longest_streak` updater, daily goal evaluation.
- `apps/achievements/services.py`: Idempotent badge evaluator (`QUIZZES_COMPLETED`, `QUESTIONS_CORRECT`, `STREAK_DAYS`, `HIGH_ACCURACY`, `ARTICLES_READ`, `CATEGORIES_EXPLORED`).
- `GET /api/v1/dashboard/{summary,analytics,activity,progress,achievements}/`
- `GET/POST /api/v1/bookmarks/`, `POST /api/v1/bookmarks/toggle/`, `DELETE /api/v1/bookmarks/{id}/` (owner-isolated; bookmark previews on `QUESTION` never expose answer keys!).

## Frontend Views
- [DashboardPage.jsx](file:///C:/KnowSphere/frontend/src/pages/dashboard/DashboardPage.jsx): 4 KPI cards (`Quizzes Taken`, `Avg Accuracy`, `Current Streak`, `Bookmarks`), Recharts **Accuracy Trend LineChart** and **Category Accuracy BarChart** (lazy-loaded in separate chunk), Category Progress bars, Recent Quiz Attempts table, and Earned/Locked Achievements gallery.
- [BookmarksPage.jsx](file:///C:/KnowSphere/frontend/src/pages/dashboard/BookmarksPage.jsx): Tabbed saved items (`ALL`, `ARTICLE`, `FACT`, `CURRENT_AFFAIR`, `QUESTION`) with instant delete.
- [QuizHistoryPage.jsx](file:///C:/KnowSphere/frontend/src/pages/dashboard/QuizHistoryPage.jsx): Paginated attempt history with Resume/Review links.
