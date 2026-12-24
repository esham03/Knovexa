import { useMutation, useQuery } from '@tanstack/react-query'
import { ExternalLink, RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { BookmarkButton } from '../../components/content/BookmarkButton'
import { EmptyState } from '../../components/feedback/EmptyState'
import { Skeleton } from '../../components/feedback/Skeleton'
import { GlassCard } from '../../components/glass/GlassCard'
import { GlassPanel } from '../../components/glass/GlassPanel'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'
import { cn } from '../../utils/cn'

const FACT_TYPES = [
  { key: '', label: 'All' },
  { key: 'INDIAN', label: 'Indian' },
  { key: 'WORLD', label: 'World' },
  { key: 'HISTORICAL', label: 'Historical' },
  { key: 'SCIENTIFIC', label: 'Scientific' },
  { key: 'GENERAL', label: 'General' },
]

export default function FactsPage() {
  const [factType, setFactType] = useState('')
  const [spotlight, setSpotlight] = useState(null)

  const dailyQ = useQuery({
    queryKey: QUERY_KEYS.facts.daily,
    queryFn: () => contentService.getDailyFact(),
    retry: false,
  })
  const factsQ = useQuery({
    queryKey: QUERY_KEYS.facts.list({ factType }),
    queryFn: () =>
      contentService.getFacts({
        page_size: 24,
        ...(factType ? { fact_type: factType } : {}),
      }),
  })

  const randomMutation = useMutation({
    mutationFn: (excludeId) =>
      contentService.getRandomFact({
        exclude_id: excludeId,
        ...(factType ? { fact_type: factType } : {}),
      }),
    onSuccess: (fact) => setSpotlight(fact),
  })

  const featured = spotlight || dailyQ.data
  const facts = factsQ.data?.results || []

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Daily Discovery"
        title="Interesting Facts"
        description="Bite-sized, source-verified facts across Indian heritage, world history, science, and general awareness."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Facts' }]}
      />

      {featured && (
        <GlassPanel variant="crystal" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="accent" icon={Sparkles}>
              {spotlight ? 'Random Discovery' : 'Fact of the Day'}
            </Badge>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={RefreshCw}
                isLoading={randomMutation.isPending}
                onClick={() => randomMutation.mutate(featured.id)}
              >
                Discover Another
              </Button>
              <BookmarkButton
                targetType="FACT"
                targetId={featured.id}
                initialBookmarked={featured.is_bookmarked}
              />
            </div>
          </div>
          <h2 className="font-heading text-2xl font-bold text-[var(--ks-text)]">
            {featured.title}
          </h2>
          <p className="max-w-3xl text-base leading-relaxed text-[var(--ks-text-secondary)]">
            {featured.content}
          </p>
          {featured.source && (
            <p className="text-xs text-[var(--ks-text-muted)]">
              Source: {featured.source.publisher}{' '}
              {featured.source.url && (
                <a
                  href={featured.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
                >
                  Reference <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </p>
          )}
        </GlassPanel>
      )}

      <div className="flex flex-wrap gap-2">
        {FACT_TYPES.map((item) => (
          <button
            key={item.key || 'all'}
            type="button"
            onClick={() => setFactType(item.key)}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition',
              factType === item.key
                ? 'bg-primary text-white shadow-sm'
                : 'glass-clear text-[var(--ks-text-secondary)] hover:bg-secondary/12',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {factsQ.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <GlassCard key={i} className="space-y-3 p-5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-16 w-full" />
            </GlassCard>
          ))}
        </div>
      ) : facts.length === 0 ? (
        <EmptyState title="No facts found for this filter" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {facts.map((fact) => (
            <GlassCard key={fact.id} className="flex flex-col justify-between p-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="info">{fact.fact_type}</Badge>
                  <BookmarkButton
                    targetType="FACT"
                    targetId={fact.id}
                    initialBookmarked={fact.is_bookmarked}
                  />
                </div>
                {fact.title && (
                  <h3 className="font-heading text-base font-semibold text-[var(--ks-text)]">
                    {fact.title}
                  </h3>
                )}
                <p className="text-sm leading-relaxed text-[var(--ks-text-secondary)]">
                  {fact.content}
                </p>
              </div>
              {fact.source && (
                <p className="mt-4 border-t border-[var(--ks-border)] pt-3 text-xs text-[var(--ks-text-muted)]">
                  Source: {fact.source.publisher}
                </p>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
