import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, CheckCircle2, Clock, ExternalLink, Link2 } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ArticleCard } from '../../components/content/ArticleCard'
import { BookmarkButton } from '../../components/content/BookmarkButton'
import { MarkdownRenderer } from '../../components/content/MarkdownRenderer'
import { extractHeadings } from '../../utils/markdown'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useAuth, useToast } from '../../hooks'
import { contentService } from '../../services/contentService'

export default function ArticleDetailPage() {
  const { slug } = useParams()
  const { isAuthenticated } = useAuth()
  const { addToast } = useToast()
  const queryClient = useQueryClient()
  const [markedRead, setMarkedRead] = useState(false)

  const articleQ = useQuery({
    queryKey: QUERY_KEYS.articles.detail(slug),
    queryFn: () => contentService.getArticle(slug),
  })

  const markReadMutation = useMutation({
    mutationFn: () => contentService.markArticleRead(slug),
    onSuccess: (res) => {
      setMarkedRead(true)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.all })
      addToast({
        variant: 'success',
        title: 'Reading progress saved',
        message: `Articles read today: ${res.articles_read_today}`,
      })
    },
  })

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      addToast({ variant: 'success', title: 'Link copied to clipboard' })
    } catch {
      addToast({ variant: 'info', title: 'Copy URL from your browser address bar' })
    }
  }

  if (articleQ.isLoading) return <LoadingSpinner fullScreen label="Loading article..." />
  if (articleQ.isError || !articleQ.data) {
    return <ErrorState title="Article not found" onRetry={articleQ.refetch} />
  }

  const article = articleQ.data
  const headings = extractHeadings(article.content_markdown)
  const pubDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-12">
        <article className="space-y-6 lg:col-span-8">
          <PageHeader
            breadcrumbs={[
              { label: 'Home', to: ROUTES.HOME },
              { label: 'Articles', to: ROUTES.ARTICLES },
              ...(article.category
                ? [{ label: article.category.name, to: `/categories/${article.category.slug}` }]
                : []),
              { label: article.title },
            ]}
            title={article.title}
            description={article.summary}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--ks-border)] py-3 text-xs text-[var(--ks-text-muted)]">
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              {article.category && <Badge variant="secondary">{article.category.name}</Badge>}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {article.reading_time_minutes} min read
              </span>
              {pubDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {pubDate}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" leftIcon={Link2} onClick={copyLink}>
                Copy link
              </Button>
              <BookmarkButton
                targetType="ARTICLE"
                targetId={article.id}
                initialBookmarked={article.is_bookmarked}
              />
            </div>
          </div>

          <GlassCard className="bg-[var(--ks-surface)]/90 p-6 sm:p-8">
            <MarkdownRenderer content={article.content_markdown} />

            {isAuthenticated && (
              <div className="mt-8 border-t border-[var(--ks-border)] pt-5">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={CheckCircle2}
                  disabled={markedRead}
                  isLoading={markReadMutation.isPending}
                  onClick={() => markReadMutation.mutate()}
                >
                  {markedRead ? 'Marked as Read' : 'Mark Article as Read'}
                </Button>
              </div>
            )}
          </GlassCard>

          {article.sources?.length > 0 && (
            <GlassCard className="space-y-3 p-6">
              <h2 className="font-heading text-base font-semibold text-[var(--ks-text)]">
                Verified Source References
              </h2>
              <ul className="space-y-2 text-sm">
                {article.sources.map((src) => (
                  <li key={src.id} className="flex flex-wrap items-center gap-2 text-[var(--ks-text-secondary)]">
                    <Badge variant="neutral">{src.reliability_tier}</Badge>
                    <span>
                      {src.title} — <strong className="font-medium text-[var(--ks-text)]">{src.publisher}</strong>
                    </span>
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
        </article>

        <aside className="min-w-0 space-y-4 lg:col-span-4">
          {headings.length > 0 && (
            <GlassCard className="sticky top-24 space-y-3 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                On this page
              </p>
              <nav aria-label="Table of contents">
                <ul className="space-y-2 text-sm">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-[var(--ks-text-secondary)] transition hover:text-secondary"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </GlassCard>
          )}
        </aside>
      </div>

      {article.related_articles?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
            Related Articles
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {article.related_articles.map((rel) => (
              <ArticleCard key={rel.id} article={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
