import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { configureApiAuth } from '../api/client'
import { AuthContext } from '../contexts'
import { authService } from '../services/authService'

let initialRefreshPromise = null

/**
 * Real JWT auth session provider (Phases 8+).
 * Access token lives strictly in memory; refresh token rides inside an HttpOnly cookie.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isInitializing, setIsInitializing] = useState(() => {
    try {
      return window.localStorage.getItem('ks_has_session') === '1'
    } catch {
      return false
    }
  })
  const accessTokenRef = useRef(null)

  const clearSession = useCallback(() => {
    accessTokenRef.current = null
    setUser(null)
    try {
      window.localStorage.removeItem('ks_has_session')
    } catch {
      // ignore storage errors
    }
  }, [])

  const setSession = useCallback(({ accessToken = null, nextUser = null } = {}) => {
    accessTokenRef.current = accessToken
    setUser(nextUser)
    try {
      window.localStorage.setItem('ks_has_session', '1')
    } catch {
      // ignore storage errors
    }
  }, [])

  const refreshAccessToken = useCallback(async () => {
    const data = await authService.refresh()
    accessTokenRef.current = data.access
    if (data.user) setUser(data.user)
    return data.access
  }, [])

  useEffect(() => {
    configureApiAuth({
      getAccessToken: () => accessTokenRef.current,
      refreshAccessToken,
      onUnauthorized: () => {
        clearSession()
      },
    })
  }, [clearSession, refreshAccessToken])

  // Silent session restoration via HttpOnly refresh cookie (deduplicated across StrictMode double-mount)
  useEffect(() => {
    let hasSessionHint = false
    try {
      hasSessionHint = window.localStorage.getItem('ks_has_session') === '1'
    } catch {
      hasSessionHint = false
    }
    if (!hasSessionHint) return undefined
    let active = true
    if (!initialRefreshPromise) {
      initialRefreshPromise = authService.refresh().finally(() => {
        initialRefreshPromise = null
      })
    }
    initialRefreshPromise
      .then((data) => {
        if (!active) return
        accessTokenRef.current = data.access
        setUser(data.user || null)
      })
      .catch(() => {
        if (!active) return
        clearSession()
      })
      .finally(() => {
        if (active) setIsInitializing(false)
      })
    return () => {
      active = false
    }
  }, [clearSession])

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials)
      setSession({ accessToken: data.access, nextUser: data.user })
      return data.user
    },
    [setSession],
  )

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload)
      setSession({ accessToken: data.access, nextUser: data.user })
      return data.user
    },
    [setSession],
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      clearSession()
    }
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    const me = await authService.getMe()
    setUser(me)
    return me
  }, [])

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(user),
      isInitializing,
      setSession,
      clearSession,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isInitializing, setSession, clearSession, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
