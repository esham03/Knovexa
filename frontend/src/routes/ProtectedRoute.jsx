import { Navigate, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '../components/feedback/LoadingSpinner'
import { ROUTES } from '../config/navigation'
import { useAuth } from '../hooks'

/**
 * Real route guard synchronized with AuthProvider JWT session restore.
 * True authorization is ALWAYS enforced server-side by Django DRF.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return <LoadingSpinner fullScreen label="Checking session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  return children
}
