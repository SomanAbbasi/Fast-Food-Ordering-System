import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { adminService } from '@services/adminService'
import { formatDate, formatPrice } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import ConfirmDialog from '@components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { Trash2, RotateCcw, AlertTriangle, Package, Search, Calendar, Trash, ArrowLeft } from 'lucide-react'

const AdminOrdersTrash = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedOrders, setSelectedOrders] = useState([])
  const [confirm, setConfirm] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-orders-trash', page, search, dateFilter],
    queryFn: () =>
      adminService.getAllOrders({
        deleted: 'true',
        page,
        limit: 13,
        search,
        dateFilter,
      }),
    refetchInterval: false,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
    staleTime: 0,
    keepPreviousData: true,
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const orders = useMemo(() => data?.data?.orders || [], [data])
  const pagination = data?.data?.pagination
  const totalTrashCount = pagination?.totalOrders ?? orders.length

  useEffect(() => {
    setPage(1)
    setSelectedOrders([])
  }, [search, dateFilter])

  const toggleOrderSelection = (orderId) => {
    setSelectedOrders((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    )
  }

  const toggleAllOrders = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([])
    } else {
      setSelectedOrders(orders.map((o) => o._id))
    }
  }

  const invalidateAndRefetch = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-orders-trash'] })
    await refetch()
  }

  const runConfirmedAction = async (action) => {
    setActionLoading(true)
    try {
      await action()
      setConfirm(null)
      setSelectedOrders([])
      await invalidateAndRefetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Action failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleRestore = (orderId) => {
    setConfirm({
      title: 'Restore order?',
      message: 'This order will be moved back to the active orders list.',
      confirmLabel: 'Restore',
      variant: 'primary',
      onConfirm: () =>
        runConfirmedAction(async () => {
          await adminService.restoreOrder(orderId)
          toast.success('Order restored')
        }),
    })
  }

  const handlePermanentDelete = (orderId) => {
    setConfirm({
      title: 'Permanently delete order?',
      message: 'This action cannot be undone. The order will be removed from the database forever.',
      confirmLabel: 'Delete permanently',
      variant: 'danger',
      onConfirm: () =>
        runConfirmedAction(async () => {
          await adminService.permanentlyDeleteOrder(orderId)
          toast.success('Order permanently deleted')
        }),
    })
  }

  const handleBulkDelete = () => {
    if (selectedOrders.length === 0) {
      toast.error('Please select orders to delete')
      return
    }

    setConfirm({
      title: `Delete ${selectedOrders.length} order(s)?`,
      message: 'Selected orders will be permanently deleted. This cannot be undone.',
      confirmLabel: 'Delete selected',
      variant: 'danger',
      onConfirm: () =>
        runConfirmedAction(async () => {
          const result = await adminService.bulkDeleteOrders(selectedOrders)
          const count = result?.data?.deletedCount ?? selectedOrders.length
          toast.success(`${count} order(s) permanently deleted`)
        }),
    })
  }

  const handleDeleteAll = () => {
    if (totalTrashCount === 0) {
      toast.error('No orders in trash')
      return
    }

    setConfirm({
      title: `Delete all ${totalTrashCount} order(s) in trash?`,
      message:
        'Every soft-deleted order will be permanently removed from the database. This cannot be undone.',
      confirmLabel: 'Delete all',
      variant: 'danger',
      onConfirm: () =>
        runConfirmedAction(async () => {
          const result = await adminService.deleteAllTrash()
          const count = result?.data?.deletedCount ?? totalTrashCount
          toast.success(`${count} order(s) permanently deleted`)
        }),
    })
  }

  const handleDeleteByDate = () => {
    if (!dateFilter) {
      toast.error('Please select a date filter')
      return
    }

    const filteredCount = orders.length
    if (filteredCount === 0) {
      toast.error('No orders found for this date on the current page')
      return
    }

    setConfirm({
      title: `Delete orders from ${dateFilter}?`,
      message: `All trashed orders deleted on ${dateFilter} will be permanently removed. This cannot be undone.`,
      confirmLabel: 'Delete by date',
      variant: 'danger',
      onConfirm: () =>
        runConfirmedAction(async () => {
          const result = await adminService.deleteOrdersByDate(dateFilter)
          const count = result?.data?.deletedCount ?? filteredCount
          toast.success(`${count} order(s) permanently deleted`)
          setDateFilter('')
        }),
    })
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2 text-[var(--text)]">Error Loading Trash</h3>
        <p className="text-[var(--muted)] mb-4">
          {error.response?.data?.message || 'Failed to load deleted orders'}
        </p>
        <Button onClick={() => refetch()} variant="outline">
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--accent)] mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to orders
          </Link>
          <h2 className="text-2xl font-bold text-[var(--text)]">Orders Trash</h2>
          <p className="text-sm text-[var(--muted)] mt-1">
            {totalTrashCount > 0
              ? `${totalTrashCount} order(s) in trash. Restore or permanently delete.`
              : 'No deleted orders.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {selectedOrders.length > 0 && (
            <Button onClick={handleBulkDelete} className="bg-rose-600 hover:bg-rose-700 text-white">
              <Trash className="w-4 h-4 mr-2" />
              Delete Selected ({selectedOrders.length})
            </Button>
          )}
          {totalTrashCount > 0 && (
            <Button
              onClick={handleDeleteAll}
              variant="outline"
              className="border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Empty Trash ({totalTrashCount})
            </Button>
          )}
          <Button onClick={() => refetch()} disabled={isFetching} className="btn-primary">
            {isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[color:var(--border)] rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
            <input
              type="text"
              placeholder="Search by order ID or customer…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-[color:var(--border)] rounded-lg bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-[color:var(--border)] rounded-lg bg-[var(--surface)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div className="flex gap-2">
            {dateFilter && (
              <Button
                onClick={handleDeleteByDate}
                variant="outline"
                size="sm"
                className="flex-1 border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete by date
              </Button>
            )}
            {(search || dateFilter) && (
              <Button
                onClick={() => {
                  setSearch('')
                  setDateFilter('')
                }}
                variant="outline"
                size="sm"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[color:var(--border)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[color:var(--border)] bg-[var(--surface)]/80 text-xs uppercase tracking-wider text-[var(--muted)] font-medium">
                <th className="px-4 py-4 w-12">
                  <input
                    type="checkbox"
                    checked={orders.length > 0 && selectedOrders.length === orders.length}
                    onChange={toggleAllOrders}
                    className="w-4 h-4 rounded"
                  />
                </th>
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Deleted at</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--border)]">
              {orders.map((o) => (
                <tr
                  key={o._id}
                  className={`hover:bg-[var(--surface)]/50 transition-colors ${
                    selectedOrders.includes(o._id) ? 'bg-[var(--accent)]/5' : ''
                  }`}
                >
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(o._id)}
                      onChange={() => toggleOrderSelection(o._id)}
                      className="w-4 h-4 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[var(--text)]">
                    {o.orderNumber ? `#${o.orderNumber}` : `#${o._id.slice(-6)}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text)]">
                    <div>{o.user?.name || 'Guest'}</div>
                    {o.user?.email && (
                      <div className="text-xs text-[var(--muted)]">{o.user.email}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[var(--text)]">
                    {formatPrice(o?.totalAmount || 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--muted)]">
                    {o?.deletedAt ? formatDate(o.deletedAt) : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleRestore(o._id)}>
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Restore
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePermanentDelete(o._id)}
                        className="border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {orders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-[var(--muted)]">
              <Package className="w-12 h-12 opacity-30 mb-3" />
              <p className="text-sm font-medium">Trash is empty</p>
              <p className="text-xs mt-1">Deleted orders will appear here</p>
            </div>
          )}
        </div>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <div className="text-sm text-[var(--muted)]">
            Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalOrders} total)
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
        <p className="text-sm">
          Permanent deletion removes orders from the database and cannot be undone. Use restore if you
          deleted an order by mistake.
        </p>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirm)}
        onClose={() => !actionLoading && setConfirm(null)}
        onConfirm={confirm?.onConfirm}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        variant={confirm?.variant || 'danger'}
        loading={actionLoading}
      />
    </div>
  )
}

export default AdminOrdersTrash
