import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/forms/Input'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { authService } from '../../services/authService'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authService.requestPasswordReset({ email })
      setSubmitted(true)
    } catch (err) {
      setError(err?.message || 'Unable to process request right now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <PageHeader
        eyebrow="Account Recovery"
        title="Forgot Password"
        description="Enter your registered email to receive a password reset link."
      />
      <GlassCard className="p-6 sm:p-7">
        {submitted ? (
          <div className="space-y-4 text-sm text-[var(--ks-text-secondary)]">
            <p className="font-medium text-[var(--ks-text)]">
              If an account exists for that email, a reset link has been generated.
            </p>
            <p className="text-xs text-[var(--ks-text-muted)]">
              In local development, reset links print to the Django server console until an email provider (`UD-005`) is configured.
            </p>
            <Link to={ROUTES.LOGIN} className="inline-block">
              <Button variant="outline" size="sm">Back to Login</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error}
              placeholder="you@example.com"
            />
            <Button type="submit" isLoading={loading} className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}
      </GlassCard>
    </div>
  )
}
