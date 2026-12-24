import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  LiveUpdateOrchestrator,
  REALTIME_EVENTS,
  REALTIME_STATUS,
  ReconnectManager,
  sanitizeWebSocketUrl,
  validateEventEnvelope,
} from '../services/realtime/index.js'
import { normalizeApiError } from '../utils/apiError.js'

class FakeWebSocket {
  static instances = []

  constructor(url) {
    this.url = url
    this.readyState = 0 // CONNECTING
    this.onopen = null
    this.onmessage = null
    this.onerror = null
    this.onclose = null
    this.sent = []
    this.closed = false
    FakeWebSocket.instances.push(this)
  }

  open() {
    this.readyState = 1
    this.onopen?.()
  }

  receive(obj) {
    this.onmessage?.({ data: JSON.stringify(obj) })
  }

  fail() {
    this.onerror?.(new Error('boom'))
  }

  drop(code = 1006) {
    this.readyState = 3
    this.onclose?.({ code, wasClean: false })
  }

  send(data) {
    this.sent.push(data)
  }

  close() {
    this.closed = true
    this.readyState = 3
  }
}

describe('sanitizeWebSocketUrl', () => {
  it('strips sensitive JWT query params from WebSocket URLs', () => {
    const cleaned = sanitizeWebSocketUrl(
      'wss://api.knowsphere.example/ws/updates/?token=secret&access=abc&jwt=xyz&v=1',
    )
    assert.equal(cleaned, 'wss://api.knowsphere.example/ws/updates/?v=1')
    assert.ok(!cleaned.includes('secret'))
    assert.ok(!cleaned.includes('jwt'))
  })
})

describe('ReconnectManager', () => {
  it('uses exponential backoff capped at maxDelayMs and stops at maxAttempts', () => {
    const scheduled = []
    const mgr = new ReconnectManager({
      maxAttempts: 3,
      baseDelayMs: 1000,
      maxDelayMs: 3000,
      multiplier: 2,
      setTimer: (fn, ms) => {
        scheduled.push(ms)
        return scheduled.length
      },
      clearTimer: () => {},
    })

    const r1 = mgr.schedule(() => {})
    const r2 = mgr.schedule(() => {})
    const r3 = mgr.schedule(() => {})
    const r4 = mgr.schedule(() => {})

    assert.deepEqual([r1.delayMs, r2.delayMs, r3.delayMs], [1000, 2000, 3000])
    assert.equal(r4.scheduled, false)
  })
})

describe('validateEventEnvelope', () => {
  it('accepts known events and rejects unknown or malformed envelopes', () => {
    assert.equal(validateEventEnvelope(null).valid, false)
    assert.equal(validateEventEnvelope({ type: 'hack.admin.promote' }).valid, false)
    const ok = validateEventEnvelope({
      type: REALTIME_EVENTS.ARTICLE_PUBLISHED,
      payload: { id: 1, slug: 'test-article' },
    })
    assert.equal(ok.valid, true)
    assert.equal(ok.type, REALTIME_EVENTS.ARTICLE_PUBLISHED)
  })
})

describe('LiveUpdateOrchestrator', () => {
  it('prevents duplicate WebSocket connections', () => {
    FakeWebSocket.instances = []
    const orch = new LiveUpdateOrchestrator({
      config: { enabled: true, wsUrl: 'ws://127.0.0.1:8000/ws/updates/' },
      webSocketFactory: (url) => new FakeWebSocket(url),
    })

    assert.equal(orch.connect(), true)
    assert.equal(orch.connect(), false)
    assert.equal(FakeWebSocket.instances.length, 1)
    orch.destroy()
  })

  it('dispatches valid events, invalidates TanStack Query keys, and cleans up subscribers', () => {
    FakeWebSocket.instances = []
    const invalidated = []
    const queryClient = {
      invalidateQueries: ({ queryKey }) => invalidated.push(queryKey),
    }
    const orch = new LiveUpdateOrchestrator({
      config: { enabled: true, wsUrl: 'ws://127.0.0.1:8000/ws/updates/' },
      queryClient,
      webSocketFactory: (url) => new FakeWebSocket(url),
    })

    const received = []
    const unsub = orch.subscribe(REALTIME_EVENTS.ARTICLE_PUBLISHED, (evt) =>
      received.push(evt),
    )

    orch.connect()
    const socket = FakeWebSocket.instances[0]
    socket.open()
    assert.equal(orch.getState().status, REALTIME_STATUS.CONNECTED)

    socket.receive({
      type: REALTIME_EVENTS.ARTICLE_PUBLISHED,
      payload: { id: 42, slug: 'indian-polity-intro', title: 'Polity Intro' },
    })

    assert.equal(received.length, 1)
    assert.ok(invalidated.some((k) => k[0] === 'articles' && k.length === 1))
    assert.ok(invalidated.some((k) => k[0] === 'articles' && k[2] === 'indian-polity-intro'))

    unsub()
    socket.receive({
      type: REALTIME_EVENTS.ARTICLE_PUBLISHED,
      payload: { id: 43, slug: 'second' },
    })
    assert.equal(received.length, 1)
    orch.destroy()
  })

  it('falls back to polling after max reconnect attempts fail', () => {
    FakeWebSocket.instances = []
    const timers = []
    let pollCalls = 0
    let intervalFn = null
    let intervalCleared = false

    const orch = new LiveUpdateOrchestrator({
      config: {
        enabled: true,
        wsUrl: 'ws://127.0.0.1:8000/ws/updates/',
        maxReconnectAttempts: 2,
        baseReconnectDelayMs: 100,
      },
      webSocketFactory: (url) => new FakeWebSocket(url),
      setTimer: (fn) => {
        timers.push(fn)
        return timers.length
      },
      clearTimer: () => {},
      setIntervalFn: (fn) => {
        intervalFn = fn
        return 99
      },
      clearIntervalFn: () => {
        intervalCleared = true
      },
    })

    orch.registerFallbackPoller(() => {
      pollCalls += 1
    })

    orch.connect()
    FakeWebSocket.instances[0].fail()
    FakeWebSocket.instances[0].drop()
    assert.equal(orch.getState().status, REALTIME_STATUS.RECONNECTING)

    timers.shift()() // attempt 1
    FakeWebSocket.instances[1].drop()
    assert.equal(orch.getState().status, REALTIME_STATUS.RECONNECTING)

    timers.shift()() // attempt 2
    FakeWebSocket.instances[2].drop()
    assert.equal(orch.getState().status, REALTIME_STATUS.FALLBACK_POLLING)
    assert.equal(typeof intervalFn, 'function')

    intervalFn()
    assert.equal(pollCalls, 1)

    orch.destroy()
    assert.equal(intervalCleared, true)
  })

  it('handles offline transitions and gates dev local events', () => {
    let online = false
    const orch = new LiveUpdateOrchestrator({
      config: { enabled: true, allowDevLocalEvents: false },
      isOnline: () => online,
    })

    assert.equal(orch.connect(), false)
    assert.equal(orch.getState().status, REALTIME_STATUS.OFFLINE)

    const blocked = orch.emitLocalDevEvent(REALTIME_EVENTS.QUIZ_PUBLISHED, { id: 1 })
    assert.equal(blocked.dispatched, false)

    const devOrch = new LiveUpdateOrchestrator({
      config: { enabled: false, allowDevLocalEvents: true },
    })
    const emitted = devOrch.emitLocalDevEvent(REALTIME_EVENTS.NOTIFICATION_CREATED, {
      id: 'n1',
      title: 'Test',
    })
    assert.equal(emitted.dispatched, true)
    assert.equal(emitted.invalidatedKeys.length, 2)
    orch.destroy()
    devOrch.destroy()
  })

  it('uses fallback polling immediately when realtimeEnabled is false', () => {
    let started = false
    const orch = new LiveUpdateOrchestrator({
      config: { enabled: false },
      setIntervalFn: () => {
        started = true
        return 7
      },
      clearIntervalFn: () => {},
    })
    assert.equal(orch.connect(), false)
    assert.equal(orch.getState().status, REALTIME_STATUS.FALLBACK_POLLING)
    assert.equal(started, true)
    orch.destroy()
  })
})

describe('normalizeApiError', () => {
  it('normalizes backend error envelope and network failures', () => {
    const serverErr = normalizeApiError({
      response: {
        status: 400,
        data: { error: { code: 'VALIDATION_ERROR', message: 'Invalid field', details: { email: ['Taken'] } } },
      },
    })
    assert.equal(serverErr.status, 400)
    assert.equal(serverErr.code, 'VALIDATION_ERROR')
    assert.equal(serverErr.message, 'Invalid field')

    const netErr = normalizeApiError({ code: 'ECONNABORTED' })
    assert.equal(netErr.isNetworkError, true)
    assert.equal(netErr.code, 'TIMEOUT')
  })
})
