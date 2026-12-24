import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/forms/Input'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { authService } from '../../services/authService'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [form, setForm] = useState({ new_password: '', new_password_confirm: '' })
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const uid = params.get('uid') || ''
  const token = params.get('token') || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authService.confirmPasswordReset({ uid, token, ...form })
      setDone(true)
    } catch (err) {
      setError(err?.message || 'Reset link invalid or expired.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <PageHeader title="Reset Password" description="Choose a new strong password for your account." />
      <GlassCard className="p-6 sm:p-7">
        {done ? (
          <div className="space-y-4">
            <p className="text-sm font-medium text-[var(--ks-text)]">Your password has been reset.</p>
            <Link to={ROUTES.LOGIN}><Button>Proceed to Login</Button></Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="New Password"
              type="password"
              required
              value={form.new_password}
              onChange={(e) => setForm((p) => ({ ...p, new_password: e.target.value }))}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              value={form.new_password_confirm}
              onChange={(e) => setForm((p) => ({ ...p, new_password_confirm: e.target.value }))}
              error={error}
            />
            <Button type="submit" isLoading={loading} className="w-full">
              Update Password
            </Button>
          </form>
        )}
      </GlassCard>
    </div>
  )
}
