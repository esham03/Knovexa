/**
 * Centralized route paths and navigation configuration for KnowSphere (Phases 5–10).
 */
export const ROUTES = {
  HOME: '/',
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
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  BOOKMARKS: '/bookmarks',
  QUIZ_HISTORY: '/history',
  PROFILE: '/profile',
  ADMIN: '/admin',
  DESIGN_SYSTEM: '/design-system',
}

export const PUBLIC_NAV_ITEMS = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Categories', to: ROUTES.CATEGORIES },
  { label: 'Articles', to: ROUTES.ARTICLES },
  { label: 'Quizzes', to: ROUTES.QUIZZES },
  { label: 'Current Affairs', to: ROUTES.CURRENT_AFFAIRS },
]

export const STUDENT_NAV_ITEMS = [
  { label: 'Overview', to: ROUTES.DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Bookmarks', to: ROUTES.BOOKMARKS, icon: 'Bookmark' },
  { label: 'Quiz History', to: ROUTES.QUIZ_HISTORY, icon: 'History' },
  { label: 'Profile', to: ROUTES.PROFILE, icon: 'User' },
  { label: 'Quizzes', to: ROUTES.QUIZZES, icon: 'ClipboardCheck' },
]

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', to: ROUTES.ADMIN, icon: 'Shield' },
  { label: 'Categories', to: ROUTES.CATEGORIES, icon: 'FolderTree' },
  { label: 'Articles', to: ROUTES.ARTICLES, icon: 'FileText' },
  { label: 'Quizzes', to: ROUTES.QUIZZES, icon: 'HelpCircle' },
  { label: 'Current Affairs', to: ROUTES.CURRENT_AFFAIRS, icon: 'Newspaper' },
]

export const USER_ROLES = {
  STUDENT: 'STUDENT',
  EDITOR: 'EDITOR',
  ADMIN: 'ADMIN',
}
