import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/forms/Input'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { useAuth, useToast } from '../../hooks'

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your full name.'),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters.')
      .regex(/^[a-zA-Z0-9_-]+$/, 'Use letters, numbers, hyphens, or underscores only.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    password_confirm: z.string(),
  })
  .refine((d) => d.password === d.password_confirm, {
    message: 'Passwords do not match.',
    path: ['password_confirm'],
  })

export default function RegisterPage() {
  const { register } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    password_confirm: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const parsed = registerSchema.safeParse(form)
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
      const user = await register(parsed.data)
      addToast({ variant: 'success', title: `Welcome to KnowSphere, ${user.full_name}!` })
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (err) {
      if (err?.details && typeof err.details === 'object') {
        const mapped = {}
        for (const [key, val] of Object.entries(err.details)) {
          mapped[key] = Array.isArray(val) ? val[0] : String(val)
        }
        setErrors(mapped)
      }
      setServerError(err?.message || 'Registration failed. Please check the fields.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <PageHeader
        eyebrow="Free Student Account"
        title="Create Account"
        description="Track your quiz progress, daily streaks, bookmarks, and earned achievements."
      />
      <GlassCard className="p-6 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            name="full_name"
            autoComplete="name"
            value={form.full_name}
            onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
            error={errors.full_name}
            placeholder="Aarav Sharma"
          />
          <Input
            label="Username"
            name="username"
            autoComplete="username"
            value={form.username}
            onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
            error={errors.username}
            placeholder="aarav_learner"
          />
          <Input
            label="Email Address"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            error={errors.email}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            error={errors.password}
            placeholder="At least 8 characters"
          />
          <Input
            label="Confirm Password"
            name="password_confirm"
            type="password"
            autoComplete="new-password"
            value={form.password_confirm}
            onChange={(e) => setForm((p) => ({ ...p, password_confirm: e.target.value }))}
            error={errors.password_confirm}
            placeholder="Re-enter your password"
          />

          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-error/25 bg-error-soft/75 px-3 py-2 text-xs font-medium text-[#7f1d1d]"
            >
              {serverError}
            </p>
          )}

          <Button type="submit" isLoading={submitting} className="w-full" size="lg">
            Create Free Account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[var(--ks-text-secondary)]">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-secondary hover:underline">
            Log in
          </Link>
        </p>
      </GlassCard>
    </div>
  )
}
