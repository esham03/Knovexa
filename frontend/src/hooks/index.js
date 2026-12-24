import { useContext, useEffect } from 'react'
import {
  AuthContext,
  NotificationContext,
  RealtimeContext,
  ThemeContext,
  ToastContext,
} from '../contexts'

function requireContext(ctx, hookName, providerName) {
  if (!ctx) {
    throw new Error(`${hookName} must be used within ${providerName}.`)
  }
  return ctx
}

export const useTheme = () =>
  requireContext(useContext(ThemeContext), 'useTheme', 'ThemeProvider')

export const useAuth = () =>
  requireContext(useContext(AuthContext), 'useAuth', 'AuthProvider')

export const useNotifications = () =>
  requireContext(
    useContext(NotificationContext),
    'useNotifications',
    'NotificationProvider',
  )

export const useToast = () =>
  requireContext(useContext(ToastContext), 'useToast', 'ToastProvider')

export const useRealtime = () =>
  requireContext(useContext(RealtimeContext), 'useRealtime', 'RealtimeProvider')

/**
 * Convenience hook to subscribe a component to a specific real-time event
 * with automatic cleanup on unmount.
 */
export function useLiveUpdates(eventType, handler) {
  const { orchestrator } = useRealtime()

  useEffect(() => {
    if (!orchestrator || !eventType || typeof handler !== 'function') return undefined
    return orchestrator.subscribe(eventType, handler)
  }, [orchestrator, eventType, handler])
}
