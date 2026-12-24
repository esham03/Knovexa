import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/forms/Input'
import { Select } from '../../components/forms/Select'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { useAuth, useToast } from '../../hooks'
import { authService } from '../../services/authService'

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    education_level: user?.profile?.education_level || '',
    target_exam: user?.profile?.target_exam || '',
    bio: user?.profile?.bio || '',
  })
  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirm: '',
  })

  const prefsQ = useQuery({
    queryKey: ['user-preferences'],
    queryFn: () => authService.getPreferences(),
  })

  const updateProfile = useMutation({
    mutationFn: () =>
      authService.updateMe({
        full_name: profileForm.full_name,
        profile: {
          education_level: profileForm.education_level,
          target_exam: profileForm.target_exam,
          bio: profileForm.bio,
        },
      }),
    onSuccess: async () => {
      await refreshUser()
      addToast({ variant: 'success', title: 'Profile updated' })
    },
    onError: (err) => addToast({ variant: 'error', title: err?.message || 'Update failed' }),
  })

  const updatePrefs = useMutation({
    mutationFn: (payload) => authService.updatePreferences(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-preferences'] })
      addToast({ variant: 'success', title: 'Preferences saved' })
    },
  })

  const changePw = useMutation({
    mutationFn: () => authService.changePassword(pwForm),
    onSuccess: () => {
      setPwForm({ current_password: '', new_password: '', new_password_confirm: '' })
      addToast({ variant: 'success', title: 'Password updated successfully' })
    },
    onError: (err) => addToast({ variant: 'error', title: err?.message || 'Password change failed' }),
  })

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.HOME)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account Settings"
        title="Profile & Preferences"
        description={`Signed in as ${user?.email || ''} (${user?.role || 'STUDENT'})`}
        actions={
          <Button variant="outline" size="sm" onClick={handleLogout}>
            Log Out
          </Button>
        }
      />

      <GlassCard className="space-y-4 p-6">
        <h2 className="font-heading text-lg font-semibold">Profile Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            value={profileForm.full_name}
            onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))}
          />
          <Select
            label="Education Level"
            value={profileForm.education_level}
            onChange={(e) => setProfileForm((p) => ({ ...p, education_level: e.target.value }))}
            placeholder="Select level"
            options={[
              { value: 'SCHOOL', label: 'School Student' },
              { value: 'COLLEGE', label: 'College Student' },
              { value: 'GRADUATE', label: 'Graduate' },
              { value: 'EXAM_ASPIRANT', label: 'Competitive Exam Aspirant' },
              { value: 'OTHER', label: 'Other' },
            ]}
          />
          <Input
            label="Target Exam (Optional)"
            value={profileForm.target_exam}
            onChange={(e) => setProfileForm((p) => ({ ...p, target_exam: e.target.value }))}
            placeholder="e.g., UPSC, SSC, State PCS"
          />
          <Input
            label="Short Bio"
            value={profileForm.bio}
            onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Your learning goals..."
          />
        </div>
        <Button isLoading={updateProfile.isPending} onClick={() => updateProfile.mutate()}>
          Save Profile
        </Button>
      </GlassCard>

      {prefsQ.data && (
        <GlassCard className="space-y-4 p-6">
          <h2 className="font-heading text-lg font-semibold">Learning Preferences</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Default Difficulty"
              defaultValue={prefsQ.data.default_difficulty}
              onChange={(e) => updatePrefs.mutate({ default_difficulty: e.target.value })}
              options={[
                { value: 'ANY', label: 'Any Difficulty' },
                { value: 'EASY', label: 'Easy' },
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'HARD', label: 'Hard' },
              ]}
            />
            <Input
              label="Daily Quiz Goal"
              type="number"
              min={1}
              defaultValue={prefsQ.data.daily_quiz_goal}
              onBlur={(e) => updatePrefs.mutate({ daily_quiz_goal: Math.max(1, Number(e.target.value) || 1) })}
            />
            <Input
              label="Daily Article Goal"
              type="number"
              min={1}
              defaultValue={prefsQ.data.daily_article_goal}
              onBlur={(e) => updatePrefs.mutate({ daily_article_goal: Math.max(1, Number(e.target.value) || 1) })}
            />
          </div>
        </GlassCard>
      )}

      <GlassCard className="space-y-4 p-6">
        <h2 className="font-heading text-lg font-semibold">Change Password</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            changePw.mutate()
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Current Password"
              type="password"
              autoComplete="current-password"
              value={pwForm.current_password}
              onChange={(e) => setPwForm((p) => ({ ...p, current_password: e.target.value }))}
            />
            <Input
              label="New Password"
              type="password"
              autoComplete="new-password"
              value={pwForm.new_password}
              onChange={(e) => setPwForm((p) => ({ ...p, new_password: e.target.value }))}
            />
            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              value={pwForm.new_password_confirm}
              onChange={(e) => setPwForm((p) => ({ ...p, new_password_confirm: e.target.value }))}
            />
          </div>
          <Button type="submit" variant="outline" isLoading={changePw.isPending}>
            Update Password
          </Button>
        </form>
      </GlassCard>
    </div>
  )
}
