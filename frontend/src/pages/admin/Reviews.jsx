import React, { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { reviewService } from '@services/reviewService'
import { Skeleton } from '@components/ui/Skeleton'
import Button from '@components/ui/Button'
import toast from 'react-hot-toast'
import { Check, X, Trash2, Search, Star } from 'lucide-react'

const AdminReviews = () => {
  const queryClient = useQueryClient()

  const [status, setStatus] = useState('')
  const [rating, setRating] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [actionLoading, setActionLoading] = useState(null)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-reviews', status, rating, search, page],
    queryFn: () =>
      reviewService.getAllReviews({
        status: status || undefined,
        rating: rating || undefined,
        search: search || undefined,
        page,
        limit: 20,
      }),
    keepPreviousData: true,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const payload = data?.data || {}
  const reviews = payload.reviews || []
  const pagination = payload.pagination

  const TableSkeleton = () => (
    <div className="animate-pulse">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-3 p-4 border-b border-gray-100 dark:border-[color:var(--border)]">
          <div className="w-2/12"><Skeleton className="h-4 w-20" /></div>
          <div className="w-2/12"><Skeleton className="h-4 w-28" /></div>
          <div className="w-2/12"><Skeleton className="h-4 w-24" /></div>
          <div className="w-1/12"><Skeleton className="h-4 w-12" /></div>
          <div className="w-3/12"><Skeleton className="h-4 w-full" /></div>
          <div className="w-2/12"><Skeleton className="h-4 w-24 ml-auto" /></div>
        </div>
      ))}
    </div>
  )

  const renderStars = (val) => (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-4 h-4 ${s <= val ? 'text-amber-400 fill-current' : 'text-gray-200 dark:text-[var(--muted)]'}`} />
      ))}
    </div>
  )

  const handleAction = async (id, action) => {
    if (action === 'delete' && !window.confirm('Are you sure you want to delete this review?')) return

    setActionLoading(id)
    try {
      if (action === 'approve') {
        await reviewService.updateReviewStatus(id, 'approved')
        toast.success('Review approved')
      } else if (action === 'reject') {
        await reviewService.updateReviewStatus(id, 'rejected')
        toast.success('Review rejected')
      } else if (action === 'delete') {
        await reviewService.deleteReview(id)
        toast.success('Review deleted')
      }
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    } finally {
      setActionLoading(null)
    }
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-[var(--text)]">Reviews</h2>
          <p className="text-sm text-gray-500 dark:text-[var(--muted)] mt-1">Moderate customer reviews.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)] p-6">
          <div className="text-sm text-rose-600 dark:text-rose-400">{error?.response?.data?.message || 'Failed to load reviews'}</div>
          <div className="mt-4">
            <Button variant="outline" onClick={() => refetch()}>Try Again</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Review Management</h1>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[var(--card)] p-4 rounded-xl shadow-sm border border-gray-200 dark:border-[var(--border)] space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by review text or user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-[var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[var(--card)] rounded-xl shadow-sm border border-gray-200 dark:border-[var(--border)] overflow-hidden">
        {isLoading ? (
          <TableSkeleton />
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-[var(--muted)]">
            No reviews found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-[var(--surface)] text-gray-500 dark:text-[var(--muted)] font-medium border-b border-gray-200 dark:border-[var(--border)]">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Item</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Review</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[var(--border)]">
                {reviews.map((review) => (
                  <tr key={review._id} className="hover:bg-gray-50 dark:hover:bg-[var(--surface)]/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-[var(--text)]">
                      {review.user?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-[var(--muted)]">
                      {review.foodItem?.name || 'Unknown Item'}
                    </td>
                    <td className="px-6 py-4">
                      {renderStars(review.rating)}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-[var(--muted)] max-w-xs truncate" title={review.reviewText}>
                      {review.reviewText}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${review.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                          review.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : 
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                        {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {review.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAction(review._id, 'approve')}
                              disabled={actionLoading === review._id}
                              className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                              title="Approve"
                            >
                              <Check size={18} />
                            </button>
                            <button
                              onClick={() => handleAction(review._id, 'reject')}
                              disabled={actionLoading === review._id}
                              className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Reject"
                            >
                              <X size={18} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleAction(review._id, 'delete')}
                          disabled={actionLoading === review._id}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={!pagination.hasPrevPage}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

export default AdminReviews
