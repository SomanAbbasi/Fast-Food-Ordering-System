import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  ArrowLeft, User, Mail, Phone, MapPin, Calendar, ShoppingBag, DollarSign,
  Shield, ShieldOff, Eye, Package, Clock, CreditCard, ChevronRight, X, Search, Filter
} from 'lucide-react'
import { formatDate, formatPrice, getImageUrl, handleImageError } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import toast from 'react-hot-toast'
import { adminService } from '@services/adminService'

const UserDetails = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [selectedOrder, setSelectedOrder] = useState(null)
  
  // Order filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  // Fetch user details
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ['user-details', userId],
    queryFn: () => adminService.getUserDetails(userId),
    enabled: !!userId
  })

  // Fetch user orders
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['user-orders', userId],
    queryFn: () => adminService.getUserOrders(userId),
    enabled: !!userId
  })

  const user = userData?.data || {}
  const orders = ordersData?.data?.orders || []
  const stats = ordersData?.data?.stats || {}

  // Filter orders based on search, status, and date
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      // Search filter (order number, payment method)
      const matchesSearch = searchQuery === '' || 
        order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.paymentMethod?.toLowerCase().includes(searchQuery.toLowerCase())

      // Status filter
      const matchesStatus = statusFilter === '' || order.status === statusFilter

      // Date filter
      let matchesDate = true
      if (dateFilter) {
        const orderDate = new Date(order.createdAt)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        switch (dateFilter) {
          case 'today':
            matchesDate = orderDate >= today
            break
          case 'week':
            const weekAgo = new Date(today)
            weekAgo.setDate(weekAgo.getDate() - 7)
            matchesDate = orderDate >= weekAgo
            break
          case 'month':
            const monthAgo = new Date(today)
            monthAgo.setMonth(monthAgo.getMonth() - 1)
            matchesDate = orderDate >= monthAgo
            break
          case '3months':
            const threeMonthsAgo = new Date(today)
            threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
            matchesDate = orderDate >= threeMonthsAgo
            break
          default:
            matchesDate = true
        }
      }

      return matchesSearch && matchesStatus && matchesDate
    })
  }, [orders, searchQuery, statusFilter, dateFilter])

  // Toggle block mutation
  const toggleBlockMutation = useMutation({
    mutationFn: () => adminService.toggleUserBlock(userId),
    onSuccess: () => {
      toast.success(`User ${user.isBlocked ? 'unblocked' : 'blocked'} successfully`)
      queryClient.invalidateQueries(['user-details', userId])
      queryClient.invalidateQueries(['admin-users'])
    },
    onError: () => {
      toast.error('Failed to update user status')
    }
  })

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
      'confirmed': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      'preparing': 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
      'out-for-delivery': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      'delivered': 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
      'cancelled': 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
    }
    return colors[status] || 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20'
  }

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner />
      </div>
    )
  }

  if (!user._id) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">User Not Found</h3>
        <Button onClick={() => navigate('/admin/users')} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Users
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
              <span className="hover:text-primary-600 dark:hover:text-primary-400 cursor-pointer" onClick={() => navigate('/admin')}>Admin</span>
              <ChevronRight className="w-4 h-4" />
              <span className="hover:text-primary-600 dark:hover:text-primary-400 cursor-pointer" onClick={() => navigate('/admin/users')}>Users</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900 dark:text-white">User Details</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">User Profile Details</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => navigate('/admin/users')}
              className="border-gray-300 dark:border-gray-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Users
            </Button>
            <Button
              onClick={() => toggleBlockMutation.mutate()}
              disabled={toggleBlockMutation.isLoading}
              className={
                user.isBlocked
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }
            >
              {user.isBlocked ? (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Unblock User
                </>
              ) : (
                <>
                  <ShieldOff className="w-4 h-4 mr-2" />
                  Block User
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* User Information Section - Horizontal Layout */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
        <div className="flex items-start gap-6 mb-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden flex-shrink-0">
            {user.avatar && user.avatar !== 'default-avatar.png' ? (
              <img 
                src={getImageUrl(user.avatar, { width: 120, quality: 'auto:good' })} 
                alt={user.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                onError={handleImageError}
              />
            ) : (
              <User className="w-12 h-12 text-primary-600 dark:text-primary-400" />
            )}
          </div>

          {/* User Basic Info */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{user.name}</h2>
            <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 mb-2">
              <Mail className="w-4 h-4" />
              {user.email}
            </p>
            <div className="flex items-center gap-3 mb-4">
              <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${
                user.isBlocked
                  ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                  : 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20'
              }`}>
                {user.isBlocked ? 'Blocked' : 'Active'}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                ID: {user._id?.slice(-8).toUpperCase()}
              </span>
            </div>

            {/* User Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {user.phone && (
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    Phone
                  </div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{user.phone}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Joined
                </div>
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(user.createdAt).split(',')[0]}
                </div>
              </div>
              {user.lastLogin && (
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Last Login
                  </div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatDate(user.lastLogin).split(',')[0]}
                  </div>
                </div>
              )}
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Role
                </div>
                <div className="text-sm font-medium text-gray-900 dark:text-white capitalize">{user.role || 'user'}</div>
              </div>
            </div>

            {/* Address if available */}
            {user.address && (
              <div className="mt-4">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Address
                </div>
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {[user.address.street, user.address.city, user.address.state, user.address.zipCode]
                    .filter(Boolean)
                    .join(', ') || 'Not provided'}
                </div>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-6">
            <div className="text-center min-w-[100px]">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                {stats.totalOrders || 0}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Total Orders</div>
            </div>
            <div className="text-center min-w-[100px]">
              <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-1">
                {formatPrice(stats.totalSpent || 0)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Total Spent</div>
            </div>
            <div className="text-center min-w-[100px]">
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {formatPrice(stats.averageOrderValue || 0)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Avg Order</div>
            </div>
          </div>
        </div>
      </div>

      {/* Orders History Section - Full Width */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Order History ({filteredOrders.length} {filteredOrders.length !== orders.length ? `of ${orders.length}` : ''})
          </h3>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="out-for-delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
          >
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last Month</option>
            <option value="3months">Last 3 Months</option>
          </select>

          <Button
            variant="outline"
            onClick={() => {
              setSearchQuery('')
              setStatusFilter('')
              setDateFilter('')
            }}
            className="border-gray-300 dark:border-gray-600"
          >
            <Filter className="w-4 h-4 mr-2" />
            Clear Filters
          </Button>
        </div>

        {ordersLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">
              {orders.length === 0 ? 'No orders yet' : 'No orders match your filters'}
            </p>
            <p className="text-sm mt-1">
              {orders.length === 0 
                ? "This user hasn't placed any orders" 
                : 'Try adjusting your search or filter criteria'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-medium">
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Items</th>
                  <th className="pb-3 pr-4">Payment</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-4 pr-4">
                      <span className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                        #{order.orderNumber}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-sm text-gray-600 dark:text-gray-400">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {order.items?.length || 0}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900 dark:text-white capitalize">
                          {order.paymentMethod}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </td>
                    <td className="py-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedOrder(order)}
                        className="border-gray-300 dark:border-gray-600"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <>
          <div 
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="fixed inset-4 md:inset-10 lg:inset-20 z-[60] bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col border border-gray-200 dark:border-gray-700">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Order Details - #{selectedOrder.orderNumber}
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Order Items */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Order Items</h4>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-lg bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center relative">
                            {(item.foodItem?.image || item.deal?.image) ? (
                              <img
                                src={getImageUrl(item.foodItem?.image || item.deal?.image, { width: 120, quality: 'auto:eco' })}
                                alt={item.foodItem?.name || item.deal?.title || 'Item'}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                                onError={handleImageError}
                              />
                            ) : null}
                            <div className={`w-full h-full flex items-center justify-center absolute inset-0 bg-gray-200 dark:bg-gray-700 ${(item.foodItem?.image || item.deal?.image) ? 'hidden' : ''}`}>
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white text-sm">
                              {item.foodItem?.name || item.deal?.title || 'Unknown Item'}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Qty: {item.quantity} × {formatPrice(item.price)}
                            </div>
                          </div>
                        </div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {formatPrice(item.subtotal)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Subtotal</span>
                      <span>{formatPrice((selectedOrder.totalAmount || 0) - (selectedOrder.deliveryFee || 0))}</span>
                    </div>
                    {selectedOrder.deliveryFee > 0 && (
                      <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Delivery Fee</span>
                        <span>{formatPrice(selectedOrder.deliveryFee)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold text-gray-900 dark:text-white text-base pt-2 border-t border-gray-200 dark:border-gray-700">
                      <span>Total</span>
                      <span>{formatPrice(selectedOrder.totalAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Payment Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Payment Method</span>
                      <span className="font-medium text-gray-900 dark:text-white capitalize">{selectedOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Payment Status</span>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        selectedOrder.paymentStatus === 'completed' 
                          ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                          : 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
                      }`}>
                        {selectedOrder.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delivery Address */}
                {selectedOrder.deliveryAddress && (
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Delivery Address
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {[
                        selectedOrder.deliveryAddress.street,
                        selectedOrder.deliveryAddress.city,
                        selectedOrder.deliveryAddress.state,
                        selectedOrder.deliveryAddress.zipCode
                      ].filter(Boolean).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default UserDetails
