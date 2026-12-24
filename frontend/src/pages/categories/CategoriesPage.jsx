import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CategoryIcon } from '../../components/content/CategoryIcon'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { Skeleton } from '../../components/feedback/Skeleton'
import { SearchInput } from '../../components/forms/SearchInput'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'

export default function CategoriesPage() {
  const [search, setSearch] = useState('')
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.categories.list({ search }),
    queryFn: () =>
      contentService.getCategories({
        page_size: 30,
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
  })

  const categories = data?.results || []

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="GK Taxonomy"
        title="Explore Categories"
        description="Browse structured General Knowledge domains covering India and the world."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Categories' }]}
      />

      <SearchInput
        id="categories-search"
        name="categoriesSearch"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onClear={() => setSearch('')}
        placeholder="Filter categories (e.g., Polity, Space, History)..."
        className="max-w-md"
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <GlassCard key={i} className="space-y-3 p-5">
              <Skeleton className="h-12 w-12 rounded-xl" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-10 w-full" />
            </GlassCard>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories match your filter"
          description="Try clearing the search query to see all GK domains."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/categories/${cat.slug}`} className="block h-full">
              <GlassCard interactive className="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <CategoryIcon name={cat.icon_name} className="h-6 w-6" />
                  </div>
                  <h2 className="font-heading mt-4 text-lg font-semibold text-[var(--ks-text)]">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ks-text-secondary)]">
                    {cat.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-[var(--ks-border)] pt-3 text-xs font-medium text-[var(--ks-text-muted)] tabular-nums">
                  {cat.article_count} {cat.article_count === 1 ? 'Article' : 'Articles'} •{' '}
                  {cat.quiz_count} {cat.quiz_count === 1 ? 'Quiz' : 'Quizzes'} •{' '}
                  {cat.fact_count} {cat.fact_count === 1 ? 'Fact' : 'Facts'}
                </p>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
