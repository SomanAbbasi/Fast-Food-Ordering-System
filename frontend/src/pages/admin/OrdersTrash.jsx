import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { formatDate, formatPrice } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import toast from 'react-hot-toast'
import { Trash2, RotateCcw, AlertTriangle, Package } from 'lucide-react'

const AdminOrdersTrash = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-orders-trash', page],
    queryFn: () => adminService.getAllOrders({ deleted: true, page }),
    refetchInterval: false,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
    retry: (failureCount, error) => {
      if (error?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const orders = useMemo(() => {
    const raw = data?.data || data || {}
    return raw.orders || []
  }, [data])

  useEffect(() => {
    setPage(1)
  }, [])

  const confirmAction = (message) => {
    // simple confirmation dialog (can be replaced with a modal later)
    // eslint-disable-next-line no-alert
    return window.confirm(message)
  }

  const handleRestore = async (orderId) => {
    if (!confirmAction('Restore this order from trash?')) return
    try {
      await adminService.restoreOrder(orderId)
      toast.success('Order restored')
      await queryClient.invalidateQueries(['admin-orders'])
      await queryClient.invalidateQueries(['admin-orders-trash'])
      refetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to restore order')
    }
  }

  const handlePermanentDelete = async (orderId) => {
    if (!confirmAction('Permanently delete this order? This cannot be undone.')) return
    try {
      await adminService.permanentlyDeleteOrder(orderId)
      toast.success('Order permanently deleted')
      await queryClient.invalidateQueries(['admin-orders'])
      await queryClient.invalidateQueries(['admin-orders-trash'])
      refetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to permanently delete order')
    }
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2">Error Loading Trash</h3>
        <p className="text-gray-600 dark:text-[var(--muted)]">
          {error.response?.data?.message || 'Failed to load deleted orders'}
        </p>
      </div>
    )
  }

  const pagination = data?.data?.pagination

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-[var(--text)]">Orders Trash</h2>
          <p className="text-sm text-gray-500 dark:text-[var(--muted)]">Soft-deleted orders. You can restore or permanently delete.</p>
        </div>
        <Button onClick={() => refetch()} className="bg-primary-600 hover:bg-primary-500 text-white">Refresh</Button>
      </div>

      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[color:var(--border)] bg-gray-50/80 dark:bg-[var(--surface)] text-xs uppercase tracking-wider text-gray-500 dark:text-[var(--muted)] font-medium">
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Deleted at</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-[var(--border)]">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-gray-50 dark:hover:bg-[var(--surface)]/50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-[var(--text)]">
                    {o.orderNumber ? `#${o.orderNumber}` : `#${o._id}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-[var(--text)]">
                    {o.user?.name || 'Guest'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-[var(--text)]">
                    {formatPrice(o?.totalAmount || 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-[var(--muted)]">
                    {o?.deletedAt ? formatDate(o.deletedAt) : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestore(o._id)}
                        className="border-gray-200 dark:border-[var(--border)]"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Restore
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePermanentDelete(o._id)}
                        className="border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-900/20"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {orders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-[var(--muted)]">
              <div className="flex items-center gap-2 text-sm">
                <Package className="w-10 h-10 opacity-20" />
                <span>No deleted orders.</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {pagination && (
        <div className="flex items-center justify-between px-2">
          <div className="text-sm text-gray-500 dark:text-[var(--muted)]">
            Page {pagination.currentPage} of {pagination.totalPages}
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 mt-0.5" />
        <p className="text-sm">Permanent delete removes the order from the database. Only do this for test data or compliance requests.</p>
      </div>
    </div>
  )
}

export default AdminOrdersTrash
