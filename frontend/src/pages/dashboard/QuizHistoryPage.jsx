import { useQuery } from '@tanstack/react-query'
import { History } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { EmptyState } from '../../components/feedback/EmptyState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { Pagination } from '../../components/navigation/Pagination'
import { QUERY_KEYS } from '../../config/queryKeys'
import { quizService } from '../../services/quizService'

export default function QuizHistoryPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.attempts.list({ page }),
    queryFn: () => quizService.getAttempts({ page }),
  })

  const attempts = data?.results || []
  const totalPages = data?.count ? Math.ceil(data.count / 12) : 1

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attempt Log"
        title="Quiz History"
        description="Review every past quiz attempt, score, and verified explanation."
      />

      {isLoading ? (
        <LoadingSpinner label="Loading quiz history..." />
      ) : attempts.length === 0 ? (
        <EmptyState
          icon={History}
          title="No quiz attempts yet"
          description="Your completed and in-progress quizzes will appear here."
        />
      ) : (
        <>
          <GlassCard className="overflow-x-auto p-4 sm:p-5">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--ks-border)] text-xs text-[var(--ks-text-muted)]">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Quiz</th>
                  <th className="py-2 pr-4 font-semibold">Mode</th>
                  <th className="py-2 pr-4 font-semibold">Score</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ks-border)]">
                {attempts.map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 pr-4 font-medium text-[var(--ks-text)]">
                      {att.title_snapshot}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--ks-text-muted)]">
                      {att.attempt_mode}
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {att.status === 'IN_PROGRESS' ? '—' : `${Math.round(att.percentage)}%`}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={att.status === 'SUBMITTED' ? 'success' : 'warning'}>
                        {att.status}
                      </Badge>
                    </td>
                    <td className="py-3">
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
          </GlassCard>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
