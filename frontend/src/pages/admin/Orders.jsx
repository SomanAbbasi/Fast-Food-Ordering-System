import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useOutletContext, useNavigate, Link } from 'react-router-dom'
import { adminService } from '@services/adminService'
import { Search, Filter, Clock, MapPin, User, Eye, MoreHorizontal, CheckCircle, XCircle, Truck, Package, Trash2, RefreshCw } from 'lucide-react'
import { formatDate, formatPrice, getOrderStatusLabel, getOrderStatusColor } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import { Skeleton } from '@components/ui/Skeleton'
import Button from '@components/ui/Button'
import ConfirmDialog from '@components/ui/ConfirmDialog'
import toast from 'react-hot-toast'

const AdminOrders = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [isUpdating, setIsUpdating] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const [datePreset, setDatePreset] = useState('') // '', 'today', 'last7', 'last30', 'custom'
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const { globalSearch } = useOutletContext() || {}

  // Sync local search with global search if available
  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearchQuery(globalSearch)
      setPage(1)
    }
  }, [globalSearch])

  // Reset page when filters change
  useEffect(() => {
    setPage(1)
  }, [statusFilter, searchQuery, datePreset, dateFrom, dateTo])

  const computeDateRange = () => {
    const now = new Date()

    if (datePreset === 'today') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)
      return { dateFrom: start.toISOString(), dateTo: end.toISOString() }
    }

    if (datePreset === 'last7') {
      const start = new Date(now)
      start.setDate(start.getDate() - 7)
      return { dateFrom: start.toISOString(), dateTo: now.toISOString() }
    }

    if (datePreset === 'last30') {
      const start = new Date(now)
      start.setDate(start.getDate() - 30)
      return { dateFrom: start.toISOString(), dateTo: now.toISOString() }
    }

    if (datePreset === 'custom') {
      return {
        dateFrom: dateFrom ? new Date(dateFrom).toISOString() : undefined,
        dateTo: dateTo ? new Date(dateTo).toISOString() : undefined
      }
    }

    return { dateFrom: undefined, dateTo: undefined }
  }

  const { dateFrom: rangeFrom, dateTo: rangeTo } = computeDateRange()

  const { data: ordersData, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-orders', statusFilter, searchQuery, datePreset, rangeFrom, rangeTo, page],
    queryFn: () =>
      adminService.getAllOrders({
        status: statusFilter,
        search: searchQuery,
        dateFrom: rangeFrom,
        dateTo: rangeTo,
        page,
        limit: 13,
        deleted: 'false',
      }),
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
    staleTime: 0,
    cacheTime: 60 * 1000,
    keepPreviousData: true,
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  // Helper to safely extract orders array
  const getOrders = (data) => {
    const raw = data?.data || data || {};
    return Array.isArray(raw) ? raw : raw.orders || [];
  };

  const orders = getOrders(ordersData);

  const handleStatusUpdate = async (orderId, newStatus) => {
    // Validate transition
    const currentOrder = orders.find(o => o._id === orderId);
    if (!currentOrder) return;

    const statusFlow = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['preparing', 'cancelled'],
      'preparing': ['out-for-delivery', 'cancelled'],
      'out-for-delivery': ['delivered', 'cancelled'],
      'delivered': [],
      'cancelled': []
    };

    const allowedTransitions = statusFlow[currentOrder.status] || [];
    if (!allowedTransitions.includes(newStatus)) {
      toast.error(`Cannot change status from ${currentOrder.status} to ${newStatus}`);
      return;
    }

    setIsUpdating(orderId)
    try {
      await adminService.updateOrderStatus(orderId, newStatus)
      toast.success('Order status updated successfully')
      // Optimistic update or refetch
      refetch()
      // Invalidate dashboard stats and recent orders
      queryClient.invalidateQueries(['admin-dashboard'])
      queryClient.invalidateQueries(['admin-recent-orders'])
    } catch (error) {
      toast.error('Failed to update order status')
    } finally {
      setIsUpdating(null)
    }
  }

  const handleSoftDelete = (orderId) => {
    if (!orderId) {
      toast.error('Invalid order. Please refresh and try again.')
      return
    }

    setConfirm({
      title: 'Move order to trash?',
      message: 'The order will be hidden from the active list. You can restore it from Orders Trash.',
      confirmLabel: 'Move to trash',
      variant: 'danger',
      onConfirm: async () => {
        setDeleteLoading(true)
        try {
          const result = await adminService.softDeleteOrder(orderId)
          toast.success(result?.message || 'Order moved to trash')
          setConfirm(null)

          queryClient.setQueriesData({ queryKey: ['admin-orders'] }, (old) => {
            if (!old?.data?.orders) return old
            const orders = old.data.orders.filter((o) => o._id !== orderId)
            const totalOrders = Math.max(0, (old.data.pagination?.totalOrders ?? orders.length) - 1)
            return {
              ...old,
              data: {
                ...old.data,
                orders,
                pagination: old.data.pagination
                  ? { ...old.data.pagination, totalOrders }
                  : old.data.pagination,
              },
            }
          })

          await queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
          await queryClient.invalidateQueries({ queryKey: ['admin-orders-trash'] })
          await refetch()
        } catch (e) {
          toast.error(e?.response?.data?.message || e?.message || 'Failed to delete order')
        } finally {
          setDeleteLoading(false)
        }
      },
    })
  }

  const safeText = (v, fallback = '—') => {
    if (v === null || v === undefined) return fallback
    const s = String(v).trim()
    return s.length ? s : fallback
  }

  const formatAddress = (addr) => {
    if (!addr) return '—'
    const parts = [addr.street, addr.city, addr.state, addr.zipCode].filter(Boolean)
    return parts.length ? parts.join(', ') : '—'
  }

  const getItemsCount = (order) => {
    const list = Array.isArray(order?.items) ? order.items : []
    return list.reduce((sum, i) => sum + Number(i?.quantity || 0), 0)
  }

  const getPaymentLabel = (method) => {
    const m = (method || '').toString().toLowerCase()
    if (m === 'cod') return 'Cash on Delivery'
    if (m === 'card') return 'Card'
    if (m === 'online') return 'Online'
    return safeText(method)
  }

  const TableSkeleton = () => (
    <div className="animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-[var(--border)]">
          <div className="flex flex-col gap-2 w-1/5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex flex-col gap-2 w-1/5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="flex flex-col gap-2 w-1/5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="w-1/6">
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <div className="w-1/6 flex justify-end gap-2">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2">Error Loading Orders</h3>
        <p className="text-gray-600 dark:text-[var(--muted)] mb-4">
          {error.response?.data?.message || 'Failed to load orders'}
        </p>
        <Button onClick={() => refetch()} variant="outline">Try Again</Button>
      </div>
    )
  }

  const statusOptions = [
    { value: '', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'out-for-delivery', label: 'Out for Delivery' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', /* Readable amber */
      confirmed: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      preparing: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      'out-for-delivery': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      delivered: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', /* Muted green */
      cancelled: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20', /* Muted red */
    }
    const icons = {
      pending: Clock,
      confirmed: CheckCircle,
      preparing: Package,
      'out-for-delivery': Truck,
      delivered: CheckCircle,
      cancelled: XCircle,
    }
    const Icon = icons[status] || Clock

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || styles.pending}`}>
        <Icon className="w-3.5 h-3.5" />
        <span className="capitalize">{status?.replace(/-/g, ' ') || 'Pending'}</span>
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-[var(--text)]">Manage Orders</h2>
          {isFetching && !isLoading && <LoadingSpinner size="sm" />}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-[var(--muted)] dark:hover:bg-[var(--surface)] transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/orders/trash')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-gray-200 dark:border-[color:var(--border)] bg-white dark:bg-[var(--card)] text-gray-700 dark:text-[var(--text)] hover:bg-gray-50 dark:hover:bg-[var(--surface)] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Trash
          </button>
          <span className="text-gray-500 dark:text-[var(--muted)] text-sm">
            {ordersData?.data?.pagination?.totalOrders || 0} total orders
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl p-4 backdrop-blur-sm shadow-sm">
        <div className="grid lg:grid-cols-6 gap-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-[var(--muted)] w-4 h-4" />
            <input
              type="text"
              placeholder="Search by Order ID, Name or Email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--surface)] text-gray-900 dark:text-[var(--text)] placeholder:text-gray-500 dark:placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] text-sm transition-all"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={datePreset}
            onChange={(e) => {
              const v = e.target.value
              setDatePreset(v)
              if (v !== 'custom') {
                setDateFrom('')
                setDateTo('')
              }
            }}
            className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
          >
            <option value="">All dates</option>
            <option value="today">Today</option>
            <option value="last7">Last 7 days</option>
            <option value="last30">Last 30 days</option>
            <option value="custom">Custom range</option>
          </select>

          <div className="lg:col-span-2 grid grid-cols-2 gap-3">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDatePreset('custom')
                setDateFrom(e.target.value)
              }}
              disabled={datePreset !== 'custom'}
              className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDatePreset('custom')
                setDateTo(e.target.value)
              }}
              disabled={datePreset !== 'custom'}
              className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-[color:var(--border)] bg-gray-50 dark:bg-[var(--bg)] text-gray-900 dark:text-[var(--text)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Admin-friendly table */}
      <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl overflow-hidden backdrop-blur-sm shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[color:var(--border)] bg-gray-50/80 dark:bg-[var(--surface)] text-xs uppercase tracking-wider text-gray-500 dark:text-[var(--muted)] font-medium">
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Order</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Customer</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Details</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10">Status</th>
                <th className="px-6 py-4 sticky top-0 bg-gray-50/80 dark:bg-[var(--surface)] backdrop-blur-md z-10 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-[color:var(--border)]">
              {isLoading ? (
                <tr>
                  <td colSpan="5">
                    <TableSkeleton />
                  </td>
                </tr>
              ) : orders.map((order) => {
                const orderIdDisplay = order?.orderNumber ? `#${order.orderNumber}` : `#${safeText(order?._id)}`
                const customerName = safeText(order?.user?.name, 'Guest')
                const email = safeText(order?.user?.email)
                const phone = safeText(order?.user?.phone)
                const address = formatAddress(order?.deliveryAddress)
                const itemsCount = getItemsCount(order)
                const paymentMethod = getPaymentLabel(order?.paymentMethod)
                const isOrderUpdating = isUpdating === order._id

                return (
                  <tr key={order._id} className={`hover:bg-gray-50 dark:hover:bg-[var(--bg)] transition-colors duration-150 ${isOrderUpdating ? 'opacity-50 pointer-events-none' : ''}`}>
                    <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-1">
                        <Link 
                          to={`/admin/orders/${order._id}`}
                          className="font-semibold text-primary-600 dark:text-primary-400 hover:underline hover:text-primary-700 dark:hover:text-primary-300"
                        >
                          {orderIdDisplay}
                        </Link>
                        <span className="text-xs text-gray-500 dark:text-[var(--muted)]">
                          {order?.createdAt ? formatDate(order.createdAt) : '—'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-gray-900 dark:text-[var(--text)]">{customerName}</span>
                        <span className="text-xs text-gray-500 dark:text-[var(--muted)]">{phone}</span>
                        <span className="text-xs text-gray-400 dark:text-[var(--muted)] truncate max-w-[180px]" title={email}>{email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-gray-900 dark:text-[var(--text)]">{formatPrice(order?.totalAmount || 0)}</span>
                        <span className="text-xs text-gray-500 dark:text-[var(--muted)]">{itemsCount} items • {paymentMethod}</span>
                        <span className="text-xs text-gray-400 dark:text-[var(--muted)] truncate max-w-[250px]" title={address}>{address}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex flex-col gap-2">
                        {getStatusBadge(order.status)}
                        {/* Quick Status Actions */}
                        {order.status === 'pending' && (
                          <div className="flex gap-1">
                            <button onClick={() => handleStatusUpdate(order._id, 'confirmed')} className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded border border-blue-100 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800 dark:hover:bg-blue-900/40">Confirm</button>
                            <button onClick={() => handleStatusUpdate(order._id, 'cancelled')} className="text-[10px] px-2 py-0.5 bg-red-50 text-red-600 rounded border border-red-100 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/40">Cancel</button>
                          </div>
                        )}
                        {order.status === 'confirmed' && (
                          <button onClick={() => handleStatusUpdate(order._id, 'preparing')} className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded border border-indigo-100 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800 dark:hover:bg-indigo-900/40 w-fit">Start Preparing</button>
                        )}
                        {order.status === 'preparing' && (
                          <button onClick={() => handleStatusUpdate(order._id, 'out-for-delivery')} className="text-[10px] px-2 py-0.5 bg-purple-50 text-purple-600 rounded border border-purple-100 hover:bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800 dark:hover:bg-purple-900/40 w-fit">Ship Order</button>
                        )}
                        {order.status === 'out-for-delivery' && (
                          <button onClick={() => handleStatusUpdate(order._id, 'delivered')} className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded border border-emerald-100 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800 dark:hover:bg-emerald-900/40 w-fit">Mark Delivered</button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/orders/${order._id}`)}
                          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-[var(--muted)] dark:hover:bg-[var(--bg)] transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSoftDelete(order._id)}
                          className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20 transition-colors"
                          title="Move to Trash"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {!isLoading && orders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-[var(--muted)]">
              <Package className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">No orders found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {ordersData?.data?.pagination && ordersData.data.pagination.totalPages > 1 && (
        <div className="bg-white dark:bg-[var(--card)] border border-gray-200 dark:border-[color:var(--border)] rounded-xl p-4 backdrop-blur-sm shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-[var(--muted)] font-medium">
              Showing {((ordersData.data.pagination.currentPage - 1) * 13) + 1} to {Math.min(ordersData.data.pagination.currentPage * 13, ordersData.data.pagination.totalOrders)} of {ordersData.data.pagination.totalOrders} orders
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={!ordersData.data.pagination.hasPrevPage}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="border-gray-200 dark:border-[color:var(--border)] text-gray-700 dark:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-[var(--surface)] hover:text-gray-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                Previous
              </Button>
              
              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, ordersData.data.pagination.totalPages) }, (_, i) => {
                  let pageNum;
                  const totalPages = ordersData.data.pagination.totalPages;
                  const currentPage = ordersData.data.pagination.currentPage;
                  
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`min-w-[36px] h-9 px-3 rounded-lg text-sm font-medium transition-all ${
                        pageNum === currentPage
                          ? 'bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white shadow-lg'
                          : 'text-gray-700 dark:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-[var(--surface)] border border-gray-200 dark:border-[color:var(--border)]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <Button 
                variant="outline" 
                size="sm" 
                disabled={!ordersData.data.pagination.hasNextPage}
                onClick={() => setPage(p => p + 1)}
                className="border-gray-200 dark:border-[color:var(--border)] text-gray-700 dark:text-[var(--text)] hover:bg-gray-100 dark:hover:bg-[var(--surface)] hover:text-gray-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirm)}
        onClose={() => !deleteLoading && setConfirm(null)}
        onConfirm={confirm?.onConfirm}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        variant={confirm?.variant || 'danger'}
        loading={deleteLoading}
      />
    </div>
  )
}

export default AdminOrders