import { useQuery } from '@tanstack/react-query'
import { Calendar, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { BookmarkButton } from '../../components/content/BookmarkButton'
import { MarkdownRenderer } from '../../components/content/MarkdownRenderer'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'

export default function CurrentAffairDetailPage() {
  const { slug } = useParams()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.currentAffairs.detail(slug),
    queryFn: () => contentService.getCurrentAffair(slug),
  })

  if (isLoading) return <LoadingSpinner fullScreen label="Loading brief..." />
  if (isError || !data) {
    return <ErrorState title="Current affair entry not found" onRetry={refetch} />
  }

  const schemeEntries =
    data.scheme_metadata && typeof data.scheme_metadata === 'object'
      ? Object.entries(data.scheme_metadata)
      : []

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Current Affairs', to: ROUTES.CURRENT_AFFAIRS },
          { label: data.headline },
        ]}
        eyebrow={data.section.replace('_', ' ')}
        title={data.headline}
        description={data.summary}
        actions={
          <BookmarkButton
            targetType="CURRENT_AFFAIR"
            targetId={data.id}
            initialBookmarked={data.is_bookmarked}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ks-text-muted)] tabular-nums">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          Published: {data.published_date}
        </span>
        {data.category && (
          <Link to={`/categories/${data.category.slug}`}>
            <Badge variant="secondary">{data.category.name}</Badge>
          </Link>
        )}
      </div>

      {schemeEntries.length > 0 && (
        <GlassCard className="space-y-3 p-5">
          <h2 className="font-heading text-base font-semibold text-[var(--ks-text)]">
            Government Scheme Overview
          </h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {schemeEntries.map(([key, val]) => (
              <div key={key} className="rounded-xl bg-[var(--ks-surface-subtle)] p-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--ks-text-muted)]">
                  {key.replace(/_/g, ' ')}
                </dt>
                <dd className="mt-1 font-medium text-[var(--ks-text)]">{String(val)}</dd>
              </div>
            ))}
          </dl>
        </GlassCard>
      )}

      <GlassCard className="bg-[var(--ks-surface)]/90 p-6 sm:p-8">
        <MarkdownRenderer content={data.content_markdown} />
      </GlassCard>

      {data.sources?.length > 0 && (
        <GlassCard className="space-y-3 p-6">
          <h2 className="font-heading text-base font-semibold text-[var(--ks-text)]">
            Verified Sources
          </h2>
          <ul className="space-y-2 text-sm">
            {data.sources.map((src) => (
              <li key={src.id} className="flex flex-wrap items-center gap-2 text-[var(--ks-text-secondary)]">
                <Badge variant="neutral">{src.reliability_tier}</Badge>
                <span>{src.title} — {src.publisher}</span>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                  >
                    Visit <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </GlassCard>
      )}

      {data.related_entries?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-lg font-bold">Related Updates</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {data.related_entries.map((rel) => (
              <GlassCard key={rel.id} interactive className="p-4">
                <p className="text-xs text-[var(--ks-text-muted)] tabular-nums">{rel.published_date}</p>
                <h3 className="font-heading mt-1.5 text-sm font-semibold">
                  <Link to={`/current-affairs/${rel.slug}`} className="hover:text-secondary">
                    {rel.headline}
                  </Link>
                </h3>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
