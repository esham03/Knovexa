import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Bookmark } from 'lucide-react'
import { useState } from 'react'
import { QUERY_KEYS } from '../../config/queryKeys'
import { useToast } from '../../hooks'
import { dashboardService } from '../../services/dashboardService'
import { cn } from '../../utils/cn'

export function BookmarkButton({
  targetType,
  targetId,
  initialBookmarked = false,
  className = '',
}) {
  const [bookmarked, setBookmarked] = useState(Boolean(initialBookmarked))
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () =>
      dashboardService.toggleBookmark({ target_type: targetType, target_id: targetId }),
    onSuccess: (data) => {
      setBookmarked(Boolean(data.is_bookmarked))
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.bookmarks.all })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.summary })
      addToast({
        variant: 'success',
        title: data.is_bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks',
      })
    },
    onError: (err) => {
      addToast({
        variant: 'error',
        title: 'Bookmark failed',
        message: err?.message || 'Please try again.',
      })
    },
  })

  const handleClick = (event) => {
    event.preventDefault()
    event.stopPropagation()
    mutation.mutate()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={mutation.isPending}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark item'}
      aria-pressed={bookmarked}
      className={cn(
        'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--ks-border)] transition',
        bookmarked
          ? 'bg-accent-soft text-accent-text border-accent/40'
          : 'glass-clear text-[var(--ks-text-secondary)] hover:text-primary',
        className,
      )}
    >
      <Bookmark
        className="h-4 w-4"
        fill={bookmarked ? 'currentColor' : 'none'}
        aria-hidden="true"
      />
    </button>
  )
}
