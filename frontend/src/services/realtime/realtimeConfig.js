/**
 * Default configuration constants for KnowSphere's Live Update Orchestrator.
 * Runtime values are passed from APP_CONFIG (never hardcoded production URLs).
 */
export const REALTIME_STATUS = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  RECONNECTING: 'reconnecting',
  FALLBACK_POLLING: 'fallback_polling',
  OFFLINE: 'offline',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
}

export const DEFAULT_REALTIME_CONFIG = {
  enabled: false,
  wsUrl: 'ws://127.0.0.1:8000/ws/updates/',
  maxReconnectAttempts: 5,
  baseReconnectDelayMs: 1000,
  maxReconnectDelayMs: 30000,
  backoffMultiplier: 2,
  pollIntervalMs: 60000,
  allowDevLocalEvents: false,
}

/**
 * Normalizes a WebSocket URL and strips any accidental sensitive query parameters
 * (such as token / access / jwt) so secrets are never exposed in URLs or logs.
 */
export function sanitizeWebSocketUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return ''
  try {
    const url = new URL(rawUrl)
    for (const sensitiveKey of ['token', 'access', 'access_token', 'jwt', 'auth']) {
      if (url.searchParams.has(sensitiveKey)) {
        url.searchParams.delete(sensitiveKey)
      }
    }
    return url.toString()
  } catch {
    return rawUrl.split('?')[0]
  }
}

export function createRealtimeConfig(overrides = {}) {
  return {
    ...DEFAULT_REALTIME_CONFIG,
    ...overrides,
    wsUrl: sanitizeWebSocketUrl(overrides.wsUrl ?? DEFAULT_REALTIME_CONFIG.wsUrl),
  }
}
