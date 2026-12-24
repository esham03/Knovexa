import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Calendar, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { BookmarkButton } from '../../components/content/BookmarkButton'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { Skeleton } from '../../components/feedback/Skeleton'
import { SearchInput } from '../../components/forms/SearchInput'
import { Select } from '../../components/forms/Select'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { Pagination } from '../../components/navigation/Pagination'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'
import { cn } from '../../utils/cn'

const SECTION_LABELS = {
  NATIONAL: 'National',
  INTERNATIONAL: 'International',
  SCIENCE_TECH: 'Science & Tech',
  SPORTS: 'Sports',
  AWARDS_APPOINTMENTS: 'Awards & Appointments',
  GOVERNMENT_SCHEMES: 'Government Schemes',
}

export default function CurrentAffairsPage() {
  const [section, setSection] = useState('')
  const [month, setMonth] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const monthsQ = useQuery({
    queryKey: QUERY_KEYS.currentAffairs.months,
    queryFn: () => contentService.getCurrentAffairMonths(),
  })

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.currentAffairs.list({ section, month, dateFilter, search, page }),
    queryFn: () =>
      contentService.getCurrentAffairs({
        page,
        ...(section ? { section } : {}),
        ...(month ? { month } : {}),
        ...(dateFilter ? { date: dateFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
  })

  const entries = data?.results || []
  const totalPages = data?.count ? Math.ceil(data.count / 12) : 1
  const months = monthsQ.data || []
  const latestMonth = months[0]?.month

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Dated & Source-Verified"
        title="Current Affairs"
        description="Browse daily updates across national, international, science & tech, sports, awards, and government schemes."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Current Affairs' }]}
        actions={
          latestMonth && (
            <Link to={`/current-affairs/monthly/${latestMonth}`}>
              <Button variant="secondary" rightIcon={ArrowRight}>
                Monthly Digest ({latestMonth})
              </Button>
            </Link>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSection('')
            setPage(1)
          }}
          className={cn(
            'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
            !section
              ? 'bg-primary text-white shadow-sm'
              : 'glass-clear text-[var(--ks-text-secondary)] hover:bg-secondary/12',
          )}
        >
          All Sections
        </button>
        {Object.entries(SECTION_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setSection(key)
              setPage(1)
            }}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              section === key
                ? 'bg-primary text-white shadow-sm'
                : 'glass-clear text-[var(--ks-text-secondary)] hover:bg-secondary/12',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <GlassCard className="grid gap-4 p-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <SearchInput
            id="ca-search"
            name="caSearch"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            onClear={() => {
              setSearch('')
              setPage(1)
            }}
            placeholder="Search headlines & summaries..."
          />
        </div>
        <div className="md:col-span-4">
          <Select
            aria-label="Filter by month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value)
              setDateFilter('')
              setPage(1)
            }}
            placeholder="All months"
            options={months.map((m) => ({
              value: m.month,
              label: `${m.month} (${m.entry_count})`,
            }))}
          />
        </div>
        <div className="md:col-span-3">
          <input
            type="date"
            aria-label="Filter by exact date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value)
              setMonth('')
              setPage(1)
            }}
            className="h-11 w-full rounded-[10px] border border-[var(--ks-border)] bg-[var(--ks-surface)] px-3 text-sm text-[var(--ks-text)]"
          />
        </div>
      </GlassCard>

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <GlassCard key={i} className="space-y-3 p-5">
              <Skeleton className="h-5 w-32 rounded-full" />
              <Skeleton className="h-6 w-3/4" />
            </GlassCard>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          title="No current affairs entries match"
          description="Try clearing your date, month, or section filter."
        />
      ) : (
        <>
          <div className="space-y-4">
            {entries.map((entry) => (
              <GlassCard key={entry.id} interactive className="space-y-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">
                      {SECTION_LABELS[entry.section] || entry.section}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ks-text-muted)] tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {entry.published_date}
                    </span>
                  </div>
                  <BookmarkButton
                    targetType="CURRENT_AFFAIR"
                    targetId={entry.id}
                    initialBookmarked={entry.is_bookmarked}
                  />
                </div>
                <h2 className="font-heading text-lg font-semibold text-[var(--ks-text)]">
                  <Link to={`/current-affairs/${entry.slug}`} className="hover:text-secondary">
                    {entry.headline}
                  </Link>
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ks-text-secondary)]">
                  {entry.summary}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ks-border)] pt-3 text-xs text-[var(--ks-text-muted)]">
                  <div className="flex flex-wrap items-center gap-3">
                    {entry.sources?.map((src) => (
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
                  <Link
                    to={`/current-affairs/${entry.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:text-secondary"
                  >
                    Read brief <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
