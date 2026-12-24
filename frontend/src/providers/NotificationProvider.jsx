import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { NotificationContext, RealtimeContext } from '../contexts'
import { REALTIME_EVENTS } from '../services/realtime'

/**
 * In-memory notification state foundation wired to LiveUpdateOrchestrator events.
 * Does NOT invent fake persistent notifications.
 */
export function NotificationProvider({ children }) {
  const realtime = useContext(RealtimeContext)
  const [notifications, setNotifications] = useState([])
  const [isLoading] = useState(false)

  useEffect(() => {
    const orchestrator = realtime?.orchestrator
    if (!orchestrator) return undefined

    const handleNotification = (event) => {
      const { payload, timestamp } = event
      setNotifications((prev) => [
        {
          id: payload.id || `rt-${Date.now()}`,
          title: payload.title || 'New update',
          message: payload.message || '',
          severity: payload.severity || 'info',
          read: false,
          createdAt: payload.created_at || timestamp,
        },
        ...prev,
      ])
    }

    const unsubNotif = orchestrator.subscribe(
      REALTIME_EVENTS.NOTIFICATION_CREATED,
      handleNotification,
    )
    const unsubAnnouncement = orchestrator.subscribe(
      REALTIME_EVENTS.SYSTEM_ANNOUNCEMENT_CREATED,
      handleNotification,
    )

    return () => {
      unsubNotif()
      unsubAnnouncement()
    }
  }, [realtime?.orchestrator])

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const unreadCount = useMemo(
    () => notifications.reduce((count, item) => (item.read ? count : count + 1), 0),
    [notifications],
  )

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      isLoading,
      markAsRead,
      markAllAsRead,
      clearAll,
    }),
    [notifications, unreadCount, isLoading, markAsRead, markAllAsRead, clearAll],
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}
