import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { LoadingSpinner } from '../components/feedback/LoadingSpinner'
import { ROUTES } from '../config/navigation'
import { PublicLayout } from '../layouts/PublicLayout'
import { StudentLayout } from '../layouts/StudentLayout'

const HomePage = lazy(() => import('../pages/home/HomePage'))
const AboutPage = lazy(() => import('../pages/about/AboutPage'))
const EditorialPolicyPage = lazy(() => import('../pages/about/EditorialPolicyPage'))
const SourcesPage = lazy(() => import('../pages/about/SourcesPage'))
const PrivacyPage = lazy(() => import('../pages/about/PrivacyPage'))
const CategoriesPage = lazy(() => import('../pages/categories/CategoriesPage'))
const CategoryDetailPage = lazy(() => import('../pages/categories/CategoryDetailPage'))
const TopicHubPage = lazy(() => import('../pages/categories/TopicHubPage'))
const ArticlesPage = lazy(() => import('../pages/articles/ArticlesPage'))
const ArticleDetailPage = lazy(() => import('../pages/articles/ArticleDetailPage'))
const FactsPage = lazy(() => import('../pages/articles/FactsPage'))
const QuizzesPage = lazy(() => import('../pages/quizzes/QuizzesPage'))
const QuizDetailPage = lazy(() => import('../pages/quizzes/QuizDetailPage'))
const QuizAttemptPage = lazy(() => import('../pages/quizzes/QuizAttemptPage'))
const QuizResultPage = lazy(() => import('../pages/quizzes/QuizResultPage'))
const CurrentAffairsPage = lazy(() => import('../pages/current-affairs/CurrentAffairsPage'))
const CurrentAffairDetailPage = lazy(() => import('../pages/current-affairs/CurrentAffairDetailPage'))
const MonthlySummaryPage = lazy(() => import('../pages/current-affairs/MonthlySummaryPage'))
const SearchPage = lazy(() => import('../pages/search/SearchPage'))
const ProfilePage = lazy(() => import('../pages/auth/ProfilePage'))
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'))
const BookmarksPage = lazy(() => import('../pages/dashboard/BookmarksPage'))
const QuizHistoryPage = lazy(() => import('../pages/dashboard/QuizHistoryPage'))
const NotFoundPage = lazy(() => import('../pages/not-found/NotFoundPage'))
const DesignSystemPreview = lazy(() => import('../preview/DesignSystemPreview'))

const STATIC_TITLES = {
  [ROUTES.HOME]: 'KNOVEXA — Ignite the Mind. Shape the Future.',
  [ROUTES.ABOUT]: 'About | KNOVEXA',
  [ROUTES.EDITORIAL_POLICY]: 'Editorial Policy | KNOVEXA',
  [ROUTES.SOURCES]: 'Trusted Sources | KNOVEXA',
  [ROUTES.PRIVACY]: 'Privacy | KNOVEXA',
  [ROUTES.CATEGORIES]: 'GK Categories | KNOVEXA',
  [ROUTES.ARTICLES]: 'Educational Articles | KNOVEXA',
  [ROUTES.FACTS]: 'Interesting Facts | KNOVEXA',
  [ROUTES.QUIZZES]: 'GK Quizzes | KNOVEXA',
  [ROUTES.CURRENT_AFFAIRS]: 'Current Affairs | KNOVEXA',
  [ROUTES.SEARCH]: 'Search | KNOVEXA',
  [ROUTES.DASHBOARD]: 'Dashboard | KNOVEXA',
  [ROUTES.BOOKMARKS]: 'Bookmarks | KNOVEXA',
  [ROUTES.QUIZ_HISTORY]: 'Quiz History | KNOVEXA',
  [ROUTES.PROFILE]: 'Preferences | KNOVEXA',
  [ROUTES.DESIGN_SYSTEM]: 'Design System Preview | KNOVEXA',
}

function setMetaTag(attrName, attrValue, content) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function RouteTitleSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    let title = STATIC_TITLES[pathname]
    if (!title) {
      if (pathname.startsWith('/categories/')) {
        title = 'Category Details | KNOVEXA'
      } else if (pathname.startsWith('/topics/')) {
        title = 'Topic Hub | KNOVEXA'
      } else if (pathname.startsWith('/articles/')) {
        title = 'Article | KNOVEXA'
      } else if (pathname.startsWith('/quizzes/')) {
        title = 'Quiz Details | KNOVEXA'
      } else if (pathname.startsWith('/current-affairs/monthly/')) {
        title = 'Monthly Current Affairs | KNOVEXA'
      } else if (pathname.startsWith('/current-affairs/')) {
        title = 'Current Affairs Brief | KNOVEXA'
      } else if (pathname.includes('/result')) {
        title = 'Quiz Result | KNOVEXA'
      } else if (pathname.startsWith('/attempts/')) {
        title = 'Quiz Attempt | KNOVEXA'
      } else {
        title = '404 — Page Not Found | KNOVEXA'
      }
    }
    document.title = title
    const description =
      'KNOVEXA — Ignite the Mind. Shape the Future. Knowledge. Innovation. Intelligence.'
    setMetaTag('name', 'description', description)
    setMetaTag('property', 'og:title', title)
    setMetaTag('property', 'og:description', description)
  }, [pathname])

  return null
}

export function AppRouter() {
  return (
    <ErrorBoundary>
      <RouteTitleSync />
      <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
        <Routes>
          <Route path={ROUTES.DESIGN_SYSTEM} element={<DesignSystemPreview />} />

          {/* Public Layout Routes (No Auth Required) */}
          <Route element={<PublicLayout />}>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.ABOUT} element={<AboutPage />} />
            <Route path={ROUTES.EDITORIAL_POLICY} element={<EditorialPolicyPage />} />
            <Route path={ROUTES.SOURCES} element={<SourcesPage />} />
            <Route path={ROUTES.PRIVACY} element={<PrivacyPage />} />
            <Route path={ROUTES.CATEGORIES} element={<CategoriesPage />} />
            <Route path={ROUTES.CATEGORY_DETAIL} element={<CategoryDetailPage />} />
            <Route path={ROUTES.TOPIC_DETAIL} element={<TopicHubPage />} />
            <Route path={ROUTES.ARTICLES} element={<ArticlesPage />} />
            <Route path={ROUTES.ARTICLE_DETAIL} element={<ArticleDetailPage />} />
            <Route path={ROUTES.FACTS} element={<FactsPage />} />
            <Route path={ROUTES.QUIZZES} element={<QuizzesPage />} />
            <Route path={ROUTES.QUIZ_DETAIL} element={<QuizDetailPage />} />
            <Route path={ROUTES.CURRENT_AFFAIRS} element={<CurrentAffairsPage />} />
            <Route path={ROUTES.CURRENT_AFFAIR_DETAIL} element={<CurrentAffairDetailPage />} />
            <Route path={ROUTES.CURRENT_AFFAIRS_MONTHLY} element={<MonthlySummaryPage />} />
            <Route path={ROUTES.SEARCH} element={<SearchPage />} />
            <Route path={ROUTES.QUIZ_ATTEMPT} element={<QuizAttemptPage />} />
            <Route path={ROUTES.QUIZ_RESULT} element={<QuizResultPage />} />

            {/* Legacy auth URLs redirect directly to public dashboard */}
            <Route path="/login" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
            <Route path="/register" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
            <Route path="/forgot-password" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
            <Route path="/reset-password" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Public Learning Dashboard (No Login Required) */}
          <Route element={<StudentLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
            <Route path={ROUTES.BOOKMARKS} element={<BookmarksPage />} />
            <Route path={ROUTES.QUIZ_HISTORY} element={<QuizHistoryPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
