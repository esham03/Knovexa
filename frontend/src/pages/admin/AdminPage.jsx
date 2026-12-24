import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, BookOpen, CheckCircle2, ExternalLink, FileCheck2, HelpCircle, Users } from 'lucide-react'
import apiClient from '../../api/client'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { APP_CONFIG } from '../../config/env'
import { QUERY_KEYS } from '../../config/queryKeys'

export default function AdminPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.admin.overview,
    queryFn: () => apiClient.get('/admin/analytics/overview/').then((r) => r.data),
  })

  if (isLoading) return <LoadingSpinner fullScreen label="Loading admin overview..." />
  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load admin overview"
        message="Ensure your account has EDITOR or ADMIN privileges."
        onRetry={refetch}
      />
    )
  }

  const backendOrigin = APP_CONFIG.apiBaseUrl.replace(/\/api\/v1$/, '')
  const c = data.content
  const p = data.platform

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Editorial Governance • ${data.role}`}
        title="Admin & Editorial Overview"
        description="Live database content metrics, review queues, duplicate alerts, and Django Admin CMS access (per UD-010)."
        actions={
          <a
            href={`${backendOrigin}${data.django_admin_path}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button rightIcon={ExternalLink}>Open Django Admin CMS</Button>
          </a>
        }
      />

      {p && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <GlassCard className="space-y-1 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ks-text-muted)]">
              <span>Total Users</span>
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="font-heading text-2xl font-bold tabular-nums">{p.total_users}</p>
          </GlassCard>
          <GlassCard className="space-y-1 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ks-text-muted)]">
              <span>Active Students</span>
              <Users className="h-4 w-4 text-secondary" aria-hidden="true" />
            </div>
            <p className="font-heading text-2xl font-bold tabular-nums">{p.students}</p>
          </GlassCard>
          <GlassCard className="space-y-1 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ks-text-muted)]">
              <span>Quiz Attempts</span>
              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
            </div>
            <p className="font-heading text-2xl font-bold tabular-nums">{p.completed_quiz_attempts}</p>
          </GlassCard>
          <GlassCard className="space-y-1 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ks-text-muted)]">
              <span>Verified Sources</span>
              <FileCheck2 className="h-4 w-4 text-info" aria-hidden="true" />
            </div>
            <p className="font-heading text-2xl font-bold tabular-nums">{c.sources_total}</p>
          </GlassCard>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <GlassCard className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading flex items-center gap-2 text-base font-semibold">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
              Editorial Pipeline
            </h2>
            <Badge variant="info">{c.categories_active} Active Categories</Badge>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Articles (Published / Review / Draft)</span>
              <span className="font-semibold tabular-nums">
                {c.articles.published} / {c.articles.in_review} / {c.articles.draft}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Facts (Published / Review / Draft)</span>
              <span className="font-semibold tabular-nums">
                {c.facts.published} / {c.facts.in_review} / {c.facts.draft}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Current Affairs (Published / Review / Draft)</span>
              <span className="font-semibold tabular-nums">
                {c.current_affairs.published} / {c.current_affairs.in_review} / {c.current_affairs.draft}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Quizzes (Published / Draft)</span>
              <span className="font-semibold tabular-nums">
                {c.quizzes.published} / {c.quizzes.draft}
              </span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading flex items-center gap-2 text-base font-semibold">
              <HelpCircle className="h-4 w-4 text-secondary" aria-hidden="true" />
              Question Bank & Quality Checks
            </h2>
            <Badge variant={c.questions.duplicate_hash_groups > 0 ? 'warning' : 'success'}>
              {c.questions.duplicate_hash_groups} Duplicate Groups
            </Badge>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">MCQs (Published / Review / Draft)</span>
              <span className="font-semibold tabular-nums">
                {c.questions.published} / {c.questions.in_review} / {c.questions.draft}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Stale Articles Due Review</span>
              <span className="font-semibold tabular-nums">{c.articles.stale}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Stale Facts Due Review</span>
              <span className="font-semibold tabular-nums">{c.facts.stale}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ks-text-secondary)]">Stale MCQs Due Review</span>
              <span className="font-semibold tabular-nums">{c.questions.stale}</span>
            </div>
          </div>
          {c.questions.duplicate_hash_groups > 0 && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-warning">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Duplicate normalized hashes detected — review in Django Admin.
            </p>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
