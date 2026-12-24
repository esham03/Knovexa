import { sanitizeWebSocketUrl } from './realtimeConfig.js'

const READY_STATE = {
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3,
}

/**
 * Thin, injectable WebSocket wrapper that prevents duplicate active sockets,
 * strips sensitive query params from URLs, and normalizes lifecycle callbacks.
 *
 * Authentication Note (Future Django Channels Integration):
 * Authenticate using HttpOnly session/refresh cookies or a first-frame auth
 * handshake message — NEVER pass JWT access tokens in the WebSocket URL query string.
 */
export class WebSocketClient {
  constructor({
    webSocketFactory = (url) => new WebSocket(url),
    onOpen = () => {},
    onMessage = () => {},
    onError = () => {},
    onClose = () => {},
  } = {}) {
    this.webSocketFactory = webSocketFactory
    this.onOpen = onOpen
    this.onMessage = onMessage
    this.onError = onError
    this.onClose = onClose
    this.socket = null
    this.activeUrl = ''
    this.intentionalClose = false
  }

  isOpenOrConnecting() {
    if (!this.socket) return false
    return (
      this.socket.readyState === READY_STATE.CONNECTING ||
      this.socket.readyState === READY_STATE.OPEN
    )
  }

  connect(rawUrl) {
    const safeUrl = sanitizeWebSocketUrl(rawUrl)
    if (!safeUrl) {
      this.onError(new Error('WebSocket URL is missing or invalid.'))
      return false
    }

    // Prevent duplicate connections to the same endpoint
    if (this.isOpenOrConnecting()) {
      return false
    }

    this.intentionalClose = false
    this.activeUrl = safeUrl

    try {
      const socket = this.webSocketFactory(safeUrl)
      this.socket = socket

      socket.onopen = () => {
        if (this.socket !== socket) return
        this.onOpen()
      }

      socket.onmessage = (event) => {
        if (this.socket !== socket) return
        try {
          const parsed = JSON.parse(event.data)
          this.onMessage(parsed)
        } catch {
          this.onError(new Error('Received malformed non-JSON WebSocket frame.'))
        }
      }

      socket.onerror = () => {
        if (this.socket !== socket) return
        this.onError(new Error('WebSocket connection error.'))
      }

      socket.onclose = (event) => {
        if (this.socket !== socket) return
        this.socket = null
        this.onClose({
          code: event?.code ?? 1006,
          reason: event?.reason ?? '',
          wasClean: Boolean(event?.wasClean),
          intentional: this.intentionalClose,
        })
      }

      return true
    } catch (error) {
      this.socket = null
      this.onError(error instanceof Error ? error : new Error('Failed to open WebSocket.'))
      return false
    }
  }

  /**
   * Sends non-privileged JSON client frames only (e.g., future subscription/ack messages).
   */
  send(data) {
    if (!this.socket || this.socket.readyState !== READY_STATE.OPEN) {
      return false
    }
    try {
      this.socket.send(JSON.stringify(data))
      return true
    } catch {
      return false
    }
  }

  disconnect(code = 1000, reason = 'Client disconnecting') {
    this.intentionalClose = true
    if (!this.socket) return
    const socket = this.socket
    this.socket = null
    try {
      socket.onopen = null
      socket.onmessage = null
      socket.onerror = null
      socket.onclose = null
      socket.close(code, reason)
    } catch {
      // Ignore already-closed socket errors during cleanup
    }
  }
}
