import { useMutation, useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ArticleCard } from '../../components/content/ArticleCard'
import { BookmarkButton } from '../../components/content/BookmarkButton'
import { CategoryIcon } from '../../components/content/CategoryIcon'
import { QuizCard } from '../../components/content/QuizCard'
import { Skeleton } from '../../components/feedback/Skeleton'
import { SearchInput } from '../../components/forms/SearchInput'
import { GlassCard } from '../../components/glass/GlassCard'
import { GlassPanel } from '../../components/glass/GlassPanel'
import { ROUTES } from '../../config/navigation'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useAuth } from '../../hooks'
import { contentService } from '../../services/contentService'
import { quizService } from '../../services/quizService'
import { cn } from '../../utils/cn'

export default function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [heroSearch, setHeroSearch] = useState('')
  const [selectedOption, setSelectedOption] = useState(null)
  const [dailyResult, setDailyResult] = useState(null)
  const [currentFact, setCurrentFact] = useState(null)

  const categoriesQ = useQuery({
    queryKey: QUERY_KEYS.categories.list({ featured: true }),
    queryFn: () => contentService.getCategories({ featured: true, page_size: 8 }),
  })
  const dailyQQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.dailyQuestion,
    queryFn: () => quizService.getDailyQuestion(),
    retry: false,
  })
  const dailyFactQ = useQuery({
    queryKey: QUERY_KEYS.facts.daily,
    queryFn: () => contentService.getDailyFact(),
    retry: false,
  })
  const articlesQ = useQuery({
    queryKey: QUERY_KEYS.articles.list({ featured: true, page_size: 3 }),
    queryFn: () => contentService.getArticles({ featured: true, page_size: 3 }),
  })
  const quizzesQ = useQuery({
    queryKey: QUERY_KEYS.quizzes.list({ featured: true, page_size: 3 }),
    queryFn: () => quizService.getQuizzes({ featured: true, page_size: 3 }),
  })
  const currentAffairsQ = useQuery({
    queryKey: QUERY_KEYS.currentAffairs.list({ highlighted: true, page_size: 3 }),
    queryFn: () => contentService.getCurrentAffairs({ highlighted: true, page_size: 3 }),
  })

  const checkDailyMutation = useMutation({
    mutationFn: () =>
      quizService.checkDailyQuestion({
        question_id: dailyQQ.data.id,
        selected_option_id: selectedOption,
      }),
    onSuccess: (res) => setDailyResult(res),
  })

  const randomFactMutation = useMutation({
    mutationFn: (excludeId) => contentService.getRandomFact({ exclude_id: excludeId }),
    onSuccess: (fact) => setCurrentFact(fact),
  })

  const displayedFact = currentFact || dailyFactQ.data
  const categories = categoriesQ.data?.results || []
  const articles = articlesQ.data?.results || []
  const quizzes = quizzesQ.data?.results || []
  const currentAffairs = currentAffairsQ.data?.results || []

  const handleHeroSearch = (val) => {
    const trimmed = (val || heroSearch).trim()
    navigate(trimmed ? `${ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}` : ROUTES.SEARCH)
  }

  return (
    <div className="space-y-14 pb-4">
      {/* 1. Crystal Glass Hero + 3D Knowledge Sphere */}
      <GlassPanel
        variant="crystal"
        className="relative overflow-hidden rounded-[28px] p-6 sm:p-10 lg:p-12"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="accent" icon={Sparkles}>
              Learn Something New Every Day.
            </Badge>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--ks-text)] sm:text-5xl sm:leading-[1.12]">
              Verified General Knowledge for{' '}
              <span className="text-secondary">Curious Minds.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--ks-text-secondary)]">
              Explore structured India & world topics, source-cited educational guides,
              daily interesting facts, and fair server-evaluated quizzes built for
              students and exam aspirants.
            </p>

            <div className="flex max-w-lg flex-col gap-2.5 sm:flex-row">
              <SearchInput
                id="hero-global-search"
                name="heroSearch"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                onClear={() => setHeroSearch('')}
                onSubmit={handleHeroSearch}
                placeholder="Search polity, ISRO, rivers, history..."
                className="flex-1"
              />
              <Button onClick={() => handleHeroSearch(heroSearch)} className="shrink-0">
                Search
              </Button>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to={ROUTES.QUIZZES}>
                <Button variant="primary" rightIcon={ArrowRight}>
                  Start Daily Quiz
                </Button>
              </Link>
              <Link to={ROUTES.CATEGORIES}>
                <Button variant="secondary" leftIcon={Compass}>
                  Explore Categories
                </Button>
              </Link>
            </div>

            <div className="grid max-w-lg grid-cols-3 gap-2.5 pt-2">
              <div className="glass-clear rounded-xl px-3 py-2.5">
                <p className="font-heading text-base font-bold text-[var(--ks-text)]">16</p>
                <p className="text-[11px] font-medium text-[var(--ks-text-muted)]">GK Domains</p>
              </div>
              <div className="glass-clear rounded-xl px-3 py-2.5">
                <p className="font-heading text-base font-bold text-[var(--ks-text)]">100%</p>
                <p className="text-[11px] font-medium text-[var(--ks-text-muted)]">Source-Cited</p>
              </div>
              <div className="glass-clear rounded-xl px-3 py-2.5">
                <p className="font-heading text-base font-bold text-[var(--ks-text)]">Daily</p>
                <p className="text-[11px] font-medium text-[var(--ks-text-muted)]">Quizzes &amp; Facts</p>
              </div>
            </div>
          </div>

          <div className="ks-perspective relative hidden h-72 items-center justify-center sm:flex lg:col-span-5">
            <div className="ks-preserve-3d relative flex h-60 w-60 items-center justify-center">
              <div
                aria-hidden="true"
                className="h-44 w-44 rounded-full bg-gradient-to-tr from-primary/30 via-secondary/28 to-accent/25 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="ks-orbit-spin absolute h-56 w-56 rounded-full border border-secondary/45"
              />
              <div
                aria-hidden="true"
                className="ks-orbit-spin-reverse absolute h-44 w-44 rounded-full border border-accent/45"
              />
              <div
                aria-hidden="true"
                className="glass-crystal absolute flex h-28 w-28 items-center justify-center rounded-full shadow-2xl"
              >
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-white/80 via-secondary/35 to-primary/75 shadow-inner" />
              </div>
              <div className="glass-frosted ks-float-slow absolute -left-6 top-5 flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold">
                <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Source-Cited Guides
              </div>
              <div className="glass-smoked ks-float-delayed absolute -right-4 bottom-5 flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white">
                <Award className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Fair MCQ Quizzes
              </div>
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* 2. Featured Categories */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Explore Domains
            </p>
            <h2 className="font-heading mt-1 text-2xl font-bold text-[var(--ks-text)]">
              Featured GK Categories
            </h2>
          </div>
          <Link
            to={ROUTES.CATEGORIES}
            className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
          >
            View all categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoriesQ.isLoading
            ? Array.from({ length: 4 }).map((_, idx) => (
                <GlassCard key={idx} className="space-y-3 p-5">
                  <Skeleton className="h-11 w-11 rounded-xl" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3.5 w-full" />
                </GlassCard>
              ))
            : categories.map((cat) => (
                <Link key={cat.id} to={`/categories/${cat.slug}`} className="block h-full">
                  <GlassCard interactive className="flex h-full flex-col justify-between p-5">
                    <div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                        <CategoryIcon name={cat.icon_name} className="h-5 w-5" />
                      </div>
                      <h3 className="font-heading mt-3 text-base font-semibold text-[var(--ks-text)]">
                        {cat.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ks-text-secondary)]">
                        {cat.description}
                      </p>
                    </div>
                    <p className="mt-3 text-[11px] font-medium text-[var(--ks-text-muted)] tabular-nums">
                      {cat.article_count} Articles • {cat.quiz_count} Quizzes
                    </p>
                  </GlassCard>
                </Link>
              ))}
        </div>
      </section>

      {/* 3. Daily Discovery Split: Daily GK Question + Fact of the Day */}
      <section className="grid gap-6 lg:grid-cols-12">
        <GlassCard variant="crystal" className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="accent" icon={Sparkles}>
              Daily GK Question
            </Badge>
            {dailyQQ.data?.difficulty && (
              <Badge variant="neutral">{dailyQQ.data.difficulty}</Badge>
            )}
          </div>

          {dailyQQ.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : dailyQQ.data ? (
            <>
              <h2 className="font-heading text-lg font-semibold text-[var(--ks-text)] sm:text-xl">
                {dailyQQ.data.question_text}
              </h2>
              <fieldset className="space-y-2.5">
                <legend className="sr-only">Choose an answer</legend>
                {dailyQQ.data.options.map((opt) => {
                  const chosen = selectedOption === opt.id
                  const isCorrectOpt = dailyResult && dailyResult.correct_option_id === opt.id
                  const isWrongChosen = dailyResult && chosen && !dailyResult.is_correct

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(dailyResult)}
                      onClick={() => setSelectedOption(opt.id)}
                      className={cn(
                        'flex min-h-[46px] w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition disabled:cursor-default',
                        isCorrectOpt
                          ? 'border-success bg-success-soft/80 text-[#14532d]'
                          : isWrongChosen
                            ? 'border-error bg-error-soft/80 text-[#7f1d1d]'
                            : chosen
                              ? 'border-primary bg-primary-soft text-[var(--ks-text)]'
                              : 'border-[var(--ks-border)] bg-[var(--glass-clear-bg)] text-[var(--ks-text-secondary)] backdrop-blur-md hover:border-secondary',
                      )}
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-bold text-primary">
                        {opt.option_label}
                      </span>
                      <span className="flex-1">{opt.option_text}</span>
                      {isCorrectOpt && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      )}
                      {isWrongChosen && (
                        <XCircle className="h-4 w-4 shrink-0 text-error" aria-hidden="true" />
                      )}
                    </button>
                  )
                })}
              </fieldset>

              {dailyResult ? (
                <div
                  role="status"
                  className={cn(
                    'rounded-xl border p-3.5 text-sm',
                    dailyResult.is_correct
                      ? 'border-success/40 bg-[#dcfce7] text-[#14532d]'
                      : 'border-error/40 bg-[#fee2e2] text-[#7f1d1d]',
                  )}
                >
                  <p className="font-semibold">
                    {dailyResult.is_correct ? 'Correct answer!' : 'Not quite right.'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1f2937]">
                    {dailyResult.explanation}
                  </p>
                  {dailyResult.source?.url && (
                    <a
                      href={dailyResult.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary underline"
                    >
                      Source: {dailyResult.source.publisher}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : (
                <Button
                  disabled={!selectedOption}
                  isLoading={checkDailyMutation.isPending}
                  onClick={() => checkDailyMutation.mutate()}
                >
                  Check Answer
                </Button>
              )}
            </>
          ) : (
            <p className="text-sm text-[var(--ks-text-secondary)]">
              Connect the Django backend with seeded data to load today&apos;s Daily GK Question.
            </p>
          )}
        </GlassCard>

        <GlassCard variant="frosted" className="flex flex-col justify-between space-y-4 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="info">Fact of the Day</Badge>
              {displayedFact && (
                <BookmarkButton
                  targetType="FACT"
                  targetId={displayedFact.id}
                  initialBookmarked={displayedFact.is_bookmarked}
                />
              )}
            </div>

            {dailyFactQ.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : displayedFact ? (
              <>
                <h2 className="font-heading text-xl font-bold text-[var(--ks-text)]">
                  {displayedFact.title || 'Did You Know?'}
                </h2>
                <p className="text-base leading-relaxed text-[var(--ks-text-secondary)]">
                  {displayedFact.content}
                </p>
                {displayedFact.source && (
                  <p className="text-xs text-[var(--ks-text-muted)]">
                    Source:{' '}
                    {displayedFact.source.url ? (
                      <a
                        href={displayedFact.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-secondary hover:underline"
                      >
                        {displayedFact.source.publisher}
                      </a>
                    ) : (
                      displayedFact.source.publisher
                    )}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-[var(--ks-text-secondary)]">
                No daily fact loaded yet.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[var(--ks-border)] pt-4">
            <Button
              variant="outline"
              size="sm"
              leftIcon={RefreshCw}
              isLoading={randomFactMutation.isPending}
              onClick={() => randomFactMutation.mutate(displayedFact?.id)}
            >
              Random Fact
            </Button>
            <Link to={ROUTES.FACTS}>
              <Button variant="ghost" size="sm" rightIcon={ArrowRight}>
                Browse Facts
              </Button>
            </Link>
          </div>
        </GlassCard>
      </section>

      {/* 4. Featured Articles */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Study Guides
            </p>
            <h2 className="font-heading mt-1 text-2xl font-bold text-[var(--ks-text)]">
              Featured Educational Articles
            </h2>
          </div>
          <Link
            to={ROUTES.ARTICLES}
            className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
          >
            All articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articlesQ.isLoading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <GlassCard key={idx} className="space-y-3 p-5">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-14 w-full" />
                </GlassCard>
              ))
            : articles.map((article) => <ArticleCard key={article.id} article={article} />)}
        </div>
      </section>

      {/* 5. Popular Quizzes */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Test Yourself
            </p>
            <h2 className="font-heading mt-1 text-2xl font-bold text-[var(--ks-text)]">
              Popular Quizzes
            </h2>
          </div>
          <Link
            to={ROUTES.QUIZZES}
            className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
          >
            Browse quizzes <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {quizzesQ.isLoading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <GlassCard key={idx} className="space-y-3 p-5">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-10 w-full" />
                </GlassCard>
              ))
            : quizzes.map((quiz) => <QuizCard key={quiz.id} quiz={quiz} />)}
        </div>
      </section>

      {/* 6. Latest Current Affairs Highlights */}
      {currentAffairs.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                Reference Updates
              </p>
              <h2 className="font-heading mt-1 text-2xl font-bold text-[var(--ks-text)]">
                Current Affairs Highlights
              </h2>
            </div>
            <Link
              to={ROUTES.CURRENT_AFFAIRS}
              className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
            >
              View updates <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {currentAffairs.map((item) => (
              <Link key={item.id} to={`/current-affairs/${item.slug}`} className="block h-full">
                <GlassCard interactive className="flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="info">{item.section.replace('_', ' ')}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--ks-text-muted)] tabular-nums">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {item.published_date}
                      </span>
                    </div>
                    <h3 className="font-heading mt-3 text-base font-semibold text-[var(--ks-text)]">
                      {item.headline}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--ks-text-secondary)]">
                      {item.summary}
                    </p>
                  </div>
                  {item.sources?.[0] && (
                    <p className="mt-3 text-xs text-[var(--ks-text-muted)]">
                      Source: {item.sources[0].publisher}
                    </p>
                  )}
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 7. Learning Motivation CTA */}
      <GlassPanel variant="smoked" className="text-center text-white sm:p-12">
        <Badge variant="accent" icon={Sparkles}>
          Free Forever for Learners
        </Badge>
        <h2 className="font-heading mt-4 text-2xl font-bold sm:text-3xl">
          Build a daily learning habit that sticks.
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300">
          Track quiz accuracy, maintain streaks, bookmark revision articles, and unlock
          achievements on your personal student dashboard.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {isAuthenticated ? (
            <Link to={ROUTES.DASHBOARD}>
              <Button variant="accent" rightIcon={ArrowRight}>
                Open Student Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to={ROUTES.REGISTER}>
                <Button variant="accent" rightIcon={ArrowRight}>
                  Create Free Account
                </Button>
              </Link>
              <Link to={ROUTES.ABOUT}>
                <Button
                  variant="outline"
                  className="border-white/25 text-white hover:bg-white/10"
                >
                  Learn Our Mission
                </Button>
              </Link>
            </>
          )}
        </div>
      </GlassPanel>
    </div>
  )
}
