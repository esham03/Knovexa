import axios from 'axios'
import { APP_CONFIG } from '../config/env'
import { normalizeApiError } from '../utils/apiError'

/**
 * In-memory access token getter & single-flight refresh handler registered by AuthProvider.
 * Refresh token travels strictly in an HttpOnly cookie — never in localStorage or logs.
 */
let accessTokenGetter = () => null
let tokenRefreshHandler = null
let unauthorizedHandler = () => {}
let refreshPromise = null

export function configureApiAuth({ getAccessToken, refreshAccessToken, onUnauthorized }) {
  if (typeof getAccessToken === 'function') accessTokenGetter = getAccessToken
  if (typeof refreshAccessToken === 'function') tokenRefreshHandler = refreshAccessToken
  if (typeof onUnauthorized === 'function') unauthorizedHandler = onUnauthorized
}

const SKIP_REFRESH_PATHS = [
  '/auth/login/',
  '/auth/register/',
  '/auth/token/refresh/',
  '/auth/logout/',
  '/auth/password/reset/',
]

const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = accessTokenGetter()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(normalizeApiError(error)),
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config
    const status = error?.response?.status
    const url = original?.url || ''
    const shouldSkip = SKIP_REFRESH_PATHS.some((p) => url.includes(p))

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !shouldSkip &&
      tokenRefreshHandler
    ) {
      original._retry = true
      try {
        if (!refreshPromise) {
          refreshPromise = tokenRefreshHandler().finally(() => {
            refreshPromise = null
          })
        }
        const nextToken = await refreshPromise
        if (nextToken) {
          original.headers = original.headers || {}
          original.headers.Authorization = `Bearer ${nextToken}`
          return apiClient(original)
        }
      } catch {
        unauthorizedHandler()
      }
    }

    const normalized = normalizeApiError(error)
    if (normalized.status === 401 && !shouldSkip) {
      unauthorizedHandler(normalized)
    }
    return Promise.reject(normalized)
  },
)

export default apiClient
