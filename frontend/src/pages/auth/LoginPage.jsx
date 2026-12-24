import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/forms/Input'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { useAuth, useToast } from '../../hooks'

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your email or username.'),
  password: z.string().min(1, 'Enter your password.'),
})

export default function LoginPage() {
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || ROUTES.DASHBOARD

  const [form, setForm] = useState({ identifier: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const parsed = loginSchema.safeParse(form)
    if (!parsed.success) {
      const fieldErrors = {}
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0]] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const user = await login(parsed.data)
      addToast({ variant: 'success', title: `Welcome back, ${user.full_name}!` })
      navigate(from, { replace: true })
    } catch (err) {
      setServerError(err?.message || 'Invalid credentials. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <PageHeader
        eyebrow="Welcome Back"
        title="Log in to KnowSphere"
        description="Sign in to attempt full quizzes, save bookmarks, and track your learning streaks."
      />
      <GlassCard className="p-6 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email or Username"
            name="identifier"
            autoComplete="username"
            value={form.identifier}
            onChange={(e) => setForm((p) => ({ ...p, identifier: e.target.value }))}
            error={errors.identifier}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            error={errors.password}
            placeholder="Enter your password"
          />

          <div className="flex justify-end">
            <Link to={ROUTES.FORGOT_PASSWORD} className="text-xs font-semibold text-secondary hover:underline">
              Forgot password?
            </Link>
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-error/25 bg-error-soft/75 px-3 py-2 text-xs font-medium text-[#7f1d1d]"
            >
              {serverError}
            </p>
          )}

          <Button type="submit" isLoading={submitting} className="w-full" size="lg">
            Log In
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[var(--ks-text-secondary)]">
          New to KnowSphere?{' '}
          <Link to={ROUTES.REGISTER} className="font-semibold text-secondary hover:underline">
            Create a free account
          </Link>
        </p>
      </GlassCard>
    </div>
  )
}
