import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Tabs } from '../../components/common/Tabs'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { SearchInput } from '../../components/forms/SearchInput'
import { Select } from '../../components/forms/Select'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const initialQ = params.get('q') || ''
  const [inputVal, setInputVal] = useState(initialQ)
  const [debouncedQ, setDebouncedQ] = useState(initialQ)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [type, setType] = useState(params.get('type') || 'all')
  const [category, setCategory] = useState(params.get('category') || '')

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQ(inputVal.trim())
    }, 300)
    return () => clearTimeout(id)
  }, [inputVal])

  const catsQ = useQuery({
    queryKey: QUERY_KEYS.categories.list({ all: true }),
    queryFn: () => contentService.getCategories({ page_size: 30 }),
  })

  const suggestionsQ = useQuery({
    queryKey: ['search-suggestions', debouncedQ],
    queryFn: () => contentService.getSearchSuggestions(debouncedQ),
    enabled: showSuggestions && debouncedQ.length >= 2,
  })

  const searchQ = useQuery({
    queryKey: ['global-search', debouncedQ, type, category],
    queryFn: () =>
      contentService.searchAll({
        q: debouncedQ,
        type,
        ...(category ? { category } : {}),
      }),
    enabled: debouncedQ.length >= 1,
  })

  const counts = searchQ.data?.counts || {}
  const results = searchQ.data?.results || {}
  const totalHits = Object.values(counts).reduce((sum, n) => sum + (n || 0), 0)

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Cross-Content Discovery"
        title="Search KnowSphere"
        description="Search across published articles, GK categories, topics, quizzes, interesting facts, and current affairs."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Search' }]}
      />

      <GlassCard className="relative z-20 grid gap-4 p-4 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <SearchInput
            id="global-search-input"
            name="globalSearch"
            value={inputVal}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
            onChange={(e) => {
              setInputVal(e.target.value)
              setShowSuggestions(true)
              const next = new URLSearchParams(params)
              if (e.target.value.trim()) next.set('q', e.target.value.trim())
              else next.delete('q')
              setParams(next, { replace: true })
            }}
            onClear={() => {
              setInputVal('')
              setDebouncedQ('')
              setShowSuggestions(false)
              setParams({}, { replace: true })
            }}
            placeholder="Search Fundamental Rights, ISRO, Rivers, Quiz..."
          />
          {showSuggestions && suggestionsQ.data?.suggestions?.length > 0 && (
            <ul
              role="listbox"
              aria-label="Search suggestions"
              className="glass-frosted absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-xl border border-[var(--ks-border)] p-1.5 shadow-lg"
            >
              {suggestionsQ.data.suggestions.map((item) => (
                <li key={`${item.type}-${item.slug}`}>
                  <Link
                    to={item.url}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-[var(--ks-text)] transition hover:bg-secondary/12"
                  >
                    <span className="truncate font-medium">{item.title}</span>
                    <Badge variant="neutral" className="shrink-0 text-[10px] uppercase">
                      {item.type.replace('_', ' ')}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="md:col-span-4">
          <Select
            aria-label="Filter search by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="All categories"
            options={(catsQ.data?.results || []).map((c) => ({
              value: c.slug,
              label: c.name,
            }))}
          />
        </div>
      </GlassCard>

      {debouncedQ && (
        <Tabs
          activeKey={type}
          onChange={setType}
          items={[
            { key: 'all', label: `All (${totalHits})` },
            { key: 'articles', label: `Articles (${counts.articles || 0})` },
            { key: 'quizzes', label: `Quizzes (${counts.quizzes || 0})` },
            { key: 'current_affairs', label: `Current Affairs (${counts.current_affairs || 0})` },
            { key: 'facts', label: `Facts (${counts.facts || 0})` },
            { key: 'categories', label: `Categories (${counts.categories || 0})` },
            { key: 'topics', label: `Topics (${counts.topics || 0})` },
          ]}
        />
      )}

      {!debouncedQ ? (
        <EmptyState
          icon={Search}
          title="Start typing to search"
          description="Try searching for a constitutional article, space mission, river system, or quiz topic."
        />
      ) : searchQ.isLoading ? (
        <LoadingSpinner label="Searching KnowSphere..." />
      ) : searchQ.isError ? (
        <ErrorState onRetry={searchQ.refetch} />
      ) : totalHits === 0 ? (
        <EmptyState
          icon={Search}
          title={`No matches found for "${debouncedQ}"`}
          description="Try another keyword or clear your category filter."
        />
      ) : (
        <div className="space-y-6">
          {results.categories?.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Categories</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.categories.map((c) => (
                  <GlassCard key={c.id} interactive className="p-4">
                    <Badge variant="primary">Category</Badge>
                    <h3 className="font-heading mt-2 text-base font-semibold">
                      <Link to={`/categories/${c.slug}`} className="hover:text-secondary">
                        {c.name}
                      </Link>
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ks-text-secondary)]">
                      {c.description}
                    </p>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {results.topics?.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Topics</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.topics.map((t) => (
                  <GlassCard key={t.id} interactive className="p-4">
                    <Badge variant="secondary">{t.category}</Badge>
                    <h3 className="font-heading mt-2 text-base font-semibold">
                      <Link to={`/topics/${t.slug}`} className="hover:text-secondary">
                        {t.name}
                      </Link>
                    </h3>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {results.articles?.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Educational Articles</h2>
              <div className="space-y-3">
                {results.articles.map((a) => (
                  <GlassCard key={a.id} interactive className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="info">Article</Badge>
                      {a.category && <span className="text-xs text-[var(--ks-text-muted)]">{a.category}</span>}
                    </div>
                    <h3 className="font-heading mt-1.5 text-base font-semibold">
                      <Link to={`/articles/${a.slug}`} className="hover:text-secondary">
                        {a.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-[var(--ks-text-secondary)]">{a.summary}</p>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {results.quizzes?.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Quizzes</h2>
              <div className="space-y-3">
                {results.quizzes.map((z) => (
                  <GlassCard key={z.id} interactive className="p-4">
                    <Badge variant="accent">{z.difficulty} Quiz</Badge>
                    <h3 className="font-heading mt-1.5 text-base font-semibold">
                      <Link to={`/quizzes/${z.slug}`} className="hover:text-secondary">
                        {z.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-[var(--ks-text-secondary)]">{z.description}</p>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {results.current_affairs?.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Current Affairs</h2>
              <div className="space-y-3">
                {results.current_affairs.map((ca) => (
                  <GlassCard key={ca.id} interactive className="p-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="info">{ca.section.replace('_', ' ')}</Badge>
                      <span className="text-xs text-[var(--ks-text-muted)] tabular-nums">{ca.published_date}</span>
                    </div>
                    <h3 className="font-heading mt-1.5 text-base font-semibold">
                      <Link to={`/current-affairs/${ca.slug}`} className="hover:text-secondary">
                        {ca.headline}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-[var(--ks-text-secondary)]">{ca.summary}</p>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}

          {results.facts?.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Interesting Facts</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {results.facts.map((f) => (
                  <GlassCard key={f.id} className="p-4">
                    <Badge variant="neutral">{f.fact_type}</Badge>
                    <h3 className="font-heading mt-2 text-sm font-semibold">{f.title}</h3>
                    <p className="mt-1 text-xs text-[var(--ks-text-secondary)]">{f.content}</p>
                  </GlassCard>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
