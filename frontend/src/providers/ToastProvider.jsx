import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ToastContext } from '../contexts'

let nextToastId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const addToast = useCallback(
    ({ title, message, variant = 'info', duration = 3500 }) => {
      const id = nextToastId++
      const toast = { id, title, message, variant }
      setToasts((prev) => [...prev.slice(-3), toast])

      if (variant !== 'error' && duration > 0) {
        const timer = setTimeout(() => dismissToast(id), duration)
        timersRef.current.set(id, timer)
      }
      return id
    },
    [dismissToast],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers.values()) clearTimeout(timer)
      timers.clear()
    }
  }, [])

  const value = useMemo(
    () => ({ toasts, addToast, dismissToast }),
    [toasts, addToast, dismissToast],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}
