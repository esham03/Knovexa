import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, ExternalLink, RotateCcw, Trophy, XCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { ProgressBar } from '../../components/feedback/ProgressBar'
import { GlassCard } from '../../components/glass/GlassCard'
import { GlassPanel } from '../../components/glass/GlassPanel'
import { ROUTES } from '../../config/navigation'
import { quizService } from '../../services/quizService'
import { cn } from '../../utils/cn'

export default function QuizResultPage() {
  const { attemptId } = useParams()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['attempt-result', attemptId],
    queryFn: () => quizService.getAttemptResult(attemptId),
  })

  if (isLoading) return <LoadingSpinner fullScreen label="Loading quiz results..." />
  if (isError || !data) return <ErrorState title="Result unavailable" onRetry={refetch} />

  const pct = Number(data.percentage || 0)

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <GlassPanel variant="crystal" className="space-y-5 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-text">
          <Trophy className="h-7 w-7" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            {data.status === 'EXPIRED' ? 'Time Expired — Auto-Graded' : 'Quiz Completed'}
          </p>
          <h1 className="font-heading mt-1 text-2xl font-bold text-[var(--ks-text)] sm:text-3xl">
            {data.title_snapshot}
          </h1>
        </div>

        <p className="font-heading text-5xl font-bold text-primary tabular-nums">
          {pct.toFixed(0)}%
        </p>

        <div className="mx-auto max-w-sm">
          <ProgressBar value={pct} max={100} label="Accuracy Score" showValue />
        </div>

        <div className="flex flex-wrap justify-center gap-3 text-sm tabular-nums">
          <Badge variant="success">Correct: {data.correct_count}</Badge>
          <Badge variant="error">Incorrect: {data.incorrect_count}</Badge>
          <Badge variant="neutral">Unanswered: {data.unanswered_count}</Badge>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {data.quiz_slug && (
            <Link to={`/quizzes/${data.quiz_slug}`}>
              <Button leftIcon={RotateCcw}>Retake Quiz</Button>
            </Link>
          )}
          <Link to={ROUTES.DASHBOARD}>
            <Button variant="secondary">View Dashboard</Button>
          </Link>
        </div>
      </GlassPanel>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
          Answer Review & Explanations
        </h2>
        {data.items.map((item) => (
          <GlassCard key={item.question_id} className="space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="primary">Q{item.question_order}</Badge>
                <Badge variant={item.is_correct ? 'success' : 'error'}>
                  {item.is_correct ? 'Correct' : item.selected_option_id ? 'Incorrect' : 'Unanswered'}
                </Badge>
              </div>
              {item.is_correct ? (
                <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-error" aria-hidden="true" />
              )}
            </div>

            <h3 className="font-heading text-base font-semibold text-[var(--ks-text)]">
              {item.question_text}
            </h3>

            <ul className="space-y-2 text-sm">
              {item.options.map((opt) => {
                const isCorrect = opt.id === item.correct_option_id
                const isSelected = opt.id === item.selected_option_id
                return (
                  <li
                    key={opt.id}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border px-3 py-2',
                      isCorrect
                        ? 'border-success bg-success-soft/75 text-[#14532d] font-medium'
                        : isSelected && !isCorrect
                          ? 'border-error bg-error-soft/75 text-[#7f1d1d]'
                          : 'border-[var(--ks-border)] text-[var(--ks-text-secondary)]',
                    )}
                  >
                    <span className="font-bold">{opt.option_label}.</span>
                    <span className="flex-1">{opt.option_text}</span>
                    {isCorrect && <span className="text-xs font-semibold">Correct</span>}
                    {isSelected && !isCorrect && (
                      <span className="text-xs font-semibold">Your answer</span>
                    )}
                  </li>
                )
              })}
            </ul>

            {item.explanation && (
              <p className="rounded-xl bg-primary-soft/60 p-3 text-xs leading-relaxed text-[var(--ks-text-secondary)]">
                <strong className="text-[var(--ks-text)]">Explanation:</strong>{' '}
                {item.explanation}
              </p>
            )}
            {item.source?.url && (
              <a
                href={item.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
              >
                Source: {item.source.publisher}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </GlassCard>
        ))}
      </section>
    </div>
  )
}
