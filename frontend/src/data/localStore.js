/**
 * Lightweight localStorage persistence layer for KnowSphere (Frontend-Only Edition).
 * Stores bookmarks, quiz history, reading progress, and activity dates entirely on-device.
 */

const KEYS = {
  BOOKMARKS: 'ks_bookmarks_v1',
  ATTEMPTS: 'ks_quiz_attempts_v1',
  READ_ARTICLES: 'ks_articles_read_v1',
  ACTIVITY: 'ks_activity_v1',
  PROFILE: 'ks_learner_profile_v1',
}

function readJson(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const localStore = {
  getBookmarks: () => readJson(KEYS.BOOKMARKS, []),
  saveBookmarks: (items) => writeJson(KEYS.BOOKMARKS, items),

  getAttempts: () => readJson(KEYS.ATTEMPTS, []),
  saveAttempts: (items) => writeJson(KEYS.ATTEMPTS, items),

  getReadArticles: () => readJson(KEYS.READ_ARTICLES, []),
  saveReadArticles: (slugs) => writeJson(KEYS.READ_ARTICLES, slugs),

  getActivity: () => readJson(KEYS.ACTIVITY, {}),
  recordActivity: (type = 'study') => {
    const today = new Date().toISOString().slice(0, 10)
    const map = readJson(KEYS.ACTIVITY, {})
    map[today] = (map[today] || 0) + 1
    map._last_type = type
    writeJson(KEYS.ACTIVITY, map)
  },

  getProfile: () =>
    readJson(KEYS.PROFILE, {
      full_name: 'KnowSphere Learner',
      bio: 'Exploring verified General Knowledge every day.',
      daily_goal: 3,
    }),
  saveProfile: (profile) => writeJson(KEYS.PROFILE, profile),
}
