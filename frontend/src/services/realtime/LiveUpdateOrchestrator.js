import {
  getInvalidationKeysForEvent,
  validateEventEnvelope,
} from './eventRegistry.js'
import { createRealtimeConfig, REALTIME_STATUS } from './realtimeConfig.js'
import { ReconnectManager } from './reconnectManager.js'
import { WebSocketClient } from './WebSocketClient.js'

/**
 * Centralized coordinator for KNOVEXA real-time updates (optional WebSocket contract).
 * Handles WebSocket lifecycle, duplicate prevention, exponential backoff, event dispatch,
 * TanStack Query invalidation, offline awareness, and graceful fallback polling.
 */
export class LiveUpdateOrchestrator {
  constructor({
    config = {},
    queryClient = null,
    webSocketFactory = undefined,
    setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimer = (id) => clearTimeout(id),
    setIntervalFn = (fn, ms) => setInterval(fn, ms),
    clearIntervalFn = (id) => clearInterval(id),
    isOnline = () =>
      typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
        ? navigator.onLine
        : true,
  } = {}) {
    this.config = createRealtimeConfig(config)
    this.queryClient = queryClient
    this.setIntervalFn = setIntervalFn
    this.clearIntervalFn = clearIntervalFn
    this.isOnline = isOnline

    this.status = REALTIME_STATUS.IDLE
    this.lastError = null
    this.lastEventAt = null
    this.isAuthenticated = false
    this.pollingTimerId = null
    this.listeners = new Map()
    this.statusListeners = new Set()
    this.pollCallbacks = new Set()

    this.reconnectManager = new ReconnectManager({
      maxAttempts: this.config.maxReconnectAttempts,
      baseDelayMs: this.config.baseReconnectDelayMs,
      maxDelayMs: this.config.maxReconnectDelayMs,
      multiplier: this.config.backoffMultiplier,
      setTimer,
      clearTimer,
    })

    this.wsClient = new WebSocketClient({
      webSocketFactory,
      onOpen: () => this.handleOpen(),
      onMessage: (raw) => this.handleIncomingMessage(raw),
      onError: (err) => this.handleError(err),
      onClose: (details) => this.handleClose(details),
    })

    this.handleBrowserOnline = () => this.onNetworkChange(true)
    this.handleBrowserOffline = () => this.onNetworkChange(false)
    this.networkListenersAttached = false
  }

  getState() {
    return {
      status: this.status,
      isConnected: this.status === REALTIME_STATUS.CONNECTED,
      isPolling: this.pollingTimerId !== null,
      reconnectAttempt: this.reconnectManager.attempt,
      maxReconnectAttempts: this.config.maxReconnectAttempts,
      lastError: this.lastError,
      lastEventAt: this.lastEventAt,
      realtimeEnabled: this.config.enabled,
      isAuthenticated: this.isAuthenticated,
    }
  }

  setQueryClient(queryClient) {
    this.queryClient = queryClient
  }

  /**
   * Tracks auth context cleanly without storing or logging raw JWT strings.
   */
  setAuthState(isAuthenticated) {
    this.isAuthenticated = Boolean(isAuthenticated)
    this.emitStatus()
  }

  subscribeStatus(listener) {
    this.statusListeners.add(listener)
    listener(this.getState())
    return () => {
      this.statusListeners.delete(listener)
    }
  }

  subscribe(eventType, listener) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set())
    }
    this.listeners.get(eventType).add(listener)
    return () => {
      const set = this.listeners.get(eventType)
      if (!set) return
      set.delete(listener)
      if (set.size === 0) {
        this.listeners.delete(eventType)
      }
    }
  }

  registerFallbackPoller(callback) {
    this.pollCallbacks.add(callback)
    return () => {
      this.pollCallbacks.delete(callback)
    }
  }

  emitStatus() {
    const snapshot = this.getState()
    for (const listener of this.statusListeners) {
      listener(snapshot)
    }
  }

  setStatus(nextStatus, error = null) {
    this.status = nextStatus
    this.lastError = error ? error.message || String(error) : null
    this.emitStatus()
  }

  attachNetworkListeners() {
    if (this.networkListenersAttached || typeof window === 'undefined') return
    window.addEventListener('online', this.handleBrowserOnline)
    window.addEventListener('offline', this.handleBrowserOffline)
    this.networkListenersAttached = true
  }

  detachNetworkListeners() {
    if (!this.networkListenersAttached || typeof window === 'undefined') return
    window.removeEventListener('online', this.handleBrowserOnline)
    window.removeEventListener('offline', this.handleBrowserOffline)
    this.networkListenersAttached = false
  }

  connect() {
    this.attachNetworkListeners()

    if (!this.isOnline()) {
      this.stopPolling()
      this.setStatus(REALTIME_STATUS.OFFLINE)
      return false
    }

    // Backend WebSocket service is disabled by default in Phase 4
    if (!this.config.enabled) {
      this.startPolling()
      this.setStatus(REALTIME_STATUS.FALLBACK_POLLING)
      return false
    }

    if (this.wsClient.isOpenOrConnecting()) {
      return false
    }

    this.stopPolling()
    this.setStatus(
      this.reconnectManager.attempt > 0
        ? REALTIME_STATUS.RECONNECTING
        : REALTIME_STATUS.CONNECTING,
    )
    return this.wsClient.connect(this.config.wsUrl)
  }

  disconnect() {
    this.reconnectManager.cancel()
    this.stopPolling()
    this.wsClient.disconnect()
    this.detachNetworkListeners()
    this.setStatus(REALTIME_STATUS.DISCONNECTED)
  }

  handleOpen() {
    this.reconnectManager.reset()
    this.stopPolling()
    this.setStatus(REALTIME_STATUS.CONNECTED)
  }

  handleError(error) {
    this.lastError = error?.message || 'Realtime connection error.'
    this.emitStatus()
  }

  handleClose(details) {
    if (details?.intentional) {
      return
    }

    if (!this.isOnline()) {
      this.setStatus(REALTIME_STATUS.OFFLINE)
      return
    }

    const scheduled = this.reconnectManager.schedule(() => {
      this.connect()
    })

    if (scheduled.scheduled) {
      this.setStatus(REALTIME_STATUS.RECONNECTING)
    } else {
      // Max retries exhausted — transition gracefully to fallback polling
      this.startPolling()
      this.setStatus(REALTIME_STATUS.FALLBACK_POLLING)
    }
  }

  onNetworkChange(online) {
    if (!online) {
      this.reconnectManager.cancel()
      this.stopPolling()
      this.wsClient.disconnect()
      this.setStatus(REALTIME_STATUS.OFFLINE)
      return
    }
    this.reconnectManager.reset()
    this.connect()
  }

  startPolling() {
    if (this.pollingTimerId !== null) return
    this.pollingTimerId = this.setIntervalFn(() => {
      if (!this.isOnline()) return
      for (const callback of this.pollCallbacks) {
        callback()
      }
      if (this.queryClient) {
        this.queryClient.invalidateQueries({ queryKey: ['notifications'] })
      }
    }, this.config.pollIntervalMs)
  }

  stopPolling() {
    if (this.pollingTimerId !== null) {
      this.clearIntervalFn(this.pollingTimerId)
      this.pollingTimerId = null
    }
  }

  handleIncomingMessage(rawMessage) {
    const validated = validateEventEnvelope(rawMessage)
    if (!validated.valid) {
      return { dispatched: false, reason: validated.reason }
    }

    this.lastEventAt = validated.timestamp
    const eventObject = {
      type: validated.type,
      payload: validated.payload,
      timestamp: validated.timestamp,
    }

    // 1. Invalidate matching TanStack Query keys
    const keysToInvalidate = getInvalidationKeysForEvent(validated.type, validated.payload)
    if (this.queryClient && keysToInvalidate.length > 0) {
      for (const queryKey of keysToInvalidate) {
        this.queryClient.invalidateQueries({ queryKey })
      }
    }

    // 2. Notify specific event subscribers + wildcard '*' subscribers
    const specific = this.listeners.get(validated.type)
    let notified = 0
    if (specific) {
      for (const listener of specific) {
        listener(eventObject)
        notified += 1
      }
    }
    const wildcard = this.listeners.get('*')
    if (wildcard) {
      for (const listener of wildcard) {
        listener(eventObject)
        notified += 1
      }
    }

    this.emitStatus()
    return {
      dispatched: true,
      notified,
      invalidatedKeys: keysToInvalidate,
      event: eventObject,
    }
  }

  /**
   * Strictly for local development / unit testing before Django Channels is deployed.
   */
  emitLocalDevEvent(eventType, payload = {}) {
    if (!this.config.allowDevLocalEvents) {
      return { dispatched: false, reason: 'Local dev events are disabled.' }
    }
    return this.handleIncomingMessage({
      type: eventType,
      payload,
      timestamp: new Date().toISOString(),
    })
  }

  destroy() {
    this.disconnect()
    this.listeners.clear()
    this.statusListeners.clear()
    this.pollCallbacks.clear()
  }
}
