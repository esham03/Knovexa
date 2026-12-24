import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowRight, Clock, HelpCircle, ShieldCheck } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassPanel } from '../../components/glass/GlassPanel'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useAuth, useToast } from '../../hooks'
import { quizService } from '../../services/quizService'

export default function QuizDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { addToast } = useToast()

  const quizQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.detail(slug),
    queryFn: () => quizService.getQuiz(slug),
  })

  const startMutation = useMutation({
    mutationFn: () => quizService.startQuiz(slug),
    onSuccess: (attempt) => navigate(`/attempts/${attempt.attempt_id}`),
    onError: (err) =>
      addToast({ variant: 'error', title: 'Could not start quiz', message: err?.message }),
  })

  if (quizQ.isLoading) return <LoadingSpinner fullScreen label="Loading quiz..." />
  if (quizQ.isError || !quizQ.data) return <ErrorState title="Quiz not found" onRetry={quizQ.refetch} />

  const quiz = quizQ.data

  const handleStart = () => {
    if (!isAuthenticated) {
      addToast({ variant: 'info', title: 'Sign in to start this quiz and track your score.' })
      navigate(ROUTES.LOGIN, { state: { from: { pathname: `/quizzes/${slug}` } } })
      return
    }
    startMutation.mutate()
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <GlassPanel variant="crystal" className="space-y-6">
        <PageHeader
          breadcrumbs={[
            { label: 'Home', to: ROUTES.HOME },
            { label: 'Quizzes', to: ROUTES.QUIZZES },
            { label: quiz.title },
          ]}
          eyebrow={quiz.category?.name || 'General Knowledge Quiz'}
          title={quiz.title}
          description={quiz.description}
        />

        <div className="flex flex-wrap gap-3 text-sm">
          <Badge variant="info">{quiz.difficulty}</Badge>
          <Badge variant="neutral" icon={HelpCircle}>
            {quiz.question_count} Questions
          </Badge>
          <Badge variant="neutral" icon={Clock}>
            {quiz.is_timed && quiz.time_limit_seconds
              ? `${Math.ceil(quiz.time_limit_seconds / 60)} min limit`
              : 'Untimed'}
          </Badge>
          {quiz.user_attempt_count > 0 && (
            <Badge variant="secondary">Attempted {quiz.user_attempt_count}× before</Badge>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-secondary/20 bg-secondary-soft/60 p-4 text-xs leading-relaxed text-[#1e3a8a]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
          <span>
            Answers are evaluated strictly on the server after you submit. Explanations
            and verified source references appear on your review page once finalized.
          </span>
        </div>

        <Button
          size="lg"
          rightIcon={ArrowRight}
          isLoading={startMutation.isPending}
          onClick={handleStart}
        >
          {isAuthenticated ? 'Begin Quiz Attempt' : 'Log In to Begin Quiz'}
        </Button>
      </GlassPanel>
    </div>
  )
}
