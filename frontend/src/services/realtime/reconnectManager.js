/**
 * Exponential backoff reconnection scheduler with bounded retry count.
 * Guarantees deterministic cleanup so dangling timers never leak across unmounts.
 */
export class ReconnectManager {
  constructor({
    maxAttempts = 5,
    baseDelayMs = 1000,
    maxDelayMs = 30000,
    multiplier = 2,
    setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimer = (id) => clearTimeout(id),
  } = {}) {
    this.maxAttempts = maxAttempts
    this.baseDelayMs = baseDelayMs
    this.maxDelayMs = maxDelayMs
    this.multiplier = multiplier
    this.setTimer = setTimer
    this.clearTimer = clearTimer
    this.attempt = 0
    this.timerId = null
  }

  getNextDelayMs() {
    const raw = this.baseDelayMs * Math.pow(this.multiplier, this.attempt)
    return Math.min(raw, this.maxDelayMs)
  }

  canRetry() {
    return this.attempt < this.maxAttempts
  }

  schedule(callback) {
    this.cancel()
    if (!this.canRetry()) {
      return { scheduled: false, attempt: this.attempt, delayMs: null }
    }
    const delayMs = this.getNextDelayMs()
    this.attempt += 1
    const currentAttempt = this.attempt
    this.timerId = this.setTimer(() => {
      this.timerId = null
      callback(currentAttempt)
    }, delayMs)
    return { scheduled: true, attempt: currentAttempt, delayMs }
  }

  reset() {
    this.cancel()
    this.attempt = 0
  }

  cancel() {
    if (this.timerId !== null) {
      this.clearTimer(this.timerId)
      this.timerId = null
    }
  }
}
