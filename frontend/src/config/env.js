/**
 * Centralized frontend environment and application configuration.
 * Only non-sensitive public values prefixed with VITE_ may be read here.
 */
const DEFAULT_API_BASE_URL = 'http://127.0.0.1:8000/api/v1'
const DEFAULT_WS_BASE_URL = 'ws://127.0.0.1:8000/ws/updates/'

const parseBoolean = (value, fallback = false) => {
  if (typeof value === 'boolean') return value
  if (typeof value !== 'string') return fallback
  return value.trim().toLowerCase() === 'true'
}

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {}

export const APP_CONFIG = {
  name: 'KNOVEXA',
  tagline: 'Ignite the Mind. Shape the Future.',
  apiBaseUrl: (env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, ''),
  wsBaseUrl: env.VITE_WS_BASE_URL || DEFAULT_WS_BASE_URL,
  realtimeEnabled: parseBoolean(env.VITE_REALTIME_ENABLED, false),
  realtimePollIntervalMs: parsePositiveInt(env.VITE_REALTIME_POLL_INTERVAL_MS, 60000),
  environment: env.MODE || 'development',
  isDev: Boolean(env.DEV),
}
