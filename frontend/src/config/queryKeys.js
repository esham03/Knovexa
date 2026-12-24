/**
 * Canonical TanStack Query key factories aligned with KnowSphere Phase 1 API domains.
 * Centralized keys prevent typos and enable targeted invalidation from LiveUpdateOrchestrator.
 */
export const QUERY_KEYS = {
  health: ['api-health'],
  categories: {
    all: ['categories'],
    list: (filters = {}) => ['categories', 'list', filters],
    detail: (slug) => ['categories', 'detail', slug],
  },
  topics: {
    all: ['topics'],
    list: (filters = {}) => ['topics', 'list', filters],
    detail: (slug) => ['topics', 'detail', slug],
  },
  articles: {
    all: ['articles'],
    list: (filters = {}) => ['articles', 'list', filters],
    detail: (slug) => ['articles', 'detail', slug],
    related: (slug) => ['articles', 'related', slug],
  },
  facts: {
    all: ['facts'],
    list: (filters = {}) => ['facts', 'list', filters],
    daily: ['facts', 'daily'],
  },
  quizzes: {
    all: ['quizzes'],
    list: (filters = {}) => ['quizzes', 'list', filters],
    detail: (slug) => ['quizzes', 'detail', slug],
    daily: ['quizzes', 'daily'],
    dailyQuestion: ['quizzes', 'daily-question'],
  },
  attempts: {
    all: ['attempts'],
    list: (filters = {}) => ['attempts', 'list', filters],
    detail: (attemptId) => ['attempts', 'detail', attemptId],
  },
  currentAffairs: {
    all: ['current-affairs'],
    list: (filters = {}) => ['current-affairs', 'list', filters],
    detail: (slug) => ['current-affairs', 'detail', slug],
    months: ['current-affairs', 'months'],
    monthly: (yearMonth) => ['current-affairs', 'monthly', yearMonth],
  },
  dashboard: {
    all: ['dashboard'],
    summary: ['dashboard', 'summary'],
    analytics: (range = '30d') => ['dashboard', 'analytics', range],
    activity: (days = 30) => ['dashboard', 'activity', days],
    progress: ['dashboard', 'progress'],
    achievements: ['dashboard', 'achievements'],
  },
  bookmarks: {
    all: ['bookmarks'],
    list: (type = 'ALL') => ['bookmarks', 'list', type],
  },
  notifications: {
    all: ['notifications'],
    unreadCount: ['notifications', 'unread-count'],
  },
  announcements: {
    all: ['announcements'],
  },
  admin: {
    all: ['admin'],
    overview: ['admin', 'overview'],
  },
}
