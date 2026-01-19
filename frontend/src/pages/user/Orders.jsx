import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { orderService } from '@services/orderService'
import { useCart } from '@hooks/useCart'
import { formatDate, formatPrice, getOrderStatusLabel, getImageUrl } from '@utils/helpers'
import { Skeleton } from '@components/ui/Skeleton'
import Button from '@components/ui/Button'
import { Package, Clock, ChevronRight, RefreshCw, ShoppingBag, Calendar, MapPin } from 'lucide-react'

const UserOrders = () => {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { data: ordersData, isLoading, error } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => orderService.getMyOrders(),
    refetchInterval: 60000, // Poll every 60 seconds for updates
    refetchOnWindowFocus: false, // Disable to prevent duplicate calls
    staleTime: 30000, // Consider data fresh for 30 seconds
    cacheTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const OrdersSkeleton = () => (
    <div className="max-w-5xl mx-auto space-y-8 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-4 w-64 rounded-lg" />
        </div>
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            <div className="flex justify-between mb-6">
              <div className="space-y-3">
                <Skeleton className="h-6 w-32 rounded-lg" />
                <Skeleton className="h-4 w-48 rounded-lg" />
              </div>
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
            <div className="flex justify-end gap-3">
              <Skeleton className="h-10 w-32 rounded-full" />
              <Skeleton className="h-10 w-32 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  if (isLoading) {
    return <OrdersSkeleton />
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6">
          <Package className="w-10 h-10 text-red-500" />
        </div>
        <h3 className="text-2xl font-bold text-[var(--text)] mb-2">Error Loading Orders</h3>
        <p className="text-[var(--muted)] max-w-md mx-auto mb-8">
          {error.response?.data?.message || 'We couldn\'t fetch your order history. Please try again later.'}
        </p>
        <Button onClick={() => window.location.reload()} variant="outline">
          Try Again
        </Button>
      </div>
    )
  }

  const orders = ordersData?.data?.orders || (Array.isArray(ordersData?.data) ? ordersData.data : []) || [];

  const handleReorder = (order) => {
    if (!order?.items) return
    
    order.items.forEach(item => {
      if (item.foodItem) {
        addToCart(item.foodItem, item.quantity)
        return
      }

      if (item.deal) {
        addToCart(
          {
            _id: item.deal._id,
            name: item.deal.title,
            price: item.price,
            unitPrice: item.price,
            image: item.deal.image,
            isDeal: true,
          },
          item.quantity
        )
      }
    })
    navigate('/cart')
  }

  const getStatusStyles = (status) => {
    const styles = {
      'pending': 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
      'confirmed': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      'preparing': 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
      'out-for-delivery': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      'delivered': 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
      'cancelled': 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    }
    return styles[status] || 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20'
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="w-24 h-24 bg-[var(--surface)] rounded-full flex items-center justify-center mb-6 shadow-inner">
          <ShoppingBag className="w-10 h-10 text-[var(--muted)] opacity-50" />
        </div>
        <h3 className="text-2xl font-bold text-[var(--text)] mb-3 font-display">No Orders Yet</h3>
        <p className="text-[var(--muted)] max-w-md mx-auto mb-8 text-lg">
          Looks like you haven't placed any orders yet. Discover our delicious menu and start your journey!
        </p>
        <Link to="/menu">
          <Button size="lg" className="shadow-lg shadow-[var(--accent)]/20">
            Browse Menu
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display text-[var(--text)]">Order History</h2>
          <p className="text-[var(--muted)] mt-1 flex items-center gap-2">
            <Package className="w-4 h-4" />
            Track and manage your recent orders
          </p>
        </div>
        <div className="bg-[var(--surface)] px-5 py-2.5 rounded-full text-sm font-medium text-[var(--text)] border border-[var(--border)] shadow-sm flex items-center gap-2">
          <span>Total Orders:</span>
          <span className="bg-[var(--bg)] px-2 py-0.5 rounded-md text-[var(--accent)] font-bold shadow-sm border border-[var(--border)]">
            {orders.length}
          </span>
        </div>
      </div>

      {/* Orders List */}
      <div className="grid gap-6">
        {orders.map((order) => (
          <div 
            key={order._id} 
            className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-[var(--accent)]/30"
          >
            {/* Order Header */}
            <div className="p-6 border-b border-[var(--border)] bg-[var(--surface)]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-lg text-[var(--text)]">
                    Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusStyles(order.status)}`}>
                    {getOrderStatusLabel(order.status)}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {formatDate(order.createdAt)}
                  </span>
                  {order.items.length > 0 && (
                    <span className="flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4" />
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-[var(--muted)]">Total Amount</p>
                  <p className="text-xl font-bold text-[var(--text)]">{formatPrice(order.totalAmount)}</p>
                </div>
              </div>
            </div>

            {/* Order Items Preview */}
            <div className="p-6">
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {order.items.slice(0, 2).map((item) => (
                  <div key={item._id} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--surface)]/50 border border-[var(--border)]/50 transition-colors hover:bg-[var(--surface)]">
                    <div className="w-16 h-16 bg-[var(--bg)] rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden relative shadow-sm border border-[var(--border)]">
                      {(item.foodItem?.image || item.deal?.image) ? (
                        <img
                          src={getImageUrl(item.foodItem?.image || item.deal?.image)}
                          alt={item.foodItem?.name || item.deal?.title || 'Item'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.style.display = 'none'
                            e.target.nextSibling.style.display = 'flex'
                          }}
                        />
                      ) : null}
                      <div className={`w-full h-full flex items-center justify-center absolute inset-0 bg-[var(--surface)] ${(item.foodItem?.image || item.deal?.image) ? 'hidden' : ''}`}>
                        <Package className="w-6 h-6 text-gray-400 opacity-50" />
                      </div>
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-medium text-[var(--text)] truncate">{item.foodItem?.name || item.deal?.title || 'Unknown Item'}</h4>
                      <p className="text-sm text-[var(--muted)] mt-0.5">
                        {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
                {order.items.length > 2 && (
                  <div className="flex items-center justify-center p-3 rounded-xl bg-[var(--surface)]/30 border border-[var(--border)]/50 border-dashed text-[var(--muted)] text-sm font-medium">
                    +{order.items.length - 2} more items
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-[var(--border)]">
                {order.status === 'delivered' && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleReorder(order)}
                    className="gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Reorder
                  </Button>
                )}
                <Link to={`/dashboard/orders/${order._id}`}>
                  <Button className="w-full sm:w-auto gap-2 group-hover:translate-x-1 transition-transform">
                    View Details
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default UserOrders