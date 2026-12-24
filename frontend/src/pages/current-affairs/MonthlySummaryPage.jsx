import { useQuery } from '@tanstack/react-query'
import { Calendar, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'
import { cn } from '../../utils/cn'

export default function MonthlySummaryPage() {
  const { yearMonth } = useParams()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.currentAffairs.monthly(yearMonth),
    queryFn: () => contentService.getMonthlyCurrentAffairs(yearMonth),
  })

  if (isLoading) return <LoadingSpinner fullScreen label="Loading monthly summary..." />
  if (isError || !data) {
    return <ErrorState title="Unable to load monthly digest" onRetry={refetch} />
  }

  const sections = Object.entries(data.sections || {})

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Current Affairs', to: ROUTES.CURRENT_AFFAIRS },
          { label: `Monthly Digest (${data.month})` },
        ]}
        eyebrow="Monthly Summary Archive"
        title={`Current Affairs — ${data.month}`}
        description={`${data.total_entries} verified update(s) grouped by section.`}
      />

      {data.available_months?.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {data.available_months.map((m) => (
            <Link
              key={m}
              to={`/current-affairs/monthly/${m}`}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                m === data.month
                  ? 'bg-primary text-white shadow-sm'
                  : 'glass-clear text-[var(--ks-text-secondary)] hover:bg-secondary/12',
              )}
            >
              {m}
            </Link>
          ))}
        </div>
      )}

      {sections.length === 0 ? (
        <EmptyState title={`No current affairs recorded for ${data.month}`} />
      ) : (
        <div className="space-y-8">
          {sections.map(([key, group]) => (
            <section key={key} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
                  {group.label}
                </h2>
                <Badge variant="neutral">{group.items.length}</Badge>
              </div>
              <div className="space-y-3">
                {group.items.map((item) => (
                  <GlassCard key={item.id} className="space-y-2 p-5">
                    <div className="flex items-center gap-2 text-xs text-[var(--ks-text-muted)] tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.published_date}</span>
                    </div>
                    <h3 className="font-heading text-base font-semibold">
                      <Link to={`/current-affairs/${item.slug}`} className="hover:text-secondary">
                        {item.headline}
                      </Link>
                    </h3>
                    <p className="text-sm text-[var(--ks-text-secondary)]">{item.summary}</p>
                    {item.sources?.length > 0 && (
                      <div className="flex flex-wrap gap-3 pt-1 text-xs">
                        {item.sources.map((src) => (
                          <a
                            key={src.id}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
                          >
                            {src.publisher}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    )}
                  </GlassCard>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
