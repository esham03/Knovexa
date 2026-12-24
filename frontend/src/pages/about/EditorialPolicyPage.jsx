import { ShieldCheck } from 'lucide-react'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'

export default function EditorialPolicyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trust & Verification"
        title="Editorial Policy"
        description="How KnowSphere researches, verifies, reviews, and maintains educational accuracy."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Editorial Policy' }]}
      />
      <GlassCard className="space-y-4 text-sm leading-relaxed text-[var(--ks-text-secondary)]">
        <div className="flex items-center gap-2 text-[var(--ks-text)]">
          <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold">Core Verification Rules</h2>
        </div>
        <ul className="list-disc space-y-2 pl-5">
          <li>Every published fact and current-affairs entry must carry a credible source reference and date.</li>
          <li>AI-generated drafts are never treated as verified automatically; human review against Tier 1/2 sources is mandatory.</li>
          <li>High-volatility content (schemes, awards, rankings, office-holders) is flagged for periodic staleness review.</li>
          <li>Duplicate quiz questions are checked via normalized text fingerprinting prior to publication.</li>
        </ul>
      </GlassCard>
    </div>
  )
}
