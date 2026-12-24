import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArticleCard } from '../../components/content/ArticleCard'
import { CategoryIcon } from '../../components/content/CategoryIcon'
import { QuizCard } from '../../components/content/QuizCard'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { GlassPanel } from '../../components/glass/GlassPanel'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'
import { quizService } from '../../services/quizService'

export default function CategoryDetailPage() {
  const { slug } = useParams()

  const catQ = useQuery({
    queryKey: QUERY_KEYS.categories.detail(slug),
    queryFn: () => contentService.getCategory(slug),
  })
  const articlesQ = useQuery({
    queryKey: QUERY_KEYS.articles.list({ category: slug }),
    queryFn: () => contentService.getArticles({ category: slug, page_size: 6 }),
  })
  const quizzesQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.list({ category: slug }),
    queryFn: () => quizService.getQuizzes({ category: slug, page_size: 6 }),
  })

  if (catQ.isLoading) return <LoadingSpinner fullScreen label="Loading category..." />
  if (catQ.isError || !catQ.data) {
    return (
      <ErrorState
        title="Category not found"
        message="Unable to load this category."
        onRetry={catQ.refetch}
      />
    )
  }

  const category = catQ.data
  const articles = articlesQ.data?.results || []
  const quizzes = quizzesQ.data?.results || []

  return (
    <div className="space-y-10">
      <GlassPanel variant="crystal" className="space-y-4">
        <PageHeader
          breadcrumbs={[
            { label: 'Home', to: ROUTES.HOME },
            { label: 'Categories', to: ROUTES.CATEGORIES },
            { label: category.name },
          ]}
          eyebrow="GK Category"
          title={category.name}
          description={category.description}
          actions={
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <CategoryIcon name={category.icon_name} className="h-7 w-7" />
            </div>
          }
        />
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-[var(--ks-text-secondary)] tabular-nums">
          <span>{category.article_count} Articles</span>
          <span>•</span>
          <span>{category.quiz_count} Quizzes</span>
          <span>•</span>
          <span>{category.fact_count} Facts</span>
        </div>
      </GlassPanel>

      {category.subcategories?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
            Subcategories & Topics
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {category.subcategories.map((sub) => (
              <GlassCard key={sub.id} className="space-y-3 p-5">
                <h3 className="font-heading text-base font-semibold text-[var(--ks-text)]">
                  {sub.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sub.topics.map((topic) => (
                    <Link
                      key={topic.id}
                      to={`/topics/${topic.slug}`}
                      className="rounded-full border border-[var(--ks-border)] bg-primary-soft/60 px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                    >
                      {topic.name}
                    </Link>
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
          Educational Articles
        </h2>
        {articles.length === 0 ? (
          <EmptyState title="No published articles yet in this category" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
          Practice Quizzes
        </h2>
        {quizzes.length === 0 ? (
          <EmptyState title="No published quizzes yet in this category" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
