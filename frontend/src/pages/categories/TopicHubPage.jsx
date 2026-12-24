import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Tabs } from '../../components/common/Tabs'
import { ArticleCard } from '../../components/content/ArticleCard'
import { QuizCard } from '../../components/content/QuizCard'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { contentService } from '../../services/contentService'
import { quizService } from '../../services/quizService'

export default function TopicHubPage() {
  const { slug } = useParams()
  const [tab, setTab] = useState('articles')

  const topicQ = useQuery({
    queryKey: QUERY_KEYS.topics.detail(slug),
    queryFn: () => contentService.getTopic(slug),
  })
  const articlesQ = useQuery({
    queryKey: QUERY_KEYS.articles.list({ topic: slug }),
    queryFn: () => contentService.getArticles({ topic: slug }),
  })
  const quizzesQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.list({ topic: slug }),
    queryFn: () => quizService.getQuizzes({ topic: slug }),
  })

  if (topicQ.isLoading) return <LoadingSpinner fullScreen label="Loading topic..." />
  if (topicQ.isError || !topicQ.data) return <ErrorState title="Topic not found" onRetry={topicQ.refetch} />

  const topic = topicQ.data
  const articles = articlesQ.data?.results || []
  const quizzes = quizzesQ.data?.results || []

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={topic.subcategory_name}
        title={topic.name}
        description={topic.description}
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: topic.category_name, to: `/categories/${topic.category_slug}` },
          { label: topic.name },
        ]}
      />

      <Tabs
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'articles', label: `Articles (${articles.length})` },
          { key: 'quizzes', label: `Practice Quizzes (${quizzes.length})` },
        ]}
      />

      {tab === 'articles' ? (
        articles.length === 0 ? (
          <EmptyState title="No articles tagged to this topic yet" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )
      ) : quizzes.length === 0 ? (
        <EmptyState title="No quizzes tagged to this topic yet" />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  )
}
