import { useQuery } from '@tanstack/react-query'
import { Award, Bookmark, BookOpen, CheckCircle2, Flame, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState } from '../../components/feedback/EmptyState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { ProgressBar } from '../../components/feedback/ProgressBar'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { localStore } from '../../data/localStore'
import { dashboardService } from '../../services/dashboardService'
import { quizService } from '../../services/quizService'

export default function DashboardPage() {
  const user = localStore.getProfile()

  const summaryQ = useQuery({
    queryKey: QUERY_KEYS.dashboard.summary,
    queryFn: () => dashboardService.getSummary(),
  })
  const analyticsQ = useQuery({
    queryKey: QUERY_KEYS.dashboard.analytics('30d'),
    queryFn: () => dashboardService.getAnalytics('30d'),
  })
  const progressQ = useQuery({
    queryKey: QUERY_KEYS.dashboard.progress,
    queryFn: () => dashboardService.getProgress(),
  })
  const achievementsQ = useQuery({
    queryKey: QUERY_KEYS.dashboard.achievements,
    queryFn: () => dashboardService.getAchievements(),
  })
  const historyQ = useQuery({
    queryKey: QUERY_KEYS.attempts.list({ page_size: 5 }),
    queryFn: () => quizService.getAttempts({ page_size: 5 }),
  })

  if (summaryQ.isLoading) {
    return <LoadingSpinner fullScreen label="Loading dashboard..." />
  }

  const s = summaryQ.data || {}
  const analytics = analyticsQ.data || {}
  const progress = progressQ.data || []
  const earned = achievementsQ.data?.earned || []
  const locked = achievementsQ.data?.locked || []
  const recent = historyQ.data?.results || []

  const kpis = [
    { label: 'Quizzes Taken', value: s.total_quizzes_attempted ?? 0, icon: CheckCircle2, color: 'text-primary' },
    { label: 'Avg Accuracy', value: `${s.overall_accuracy ?? 0}%`, icon: Target, color: 'text-secondary' },
    { label: 'Current Streak', value: `${s.current_streak ?? 0}d`, icon: Flame, color: 'text-accent-text' },
    { label: 'Bookmarks', value: s.bookmarks_count ?? 0, icon: Bookmark, color: 'text-info' },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Student Progress"
        title={`Welcome back, ${user?.full_name || 'Learner'}`}
        description="Track your quiz accuracy, daily streak, category mastery, and unlocked achievements."
        actions={
          <Link to={ROUTES.QUIZZES}>
            <Button>Take a Quiz</Button>
          </Link>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <GlassCard key={kpi.label} className="space-y-2 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ks-text-muted)]">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.color}`} aria-hidden="true" />
              </div>
              <p className="font-heading text-2xl font-bold text-[var(--ks-text)] tabular-nums sm:text-3xl">
                {kpi.value}
              </p>
            </GlassCard>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="space-y-4 p-5">
          <h2 className="font-heading text-base font-semibold text-[var(--ks-text)]">
            Accuracy Trend (Last 30 Days)
          </h2>
          {analytics.accuracy_trend?.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.accuracy_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <RechartsTooltip />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="#183B66"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#F59E0B' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No quiz data yet"
              description="Complete your first quiz to visualize your accuracy trend."
            />
          )}
        </GlassCard>

        <GlassCard className="space-y-4 p-5">
          <h2 className="font-heading text-base font-semibold text-[var(--ks-text)]">
            Category Accuracy (%)
          </h2>
          {analytics.category_performance?.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.category_performance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <RechartsTooltip />
                  <Bar dataKey="accuracy" fill="#4D8DCE" radius={[8, 8, 0, 0]} maxBarSize={64} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No category breakdown yet"
              description="Take quizzes across categories to discover your strengths."
            />
          )}
        </GlassCard>
      </div>

      {/* Category Progress & Recent Attempts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="space-y-4 p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-secondary" aria-hidden="true" />
            <h2 className="font-heading text-base font-semibold">Category Progress</h2>
          </div>
          {progress.length === 0 ? (
            <p className="text-sm text-[var(--ks-text-secondary)]">No progress logged yet.</p>
          ) : (
            <div className="space-y-3">
              {progress.slice(0, 6).map((item) => (
                <ProgressBar
                  key={item.category.id}
                  label={item.category.name}
                  value={item.progress_pct}
                  max={100}
                  showValue
                />
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-semibold">Recent Quiz Attempts</h2>
            <Link to={ROUTES.QUIZ_HISTORY} className="text-xs font-semibold text-secondary hover:underline">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-[var(--ks-text-secondary)]">
              You haven&apos;t completed a quiz yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[var(--ks-border)] text-xs text-[var(--ks-text-muted)]">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Quiz</th>
                    <th className="py-2 pr-4 font-semibold">Score</th>
                    <th className="py-2 pr-4 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ks-border)]">
                  {recent.map((att) => (
                    <tr key={att.id}>
                      <td className="py-2.5 pr-4 font-medium text-[var(--ks-text)]">
                        {att.title_snapshot}
                      </td>
                      <td className="py-2.5 pr-4 tabular-nums">
                        {att.status === 'IN_PROGRESS' ? '—' : `${Math.round(att.percentage)}%`}
                      </td>
                      <td className="py-2.5 pr-4">
                        <Badge variant={att.status === 'SUBMITTED' ? 'success' : 'warning'}>
                          {att.status}
                        </Badge>
                      </td>
                      <td className="py-2.5">
                        <Link
                          to={
                            att.status === 'IN_PROGRESS'
                              ? `/attempts/${att.id}`
                              : `/attempts/${att.id}/result`
                          }
                          className="text-xs font-semibold text-secondary hover:underline"
                        >
                          {att.status === 'IN_PROGRESS' ? 'Resume' : 'Review'}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Achievements */}
      <GlassCard className="space-y-4 p-5">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-accent-text" aria-hidden="true" />
          <h2 className="font-heading text-base font-semibold">Achievements</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {earned.map((ach) => (
            <div
              key={ach.code}
              className="rounded-xl border border-accent/35 bg-accent-soft/50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-sm font-semibold text-[var(--ks-text)]">
                  {ach.name}
                </span>
                <Badge variant="accent">Earned</Badge>
              </div>
              <p className="mt-1 text-xs text-[var(--ks-text-secondary)]">{ach.description}</p>
            </div>
          ))}
          {locked.map((ach) => (
            <div
              key={ach.code}
              className="rounded-xl border border-[var(--ks-border)] bg-[var(--ks-surface)]/55 p-4 opacity-85"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-sm font-semibold text-[var(--ks-text)]">
                  {ach.name}
                </span>
                <Badge variant="neutral">Locked</Badge>
              </div>
              <p className="mt-1 text-xs text-[var(--ks-text-secondary)]">{ach.description}</p>
              <ProgressBar
                className="mt-3"
                label={`${ach.current_value} / ${ach.criteria_threshold}`}
                value={ach.current_value}
                max={ach.criteria_threshold}
              />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
