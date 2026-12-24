import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowRight, Shuffle, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { QuizCard } from '../../components/content/QuizCard'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Select } from '../../components/forms/Select'
import { GlassCard } from '../../components/glass/GlassCard'
import { GlassPanel } from '../../components/glass/GlassPanel'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useAuth, useToast } from '../../hooks'
import { contentService } from '../../services/contentService'
import { quizService } from '../../services/quizService'

export default function QuizzesPage() {
  const { isAuthenticated } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [randomCount, setRandomCount] = useState('5')
  const [randomDiff, setRandomDiff] = useState('')

  const catsQ = useQuery({
    queryKey: QUERY_KEYS.categories.list({ all: true }),
    queryFn: () => contentService.getCategories({ page_size: 30 }),
  })
  const dailyQuizQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.daily,
    queryFn: () => quizService.getDailyQuiz(),
    retry: false,
  })
  const quizzesQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.list({ category, difficulty }),
    queryFn: () =>
      quizService.getQuizzes({
        page_size: 20,
        ...(category ? { category } : {}),
        ...(difficulty ? { difficulty } : {}),
      }),
  })

  const randomStart = useMutation({
    mutationFn: () =>
      quizService.startRandomQuiz({
        question_count: Number(randomCount),
        difficulty: randomDiff,
        category_slug: category,
      }),
    onSuccess: (data) => navigate(`/attempts/${data.attempt_id}`),
    onError: (err) =>
      addToast({ variant: 'error', title: 'Could not start random quiz', message: err?.message }),
  })

  const handleRandomClick = () => {
    if (!isAuthenticated) {
      addToast({ variant: 'info', title: 'Sign in to start a quiz and save your score.' })
      navigate(ROUTES.LOGIN)
      return
    }
    randomStart.mutate()
  }

  const categoryOptions = (catsQ.data?.results || []).map((c) => ({
    value: c.slug,
    label: c.name,
  }))
  const quizzes = quizzesQ.data?.results || []

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Server-Evaluated Practice"
        title="GK Quizzes"
        description="Test your knowledge with category drills, timed challenges, daily quizzes, and custom random sets. Correct answers are never exposed before submission."
        breadcrumbs={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Quizzes' }]}
      />

      {dailyQuizQ.data && (
        <GlassPanel variant="crystal" className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <Badge variant="accent" icon={Sparkles}>Daily Quiz</Badge>
            <h2 className="font-heading text-2xl font-bold text-[var(--ks-text)]">
              {dailyQuizQ.data.title}
            </h2>
            <p className="max-w-xl text-sm text-[var(--ks-text-secondary)]">
              {dailyQuizQ.data.description}
            </p>
          </div>
          <Link to={`/quizzes/${dailyQuizQ.data.slug}`}>
            <Button variant="accent" rightIcon={ArrowRight}>
              Take Daily Quiz
            </Button>
          </Link>
        </GlassPanel>
      )}

      {/* Custom Random Quiz Builder */}
      <GlassCard className="grid items-end gap-4 p-5 md:grid-cols-12">
        <div className="md:col-span-3">
          <Select
            label="Category (Optional)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="All categories"
            options={categoryOptions}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            label="Difficulty"
            value={randomDiff}
            onChange={(e) => {
              setRandomDiff(e.target.value)
              setDifficulty(e.target.value)
            }}
            placeholder="Any difficulty"
            options={[
              { value: 'EASY', label: 'Easy' },
              { value: 'MEDIUM', label: 'Medium' },
              { value: 'HARD', label: 'Hard' },
            ]}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            label="Random Question Count"
            value={randomCount}
            onChange={(e) => setRandomCount(e.target.value)}
            options={[
              { value: '5', label: '5 Questions' },
              { value: '10', label: '10 Questions' },
              { value: '15', label: '15 Questions' },
              { value: '20', label: '20 Questions' },
            ]}
          />
        </div>
        <div className="md:col-span-3">
          <Button
            leftIcon={Shuffle}
            isLoading={randomStart.isPending}
            onClick={handleRandomClick}
            className="w-full"
          >
            Start Random Quiz
          </Button>
        </div>
      </GlassCard>

      {quizzesQ.isError ? (
        <ErrorState onRetry={quizzesQ.refetch} />
      ) : quizzesQ.isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <GlassCard key={i} className="space-y-3 p-5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-6 w-3/4" />
            </GlassCard>
          ))}
        </div>
      ) : quizzes.length === 0 ? (
        <EmptyState title="No quizzes match your filters" />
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
