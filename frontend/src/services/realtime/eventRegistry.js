import { QUERY_KEYS } from '../../config/queryKeys.js'

/**
 * Canonical KnowSphere real-time event contract (intended Django Channels backend).
 * Clients are read-only consumers; privileged events may NEVER originate from browsers.
 */
export const REALTIME_EVENTS = {
  ARTICLE_PUBLISHED: 'content.article.published',
  ARTICLE_UPDATED: 'content.article.updated',
  QUIZ_PUBLISHED: 'content.quiz.published',
  CURRENT_AFFAIR_PUBLISHED: 'content.current_affair.published',
  NOTIFICATION_CREATED: 'notification.created',
  USER_PROGRESS_UPDATED: 'user.progress.updated',
  SYSTEM_ANNOUNCEMENT_CREATED: 'system.announcement.created',
}

/**
 * Maps each event type to its expected payload fields and TanStack Query invalidations.
 */
export const EVENT_DEFINITIONS = {
  [REALTIME_EVENTS.ARTICLE_PUBLISHED]: {
    scope: 'public',
    requiredFields: ['id', 'slug', 'title', 'category_slug', 'published_at'],
    getQueryKeys: (payload = {}) => [
      QUERY_KEYS.articles.all,
      QUERY_KEYS.categories.all,
      ...(payload.slug ? [QUERY_KEYS.articles.detail(payload.slug)] : []),
    ],
  },
  [REALTIME_EVENTS.ARTICLE_UPDATED]: {
    scope: 'public',
    requiredFields: ['id', 'slug', 'updated_at'],
    getQueryKeys: (payload = {}) => [
      QUERY_KEYS.articles.all,
      ...(payload.slug ? [QUERY_KEYS.articles.detail(payload.slug)] : []),
    ],
  },
  [REALTIME_EVENTS.QUIZ_PUBLISHED]: {
    scope: 'public',
    requiredFields: ['id', 'slug', 'title', 'difficulty', 'published_at'],
    getQueryKeys: (payload = {}) => [
      QUERY_KEYS.quizzes.all,
      QUERY_KEYS.categories.all,
      ...(payload.slug ? [QUERY_KEYS.quizzes.detail(payload.slug)] : []),
    ],
  },
  [REALTIME_EVENTS.CURRENT_AFFAIR_PUBLISHED]: {
    scope: 'public',
    requiredFields: ['id', 'slug', 'headline', 'section', 'published_date'],
    getQueryKeys: () => [
      QUERY_KEYS.currentAffairs.all,
      QUERY_KEYS.currentAffairs.months,
    ],
  },
  [REALTIME_EVENTS.NOTIFICATION_CREATED]: {
    scope: 'user',
    requiredFields: ['id', 'title', 'created_at'],
    getQueryKeys: () => [
      QUERY_KEYS.notifications.all,
      QUERY_KEYS.notifications.unreadCount,
    ],
  },
  [REALTIME_EVENTS.USER_PROGRESS_UPDATED]: {
    scope: 'user',
    requiredFields: ['user_id', 'updated_at'],
    getQueryKeys: () => [
      QUERY_KEYS.dashboard.summary,
      QUERY_KEYS.dashboard.analytics(),
      QUERY_KEYS.dashboard.activity(),
      QUERY_KEYS.dashboard.progress,
      QUERY_KEYS.dashboard.achievements,
    ],
  },
  [REALTIME_EVENTS.SYSTEM_ANNOUNCEMENT_CREATED]: {
    scope: 'public',
    requiredFields: ['id', 'title', 'severity', 'created_at'],
    getQueryKeys: () => [
      QUERY_KEYS.announcements.all,
      QUERY_KEYS.notifications.all,
    ],
  },
}

export function isKnownRealtimeEvent(eventType) {
  return Object.prototype.hasOwnProperty.call(EVENT_DEFINITIONS, eventType)
}

export function getInvalidationKeysForEvent(eventType, payload = {}) {
  const def = EVENT_DEFINITIONS[eventType]
  if (!def) return []
  return def.getQueryKeys(payload)
}

/**
 * Lightweight envelope validator to guard against malformed WebSocket frames.
 */
export function validateEventEnvelope(rawMessage) {
  if (!rawMessage || typeof rawMessage !== 'object') {
    return { valid: false, reason: 'Envelope must be a JSON object.' }
  }
  const { type, payload } = rawMessage
  if (!type || typeof type !== 'string') {
    return { valid: false, reason: 'Missing string event "type".' }
  }
  if (!isKnownRealtimeEvent(type)) {
    return { valid: false, reason: `Unknown event type: ${type}` }
  }
  if (payload !== undefined && (payload === null || typeof payload !== 'object')) {
    return { valid: false, reason: 'Event "payload" must be an object.' }
  }
  return { valid: true, type, payload: payload || {}, timestamp: rawMessage.timestamp || new Date().toISOString() }
}
