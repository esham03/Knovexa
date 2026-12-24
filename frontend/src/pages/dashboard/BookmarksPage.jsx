import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { IconButton } from '../../components/common/IconButton'
import { Tabs } from '../../components/common/Tabs'
import { EmptyState } from '../../components/feedback/EmptyState'
import { LoadingSpinner } from '../../components/feedback/LoadingSpinner'
import { GlassCard } from '../../components/glass/GlassCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useToast } from '../../hooks'
import { dashboardService } from '../../services/dashboardService'

export default function BookmarksPage() {
  const [type, setType] = useState('ALL')
  const queryClient = useQueryClient()
  const { addToast } = useToast()

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.bookmarks.list(type),
    queryFn: () => dashboardService.getBookmarks({ type }),
  })

  const removeMutation = useMutation({
    mutationFn: (id) => dashboardService.deleteBookmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.bookmarks.all })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.summary })
      addToast({ variant: 'success', title: 'Bookmark removed' })
    },
  })

  const bookmarks = data?.results || []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Saved Revision List"
        title="Bookmarks"
        description="Revisit saved articles, interesting facts, current affairs, and questions."
      />

      <Tabs
        activeKey={type}
        onChange={setType}
        items={[
          { key: 'ALL', label: 'All' },
          { key: 'ARTICLE', label: 'Articles' },
          { key: 'FACT', label: 'Facts' },
          { key: 'CURRENT_AFFAIR', label: 'Current Affairs' },
          { key: 'QUESTION', label: 'Questions' },
        ]}
      />

      {isLoading ? (
        <LoadingSpinner label="Loading bookmarks..." />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          description="Tap the bookmark icon on any article, fact, or update to save it here."
        />
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bm) => (
            <GlassCard key={bm.id} className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <div className="min-w-0 space-y-1">
                <Badge variant="secondary">{bm.target_type.replace('_', ' ')}</Badge>
                <h2 className="font-heading truncate text-base font-semibold text-[var(--ks-text)]">
                  <Link to={bm.preview?.url || '/'} className="hover:text-secondary">
                    {bm.preview?.title || 'Saved item'}
                  </Link>
                </h2>
                {bm.preview?.subtitle && (
                  <p className="text-xs text-[var(--ks-text-muted)]">{bm.preview.subtitle}</p>
                )}
              </div>
              <IconButton
                icon={Trash2}
                variant="danger"
                label="Remove bookmark"
                onClick={() => removeMutation.mutate(bm.id)}
              />
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
