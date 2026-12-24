import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Clock, Flag, Send } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { Modal } from '../../components/feedback/Modal'
import { ProgressBar } from '../../components/feedback/ProgressBar'
import { GlassCard } from '../../components/glass/GlassCard'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useToast } from '../../hooks'
import { quizService } from '../../services/quizService'
import { cn } from '../../utils/cn'

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export default function QuizAttemptPage() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const [index, setIndex] = useState(0)
  const [localSelections, setLocalSelections] = useState({})
  const [flagged, setFlagged] = useState({})
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const attemptQ = useQuery({
    queryKey: QUERY_KEYS.attempts.detail(attemptId),
    queryFn: () => quizService.getAttempt(attemptId),
    enabled: !submitted,
    retry: false,
  })

  const selections = {
    ...(attemptQ.data?.saved_selections || {}),
    ...localSelections,
  }

  const expiresAtMs = attemptQ.data?.expires_at
    ? new Date(attemptQ.data.expires_at).getTime()
    : null
  const secondsLeft =
    expiresAtMs !== null ? Math.max(0, Math.floor((expiresAtMs - nowMs) / 1000)) : null

  const submitMutation = useMutation({
    mutationFn: () =>
      quizService.submitAttempt(attemptId, {
        answers: Object.entries(selections).map(([qId, optId]) => ({
          question_id: Number(qId),
          selected_option_id: optId,
        })),
      }),
    onSuccess: (res) => {
      setSubmitted(true)
      queryClient.cancelQueries({ queryKey: QUERY_KEYS.attempts.detail(attemptId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.all })
      queryClient.invalidateQueries({ queryKey: ['attempts', 'list'] })
      if (res.newly_unlocked_achievements?.length > 0) {
        addToast({
          variant: 'success',
          title: `Achievement unlocked: ${res.newly_unlocked_achievements[0].name}!`,
        })
      }
      navigate(`/attempts/${attemptId}/result`, { replace: true })
    },
    onError: (err) => {
      if (err?.status === 409) {
        navigate(`/attempts/${attemptId}/result`, { replace: true })
        return
      }
      addToast({ variant: 'error', title: 'Submission failed', message: err?.message })
    },
  })

  const saveAnswer = useCallback(
    (questionId, optionId) => {
      setLocalSelections((prev) => ({ ...prev, [String(questionId)]: optionId }))
      quizService
        .saveAnswer(attemptId, { question_id: questionId, selected_option_id: optionId })
        .catch(() => {})
    },
    [attemptId],
  )

  // Countdown tick synced directly from server expires_at timestamp
  useEffect(() => {
    if (expiresAtMs === null || submitMutation.isPending) return undefined
    const id = setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => clearInterval(id)
  }, [expiresAtMs, submitMutation.isPending])

  useEffect(() => {
    if (secondsLeft === 0 && expiresAtMs !== null && !submitMutation.isPending) {
      submitMutation.mutate()
    }
  }, [secondsLeft, expiresAtMs, submitMutation])

  if (attemptQ.isLoading) return <LoadingSpinner fullScreen label="Loading quiz..." />
  if (attemptQ.isError || !attemptQ.data) {
    return (
      <ErrorState
        title="Quiz attempt unavailable"
        message={attemptQ.error?.message || 'This attempt may already be submitted.'}
        onRetry={() => navigate(`/attempts/${attemptId}/result`)}
      />
    )
  }

  const attempt = attemptQ.data
  const questions = attempt.questions || []
  const currentQ = questions[index]
  const answeredCount = Object.values(selections).filter(Boolean).length
  const unansweredCount = questions.length - answeredCount
  const currentSelection = currentQ ? selections[String(currentQ.id)] : null
  const isFlagged = currentQ ? Boolean(flagged[currentQ.id]) : false

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <GlassCard className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Focus Mode • Question {index + 1} of {questions.length}
            </p>
            <h1 className="font-heading text-xl font-bold text-[var(--ks-text)]">
              {attempt.title}
            </h1>
          </div>
          {secondsLeft !== null && (
            <Badge
              variant={secondsLeft < 30 ? 'error' : secondsLeft < 90 ? 'warning' : 'info'}
              icon={Clock}
              className="tabular-nums text-sm px-3 py-1"
            >
              {formatTimer(secondsLeft)}
            </Badge>
          )}
        </div>
        <ProgressBar
          value={answeredCount}
          max={questions.length}
          label={`${answeredCount} of ${questions.length} answered`}
          showValue
        />
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="flex flex-col justify-between space-y-6 bg-[var(--ks-surface)]/92 p-6 lg:col-span-8">
          {currentQ && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">Q{index + 1}</Badge>
                  <Badge variant="neutral">{currentQ.difficulty}</Badge>
                </div>
                <Button
                  variant={isFlagged ? 'accent' : 'ghost'}
                  size="sm"
                  leftIcon={Flag}
                  onClick={() =>
                    setFlagged((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))
                  }
                >
                  {isFlagged ? 'Flagged' : 'Flag for review'}
                </Button>
              </div>

              <h2 className="font-heading text-lg font-semibold leading-snug text-[var(--ks-text)] sm:text-xl">
                {currentQ.question_text}
              </h2>

              <fieldset className="space-y-3">
                <legend className="sr-only">Answer options</legend>
                {currentQ.options.map((opt) => {
                  const chosen = currentSelection === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => saveAnswer(currentQ.id, opt.id)}
                      className={cn(
                        'flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition',
                        chosen
                          ? 'border-primary bg-primary-soft font-medium text-[var(--ks-text)] ring-1 ring-primary'
                          : 'border-[var(--ks-border)] bg-[var(--ks-surface)] text-[var(--ks-text-secondary)] hover:border-secondary',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                          chosen ? 'bg-primary text-white' : 'bg-primary-soft text-primary',
                        )}
                      >
                        {opt.option_label}
                      </span>
                      <span>{opt.option_text}</span>
                    </button>
                  )
                })}
              </fieldset>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ks-border)] pt-5">
            <Button
              variant="outline"
              leftIcon={ArrowLeft}
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>
            <div className="flex items-center gap-2">
              {index < questions.length - 1 ? (
                <Button
                  rightIcon={ArrowRight}
                  onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Next
                </Button>
              ) : (
                <Button
                  variant="accent"
                  rightIcon={Send}
                  onClick={() => setConfirmOpen(true)}
                >
                  Submit Quiz
                </Button>
              )}
            </div>
          </div>
        </GlassCard>

        <aside className="min-w-0 lg:col-span-4">
          <GlassCard className="space-y-4 p-5">
            <h2 className="font-heading text-sm font-semibold text-[var(--ks-text)]">
              Question Palette
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = Boolean(selections[String(q.id)])
                const flag = Boolean(flagged[q.id])
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Jump to question ${idx + 1}${answered ? ' (answered)' : ''}${flag ? ' (flagged)' : ''}`}
                    className={cn(
                      'h-10 cursor-pointer rounded-lg border text-xs font-bold tabular-nums transition',
                      idx === index
                        ? 'border-primary ring-2 ring-secondary'
                        : 'border-[var(--ks-border)]',
                      flag
                        ? 'bg-accent text-[#172033]'
                        : answered
                          ? 'bg-primary text-white'
                          : 'bg-[var(--ks-surface)] text-[var(--ks-text-secondary)]',
                    )}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>
            <Button
              variant="accent"
              size="sm"
              className="w-full"
              leftIcon={Send}
              onClick={() => setConfirmOpen(true)}
            >
              Finish & Submit
            </Button>
          </GlassCard>
        </aside>
      </div>

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Submit Quiz Attempt?"
        description={
          unansweredCount > 0
            ? `You have ${unansweredCount} unanswered question(s). Submitting will finalize your score on the server.`
            : 'All questions are answered. Ready to submit for server grading?'
        }
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              className="border-white/25 text-white hover:bg-white/10"
            >
              Keep Reviewing
            </Button>
            <Button
              variant="accent"
              isLoading={submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
            >
              Submit Now
            </Button>
          </>
        }
      />
    </div>
  )
}
