import { Award, BookOpen, ShieldCheck } from 'lucide-react'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Our Mission"
        title="About KnowSphere"
        description="Learn Something New Every Day. KnowSphere is a free, distraction-free General Knowledge learning platform built for school students, college learners, and competitive exam aspirants."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'About' }]}
      />
      <div className="grid gap-5 md:grid-cols-3">
        <GlassCard className="space-y-2.5">
          <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold">Verified Accuracy</h2>
          <p className="text-sm leading-relaxed text-[var(--ks-text-secondary)]">
            Every published article, fact, and reference update cites authoritative primary
            or academic sources such as official government portals, ISRO, NCERT, and UN bodies.
          </p>
        </GlassCard>
        <GlassCard className="space-y-2.5">
          <BookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold">Structured Learning</h2>
          <p className="text-sm leading-relaxed text-[var(--ks-text-secondary)]">
            Content is organized across 16 General Knowledge domains into subcategories
            and focused topics so learners can read and immediately practice MCQs.
          </p>
        </GlassCard>
        <GlassCard className="space-y-2.5">
          <Award className="h-6 w-6 text-accent-text" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold">Fair Assessments</h2>
          <p className="text-sm leading-relaxed text-[var(--ks-text-secondary)]">
            Quiz scoring runs strictly server-side so correct answers and explanations
            are never exposed before submission.
          </p>
        </GlassCard>
      </div>
    </div>
  )
}
