import { ArrowRight, Clock, HelpCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { GlassCard } from '../glass/GlassCard'

const DIFF_VARIANT = {
  EASY: 'success',
  MEDIUM: 'warning',
  HARD: 'error',
  MIXED: 'info',
}

export function QuizCard({ quiz }) {
  return (
    <GlassCard interactive className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={DIFF_VARIANT[quiz.difficulty] || 'neutral'}>
            {quiz.difficulty}
          </Badge>
          {quiz.quiz_type === 'DAILY' && <Badge variant="accent">Daily Quiz</Badge>}
          {quiz.category && <Badge variant="neutral">{quiz.category.name}</Badge>}
        </div>
        <h3 className="font-heading mt-3 text-lg font-semibold text-[var(--ks-text)]">
          {quiz.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-[var(--ks-text-secondary)]">
          {quiz.description}
        </p>
      </div>

      <div className="mt-5 space-y-3 border-t border-[var(--ks-border)] pt-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ks-text-muted)] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {quiz.question_count} Questions
          </span>
          {quiz.is_timed && quiz.time_limit_seconds ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {Math.ceil(quiz.time_limit_seconds / 60)} min
            </span>
          ) : (
            <span>Untimed</span>
          )}
        </div>
        <Link to={`/quizzes/${quiz.slug}`} className="block">
          <Button variant="primary" size="sm" rightIcon={ArrowRight} className="w-full">
            Start Quiz
          </Button>
        </Link>
      </div>
    </GlassCard>
  )
}
