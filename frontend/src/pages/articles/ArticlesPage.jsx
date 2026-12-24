import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArticleCard } from '../../components/content/ArticleCard'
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

export default function ArticlesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [search, setSearch] = useState(initialQuery)
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [ordering, setOrdering] = useState('-published_at')
  const [page, setPage] = useState(1)

  const catsQ = useQuery({
    queryKey: QUERY_KEYS.categories.list({ all: true }),
    queryFn: () => contentService.getCategories({ page_size: 30 }),
  })
  const articlesQ = useQuery({
    queryKey: QUERY_KEYS.articles.list({ search: initialQuery, category, ordering, page }),
    queryFn: () =>
      contentService.getArticles({
        page,
        ordering,
        ...(initialQuery ? { search: initialQuery } : {}),
        ...(category ? { category } : {}),
      }),
  })

  const applySearch = (val) => {
    const next = new URLSearchParams(searchParams)
    if (val.trim()) next.set('q', val.trim())
    else next.delete('q')
    setSearchParams(next)
    setPage(1)
  }

  const articles = articlesQ.data?.results || []
  const totalPages = articlesQ.data?.count ? Math.ceil(articlesQ.data.count / 12) : 1
  const categoryOptions = (catsQ.data?.results || []).map((c) => ({
    value: c.slug,
    label: c.name,
  }))

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Study Library"
        title="Educational Articles"
        description="Structured, source-verified guides explaining India and world General Knowledge clearly."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Articles' }]}
      />

      <GlassCard className="grid gap-4 p-4 md:grid-cols-12">
        <div className="md:col-span-6">
          <SearchInput
            id="articles-search"
            name="articlesSearch"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => {
              setSearch('')
              applySearch('')
            }}
            onSubmit={applySearch}
            placeholder="Search articles by keyword..."
          />
        </div>
        <div className="md:col-span-3">
          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            placeholder="All categories"
            options={categoryOptions}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            aria-label="Sort articles"
            value={ordering}
            onChange={(e) => {
              setOrdering(e.target.value)
              setPage(1)
            }}
            options={[
              { value: '-published_at', label: 'Newest first' },
              { value: 'published_at', label: 'Oldest first' },
              { value: 'reading_time_minutes', label: 'Shortest read' },
              { value: '-view_count', label: 'Most viewed' },
            ]}
          />
        </div>
      </GlassCard>

      {articlesQ.isError ? (
        <ErrorState onRetry={articlesQ.refetch} />
      ) : articlesQ.isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <GlassCard key={i} className="space-y-3 p-5">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-16 w-full" />
            </GlassCard>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          title="No articles found"
          description="Try broadening your search keyword or switching category filters."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
