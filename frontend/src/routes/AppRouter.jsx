import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { LoadingSpinner } from '../components/feedback/LoadingSpinner'
import { ROUTES, USER_ROLES } from '../config/navigation'
import { AdminLayout } from '../layouts/AdminLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { RoleRoute } from './RoleRoute'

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
const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'))
const ProfilePage = lazy(() => import('../pages/auth/ProfilePage'))
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'))
const BookmarksPage = lazy(() => import('../pages/dashboard/BookmarksPage'))
const QuizHistoryPage = lazy(() => import('../pages/dashboard/QuizHistoryPage'))
const AdminPage = lazy(() => import('../pages/admin/AdminPage'))
const NotFoundPage = lazy(() => import('../pages/not-found/NotFoundPage'))
const DesignSystemPreview = lazy(() => import('../preview/DesignSystemPreview'))

const STATIC_TITLES = {
  [ROUTES.HOME]: 'KnowSphere — Learn Something New Every Day.',
  [ROUTES.ABOUT]: 'About | KnowSphere',
  [ROUTES.EDITORIAL_POLICY]: 'Editorial Policy | KnowSphere',
  [ROUTES.SOURCES]: 'Trusted Sources | KnowSphere',
  [ROUTES.PRIVACY]: 'Privacy | KnowSphere',
  [ROUTES.CATEGORIES]: 'GK Categories | KnowSphere',
  [ROUTES.ARTICLES]: 'Educational Articles | KnowSphere',
  [ROUTES.FACTS]: 'Interesting Facts | KnowSphere',
  [ROUTES.QUIZZES]: 'GK Quizzes | KnowSphere',
  [ROUTES.CURRENT_AFFAIRS]: 'Current Affairs | KnowSphere',
  [ROUTES.SEARCH]: 'Search | KnowSphere',
  [ROUTES.LOGIN]: 'Log In | KnowSphere',
  [ROUTES.REGISTER]: 'Create Account | KnowSphere',
  [ROUTES.FORGOT_PASSWORD]: 'Forgot Password | KnowSphere',
  [ROUTES.RESET_PASSWORD]: 'Reset Password | KnowSphere',
  [ROUTES.DASHBOARD]: 'Student Dashboard | KnowSphere',
  [ROUTES.BOOKMARKS]: 'Bookmarks | KnowSphere',
  [ROUTES.QUIZ_HISTORY]: 'Quiz History | KnowSphere',
  [ROUTES.PROFILE]: 'Profile & Preferences | KnowSphere',
  [ROUTES.ADMIN]: 'Admin Overview | KnowSphere',
  [ROUTES.DESIGN_SYSTEM]: 'Design System Preview | KnowSphere',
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
        title = 'Category Details | KnowSphere'
      } else if (pathname.startsWith('/topics/')) {
        title = 'Topic Hub | KnowSphere'
      } else if (pathname.startsWith('/articles/')) {
        title = 'Article | KnowSphere'
      } else if (pathname.startsWith('/quizzes/')) {
        title = 'Quiz Details | KnowSphere'
      } else if (pathname.startsWith('/current-affairs/monthly/')) {
        title = 'Monthly Current Affairs | KnowSphere'
      } else if (pathname.startsWith('/current-affairs/')) {
        title = 'Current Affairs Brief | KnowSphere'
      } else if (pathname.includes('/result')) {
        title = 'Quiz Result | KnowSphere'
      } else if (pathname.startsWith('/attempts/')) {
        title = 'Quiz Attempt | KnowSphere'
      } else {
        title = '404 — Page Not Found | KnowSphere'
      }
    }
    document.title = title
    const description =
      'KnowSphere — Learn Something New Every Day with verified General Knowledge articles, interactive quizzes, interesting facts, and current affairs.'
    setMetaTag('name', 'description', description)
    setMetaTag('property', 'og:title', title)
    setMetaTag('property', 'og:description', description)
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', `${window.location.origin}${pathname}`)
  }, [pathname])

  return null
}

export function AppRouter() {
  return (
    <ErrorBoundary>
      <RouteTitleSync />
      <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
        <Routes>
          {/* Isolated Phase 3 Design System Showcase */}
          <Route path={ROUTES.DESIGN_SYSTEM} element={<DesignSystemPreview />} />

          {/* Public Layout Routes */}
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
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

            {/* Protected Quiz Attempt & Result Views */}
            <Route
              path={ROUTES.QUIZ_ATTEMPT}
              element={
                <ProtectedRoute>
                  <QuizAttemptPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.QUIZ_RESULT}
              element={
                <ProtectedRoute>
                  <QuizResultPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Student Dashboard Protected Routes */}
          <Route
            element={
              <ProtectedRoute>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
            <Route path={ROUTES.BOOKMARKS} element={<BookmarksPage />} />
            <Route path={ROUTES.QUIZ_HISTORY} element={<QuizHistoryPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>

          {/* Admin Role-Protected Routes (Phase 11 CMS deferred) */}
          <Route
            element={
              <RoleRoute allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.EDITOR]}>
                <AdminLayout />
              </RoleRoute>
            }
          >
            <Route path={ROUTES.ADMIN} element={<AdminPage />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
