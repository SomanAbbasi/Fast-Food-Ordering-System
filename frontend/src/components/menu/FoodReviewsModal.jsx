import React, { useMemo, useState, useEffect } from 'react'
import { X, Star, User, BadgeCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { reviewService } from '@services/reviewService'
import { getImageUrl } from '@utils/helpers'
import { Skeleton } from '@components/ui/Skeleton'

const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

const StarsRow = ({ value = 0, size = 16 }) => (
  <div className="flex gap-0.5" aria-label={`Rating ${value} out of 5`}>
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        style={{ width: size, height: size }}
        className={
          i < value
            ? 'text-yellow-400 fill-current'
            : 'text-gray-200 dark:text-gray-700'
        }
      />
    ))}
  </div>
)

const FoodReviewsModal = ({ isOpen, onClose, foodItem }) => {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalReviews, setTotalReviews] = useState(0)
  const [avgRating, setAvgRating] = useState(0)
  const [refetchNonce, setRefetchNonce] = useState(0)

  useEffect(() => {
    if (isOpen && foodItem?._id) {
      setPage(1)
    }
  }, [isOpen, foodItem?._id])

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY
      
      // Lock body scroll
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
      
      return () => {
        // Restore body scroll
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.width = ''
        document.body.style.overflow = ''
        
        // Restore scroll position
        window.scrollTo(0, scrollY)
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || !foodItem?._id) return

    const fetchReviews = async () => {
      try {
        setError('')
        setLoading(true)
        // reviewService returns the JSON body directly.
        const res = await reviewService.getFoodItemReviews(foodItem._id, { page, limit: 6 })
        const payload = res?.data || res || {}

        const list = payload.reviews || []
        const pg = payload.pagination || {}

        setReviews(Array.isArray(list) ? list : [])
        // Some backends return 0 pages when empty; keep UI stable.
        setTotalPages(Math.max(1, Number(pg.totalPages || 1)))
        setTotalReviews(Number(pg.totalReviews || pg.total || list.length || 0))
        setAvgRating(Number(payload.avgRating ?? foodItem.rating ?? 0))
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load reviews.')
      } finally {
        setLoading(false)
      }
    }

    fetchReviews()
  }, [isOpen, foodItem?._id, page, refetchNonce])

  const ratingBreakdown = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const r of reviews) {
      const k = clamp(Number(r?.rating || 0), 1, 5)
      if (counts[k] !== undefined) counts[k] += 1
    }
    // Display 5 -> 1 (Amazon-like)
    return [5, 4, 3, 2, 1].map((k) => ({ rating: k, count: counts[k] }))
  }, [reviews])

  if (!isOpen || !foodItem) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 overflow-hidden">
      {/* Full screen fixed backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      <div className="relative bg-white dark:bg-slate-900 rounded-none sm:rounded-2xl w-full max-w-full sm:max-w-3xl h-full sm:max-h-[85vh] flex flex-col shadow-2xl border-0 sm:border border-gray-100 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-start gap-4">
          <div className="min-w-0">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white truncate">
              {foodItem.name}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <div className="flex items-center gap-2">
                <div className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                  {Number(avgRating || 0).toFixed(1)}
                </div>
                <StarsRow value={Math.round(Number(avgRating || 0))} size={16} />
              </div>
              <span className="text-gray-300 dark:text-slate-700">•</span>
              <div className="text-sm text-gray-600 dark:text-slate-300">
                {Number(totalReviews || foodItem.reviewCount || 0).toLocaleString()} reviews
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6 text-gray-500 dark:text-slate-300" />
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-6 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
            {/* Left: Summary */}
            <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-900/40 p-5">
              <div className="text-sm font-semibold text-gray-900 dark:text-white">Ratings</div>
              <div className="mt-4 space-y-2">
                {loading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ) : (
                  ratingBreakdown.map((row) => {
                    const pct = totalReviews > 0 ? Math.round((row.count / totalReviews) * 100) : 0
                    return (
                      <div key={row.rating} className="flex items-center gap-3">
                        <div className="w-14 flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-slate-300">
                          <span>{row.rating}</span>
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                        </div>
                        <div className="flex-1 h-2 rounded-full bg-gray-200 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-yellow-400" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="w-10 text-right text-xs text-gray-500 dark:text-slate-400">{row.count}</div>
                      </div>
                    )
                  })
                )}
              </div>

              <div className="mt-5 text-xs text-gray-500 dark:text-slate-400">
                Only approved reviews from verified orders are shown.
              </div>
            </div>

            {/* Right: List */}
            <div>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="rounded-2xl border border-gray-100 dark:border-slate-800 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-24" />
                      </div>
                      <Skeleton className="mt-4 h-3 w-full" />
                      <Skeleton className="mt-2 h-3 w-5/6" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-950/30 p-4">
                  <div className="text-sm font-semibold text-red-700 dark:text-red-300">Unable to load reviews</div>
                  <div className="mt-1 text-sm text-red-600 dark:text-red-300/90">{error}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setError('')
                      setRefetchNonce((n) => n + 1)
                    }}
                    className="mt-3 inline-flex items-center justify-center px-3 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
                  >
                    Retry
                  </button>
                </div>
              ) : reviews.length === 0 ? (
                <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 text-center">
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">No reviews yet</div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-slate-400">Be the first to review this item after your order is delivered.</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {review.user?.avatar && review.user.avatar !== 'default-avatar.png' ? (
                            <img
                              src={getImageUrl(review.user.avatar)}
                              alt={review.user.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                              <User className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                                {review.user?.name || 'Anonymous'}
                              </h4>
                              {review.order && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[11px] font-semibold">
                                  <BadgeCheck className="w-3.5 h-3.5" />
                                  Verified Purchase
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                              {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                            </div>
                          </div>
                        </div>

                        <StarsRow value={Number(review.rating || 0)} size={16} />
                      </div>

                      <p className="mt-3 text-gray-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {review.reviewText}
                      </p>

                      {review.adminReply && (
                        <div className="mt-4 rounded-xl border border-primary-100 dark:border-primary-900/40 bg-primary-50/40 dark:bg-primary-950/20 p-4">
                          <div className="text-xs font-bold text-primary-700 dark:text-primary-300">
                            Restaurant response
                          </div>
                          <div className="mt-1 text-sm text-gray-700 dark:text-slate-200">{review.adminReply}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer: Pagination */}
        {totalPages > 1 && (
          <div className="flex-shrink-0 p-4 border-t border-gray-100 dark:border-slate-800 flex justify-center items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold disabled:opacity-50"
            >
              Previous
            </button>
            <div className="px-3 py-2 text-sm text-gray-600 dark:text-slate-300">
              Page {page} of {totalPages}
            </div>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || loading}
              className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default FoodReviewsModal
