import { useState } from 'react'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/forms/Input'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { localStore } from '../../data/localStore'
import { useToast } from '../../hooks'

export default function ProfilePage() {
  const { addToast } = useToast()
  const initial = localStore.getProfile()
  const [fullName, setFullName] = useState(initial.full_name || 'KnowSphere Learner')
  const [bio, setBio] = useState(initial.bio || '')
  const [dailyGoal, setDailyGoal] = useState(String(initial.daily_goal || 3))

  const handleSave = (e) => {
    e.preventDefault()
    localStore.saveProfile({
      full_name: fullName.trim() || 'KnowSphere Learner',
      bio: bio.trim(),
      daily_goal: Math.max(1, Number(dailyGoal) || 3),
    })
    addToast({
      variant: 'success',
      title: 'Preferences saved locally',
      message: 'Your display name and daily goal are stored on this device.',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="On-Device Settings"
        title="Learner Preferences"
        description="Customize your display name and daily study goal. No account or login required — everything is saved locally in your browser."
      />

      <GlassCard className="max-w-xl p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Display Name"
            name="fullName"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="KnowSphere Learner"
          />
          <Input
            label="Learning Bio"
            name="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="What are you curious about?"
          />
          <Input
            label="Daily Study Goal (articles or quizzes)"
            name="dailyGoal"
            type="number"
            min="1"
            max="20"
            value={dailyGoal}
            onChange={(e) => setDailyGoal(e.target.value)}
          />
          <Button type="submit" size="md">
            Save Preferences
          </Button>
        </form>
      </GlassCard>
    </div>
  )
}
