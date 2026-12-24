import { Calendar, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../common/Badge'
import { GlassCard } from '../glass/GlassCard'
import { BookmarkButton } from './BookmarkButton'

export function ArticleCard({ article }) {
  const pubDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null

  return (
    <GlassCard
      as="article"
      interactive
      className="flex h-full flex-col justify-between p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          {article.category && (
            <Badge variant="secondary">{article.category.name}</Badge>
          )}
          <BookmarkButton
            targetType="ARTICLE"
            targetId={article.id}
            initialBookmarked={article.is_bookmarked}
          />
        </div>
        <h3 className="font-heading mt-3 line-clamp-2 text-lg font-semibold text-[var(--ks-text)]">
          <Link
            to={`/articles/${article.slug}`}
            className="transition hover:text-secondary"
          >
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ks-text-secondary)]">
          {article.summary}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ks-border)] pt-3 text-xs text-[var(--ks-text-muted)]">
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {article.reading_time_minutes} min read
        </span>
        {pubDate && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {pubDate}
          </span>
        )}
      </div>
    </GlassCard>
  )
}
