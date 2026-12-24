import { ShieldAlert } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/feedback/EmptyState'
import { LoadingSpinner } from '../components/feedback/LoadingSpinner'
import { ROUTES } from '../config/navigation'
import { useAuth } from '../hooks'

export function RoleRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, isInitializing, role } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return <LoadingSpinner fullScreen label="Checking permissions..." />
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (!allowedRoles.includes(role)) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <EmptyState
          icon={ShieldAlert}
          title="Access restricted"
          titleAs="h1"
          description="This area requires Content Editor or Administrator privileges enforced by the backend API."
          action={
            <Link to={ROUTES.HOME}>
              <Button variant="outline">Return Home</Button>
            </Link>
          }
        />
      </main>
    )
  }

  return children
}
