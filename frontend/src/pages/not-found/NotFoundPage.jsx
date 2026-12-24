import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ROUTES } from '../../config/navigation'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-16">
      <EmptyState
        icon={Compass}
        title="404 — Page not found"
        titleAs="h1"
        description="The page you requested does not exist or may have moved."
        action={
          <Link to={ROUTES.HOME}>
            <Button>Back to Home</Button>
          </Link>
        }
      />
    </div>
  )
}
