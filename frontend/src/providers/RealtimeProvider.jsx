import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { APP_CONFIG } from '../config/env'
import { AuthContext, RealtimeContext } from '../contexts'
import { LiveUpdateOrchestrator } from '../services/realtime'
import { useContext } from 'react'

/**
 * Owns a single LiveUpdateOrchestrator instance synchronized with TanStack Query
 * and authentication state. Cleans up sockets/timers cleanly on unmount.
 */
export function RealtimeProvider({ children }) {
  const queryClient = useQueryClient()
  const auth = useContext(AuthContext)

  const [orchestrator] = useState(
    () =>
      new LiveUpdateOrchestrator({
        config: {
          enabled: APP_CONFIG.realtimeEnabled,
          wsUrl: APP_CONFIG.wsBaseUrl,
          pollIntervalMs: APP_CONFIG.realtimePollIntervalMs,
          allowDevLocalEvents: APP_CONFIG.isDev,
        },
        queryClient,
      }),
  )

  const [state, setState] = useState(() => orchestrator.getState())

  useEffect(() => {
    orchestrator.setQueryClient(queryClient)
  }, [orchestrator, queryClient])

  useEffect(() => {
    orchestrator.setAuthState(Boolean(auth?.isAuthenticated))
  }, [orchestrator, auth?.isAuthenticated])

  useEffect(() => {
    const unsubscribe = orchestrator.subscribeStatus(setState)
    orchestrator.connect()
    return () => {
      unsubscribe()
      orchestrator.disconnect()
    }
  }, [orchestrator])

  const value = useMemo(
    () => ({
      orchestrator,
      ...state,
    }),
    [orchestrator, state],
  )

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
}
