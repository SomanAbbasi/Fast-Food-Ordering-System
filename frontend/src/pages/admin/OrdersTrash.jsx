import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { formatDate, formatPrice } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import toast from 'react-hot-toast'
import { Trash2, RotateCcw, AlertTriangle, Package, Search, Calendar, Trash } from 'lucide-react'

const AdminOrdersTrash = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedOrders, setSelectedOrders] = useState([])

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-orders-trash', page, search, dateFilter],
    queryFn: () => adminService.getAllOrders({ 
      deleted: true, 
      page, 
      limit: 13,
      search,
      dateFilter 
    }),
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
  }, [search, dateFilter])

  // Toggle individual order selection
  const toggleOrderSelection = (orderId) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    )
  }

  // Toggle all orders selection
  const toggleAllOrders = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([])
    } else {
      setSelectedOrders(orders.map(o => o._id))
    }
  }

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
      setSelectedOrders(prev => prev.filter(id => id !== orderId))
      await queryClient.invalidateQueries(['admin-orders'])
      await queryClient.invalidateQueries(['admin-orders-trash'])
      refetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to permanently delete order')
    }
  }

  // Bulk delete selected orders
  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) {
      toast.error('Please select orders to delete')
      return
    }

    if (!confirmAction(`Permanently delete ${selectedOrders.length} order(s)? This cannot be undone.`)) return

    const loadingToast = toast.loading(`Deleting ${selectedOrders.length} order(s)...`)
    
    try {
      await adminService.bulkDeleteOrders(selectedOrders)
      toast.success(`${selectedOrders.length} order(s) permanently deleted`, { id: loadingToast })
      setSelectedOrders([])
      await queryClient.invalidateQueries(['admin-orders'])
      await queryClient.invalidateQueries(['admin-orders-trash'])
      refetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to delete orders', { id: loadingToast })
    }
  }

  // Delete all trash orders
  const handleDeleteAll = async () => {
    if (orders.length === 0) {
      toast.error('No orders in trash')
      return
    }

    if (!confirmAction(`Permanently delete ALL ${orders.length} order(s) in trash? This cannot be undone.`)) return

    const loadingToast = toast.loading('Deleting all trash orders...')
    
    try {
      await adminService.deleteAllTrash()
      toast.success('All trash orders permanently deleted', { id: loadingToast })
      setSelectedOrders([])
      await queryClient.invalidateQueries(['admin-orders'])
      await queryClient.invalidateQueries(['admin-orders-trash'])
      refetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to delete all orders', { id: loadingToast })
    }
  }

  // Delete orders filtered by date
  const handleDeleteByDate = async () => {
    if (!dateFilter) {
      toast.error('Please select a date filter')
      return
    }

    const filteredCount = orders.length
    if (filteredCount === 0) {
      toast.error('No orders found for this date')
      return
    }

    if (!confirmAction(`Permanently delete ${filteredCount} order(s) from ${dateFilter}? This cannot be undone.`)) return

    const loadingToast = toast.loading(`Deleting ${filteredCount} order(s)...`)
    
    try {
      await adminService.deleteOrdersByDate(dateFilter)
      toast.success(`${filteredCount} order(s) permanently deleted`, { id: loadingToast })
      setSelectedOrders([])
      setDateFilter('')
      await queryClient.invalidateQueries(['admin-orders'])
      await queryClient.invalidateQueries(['admin-orders-trash'])
      refetch()
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to delete orders', { id: loadingToast })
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
          <p className="text-sm text-gray-500 dark:text-[var(--muted)]">
            Soft-deleted orders. {orders.length > 0 && `${orders.length} order(s) in trash.`}
          </p>
        </div>
        <div className="flex gap-2">
          {selectedOrders.length > 0 && (
            <Button 
              onClick={handleBulkDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              <Trash className="w-4 h-4 mr-2" />
              Delete Selected ({selectedOrders.length})
            </Button>
          )}
          {orders.length > 0 && (
            <Button 
              onClick={handleDeleteAll}
              variant="outline"
              className="border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-900/20"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All
            </Button>
          )}
          <Button onClick={() => refetch()} className="bg-primary-600 hover:bg-primary-500 text-white">
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[var(--border)] rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by order ID or customer name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-[var(--border)] rounded-lg bg-white dark:bg-[var(--surface)] text-gray-900 dark:text-[var(--text)] placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Date Filter */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-[var(--border)] rounded-lg bg-white dark:bg-[var(--surface)] text-gray-900 dark:text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Action Buttons for Filters */}
          <div className="flex gap-2">
            {dateFilter && (
              <>
                <Button 
                  onClick={handleDeleteByDate}
                  variant="outline"
                  size="sm"
                  className="flex-1 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-900/20"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Date
                </Button>
              </>
            )}
            {(search || dateFilter) && (
              <Button 
                onClick={() => {
                  setSearch('')
                  setDateFilter('')
                }}
                variant="outline"
                size="sm"
                className="border-gray-200 dark:border-[var(--border)]"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[color:var(--border)] bg-gray-50/80 dark:bg-[var(--surface)] text-xs uppercase tracking-wider text-gray-500 dark:text-[var(--muted)] font-medium">
                <th className="px-4 py-4 w-12">
                  <input
                    type="checkbox"
                    checked={orders.length > 0 && selectedOrders.length === orders.length}
                    onChange={toggleAllOrders}
                    className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-2 focus:ring-primary-500 dark:bg-gray-700"
                  />
                </th>
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Deleted at</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-[var(--border)]">
              {orders.map((o) => (
                <tr 
                  key={o._id} 
                  className={`hover:bg-gray-50/50 dark:hover:bg-[var(--surface)] transition-colors duration-150 ${
                    selectedOrders.includes(o._id) ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''
                  }`}
                >
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(o._id)}
                      onChange={() => toggleOrderSelection(o._id)}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-2 focus:ring-primary-500 dark:bg-gray-700"
                    />
                  </td>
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

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <div className="text-sm text-gray-500 dark:text-[var(--muted)]">
            Showing page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalOrders} total orders)
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevPage}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            
            {/* Page Numbers */}
            <div className="flex space-x-1">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(pageNum => {
                  // Show first page, last page, current page, and pages around current
                  return (
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    Math.abs(pageNum - pagination.currentPage) <= 1
                  )
                })
                .map((pageNum, idx, arr) => {
                  // Add ellipsis if there's a gap
                  const showEllipsis = idx > 0 && pageNum - arr[idx - 1] > 1
                  return (
                    <div key={pageNum} className="flex items-center">
                      {showEllipsis && (
                        <span className="px-2 text-gray-500 dark:text-[var(--muted)]">...</span>
                      )}
                      <Button
                        variant={pageNum === pagination.currentPage ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setPage(pageNum)}
                        className={`min-w-[2.5rem] ${
                          pageNum === pagination.currentPage
                            ? 'bg-primary-600 text-white'
                            : ''
                        }`}
                      >
                        {pageNum}
                      </Button>
                    </div>
                  )
                })}
            </div>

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
