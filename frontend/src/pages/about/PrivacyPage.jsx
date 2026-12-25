import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'

export default function PrivacyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Policies"
        title="Privacy & Data Handling"
        description="KNOVEXA stores learning progress, bookmarks, and preferences locally in your browser. No account or personal data upload is required."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Privacy' }]}
      />
      <GlassCard className="space-y-3 text-sm leading-relaxed text-[var(--ks-text-secondary)]">
        <p>Passwords are stored exclusively as salted cryptographic hashes via Django.</p>
        <p>JWT access tokens remain strictly in browser memory; refresh tokens use HttpOnly cookies.</p>
        <p>Students can deactivate their account at any time from their Profile settings page.</p>
      </GlassCard>
    </div>
  )
}
