/**
 * Centralized route paths and navigation configuration for KnowSphere (Frontend-Only Edition).
 * All learning routes and the dashboard are publicly accessible with zero authentication.
 */
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  ABOUT: '/about',
  EDITORIAL_POLICY: '/editorial-policy',
  SOURCES: '/sources',
  PRIVACY: '/privacy',
  CATEGORIES: '/categories',
  CATEGORY_DETAIL: '/categories/:slug',
  TOPIC_DETAIL: '/topics/:slug',
  ARTICLES: '/articles',
  ARTICLE_DETAIL: '/articles/:slug',
  FACTS: '/facts',
  QUIZZES: '/quizzes',
  QUIZ_DETAIL: '/quizzes/:slug',
  QUIZ_ATTEMPT: '/attempts/:attemptId',
  QUIZ_RESULT: '/attempts/:attemptId/result',
  CURRENT_AFFAIRS: '/current-affairs',
  CURRENT_AFFAIR_DETAIL: '/current-affairs/:slug',
  CURRENT_AFFAIRS_MONTHLY: '/current-affairs/monthly/:yearMonth',
  SEARCH: '/search',
  BOOKMARKS: '/bookmarks',
  QUIZ_HISTORY: '/history',
  PROFILE: '/profile',
  DESIGN_SYSTEM: '/design-system',
}

export const PUBLIC_NAV_ITEMS = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Categories', to: ROUTES.CATEGORIES },
  { label: 'Current Affairs', to: ROUTES.CURRENT_AFFAIRS },
  { label: 'Quizzes', to: ROUTES.QUIZZES },
  { label: 'Articles', to: ROUTES.ARTICLES },
  { label: 'About', to: ROUTES.ABOUT },
]

export const STUDENT_NAV_ITEMS = [
  { label: 'Overview', to: ROUTES.DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Bookmarks', to: ROUTES.BOOKMARKS, icon: 'Bookmark' },
  { label: 'Quiz History', to: ROUTES.QUIZ_HISTORY, icon: 'History' },
  { label: 'Preferences', to: ROUTES.PROFILE, icon: 'User' },
  { label: 'Quizzes', to: ROUTES.QUIZZES, icon: 'ClipboardCheck' },
]

export const ADMIN_NAV_ITEMS = []

export const USER_ROLES = {
  STUDENT: 'STUDENT',
}
