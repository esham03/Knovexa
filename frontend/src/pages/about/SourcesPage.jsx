import { ExternalLink } from 'lucide-react'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'

const AUTHORITATIVE_SOURCES = [
  { name: 'Constitution of India — Legislative Department', url: 'https://legislative.gov.in/constitution-of-india/', tier: 'Primary' },
  { name: 'ISRO Official Missions Archive', url: 'https://www.isro.gov.in/', tier: 'Primary' },
  { name: 'NCERT Textbooks Portal', url: 'https://ncert.nic.in/', tier: 'Secondary' },
  { name: 'Reserve Bank of India (RBI)', url: 'https://www.rbi.org.in/', tier: 'Primary' },
  { name: 'United Nations (UN)', url: 'https://www.un.org/', tier: 'Primary' },
  { name: 'The Nobel Foundation', url: 'https://www.nobelprize.org/', tier: 'Primary' },
]

export default function SourcesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Authoritative References"
        title="Trusted Sources"
        description="Primary and academic reference institutions used across KnowSphere's educational library."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Sources' }]}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {AUTHORITATIVE_SOURCES.map((src) => (
          <GlassCard key={src.name} className="flex items-center justify-between gap-3 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">{src.tier}</p>
              <h2 className="font-heading mt-1 text-base font-semibold text-[var(--ks-text)]">{src.name}</h2>
            </div>
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${src.name}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--ks-border)] text-secondary hover:bg-secondary/10"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
