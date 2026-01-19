import { useParams, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, Clock, MapPin, Phone, Home, Package, Truck, XCircle } from 'lucide-react'
import { orderService } from '@services/orderService'
import { formatPrice, getImageUrl, formatDate } from '@utils/helpers'
import Button from '@components/ui/Button'
import LoadingSpinner from '@components/ui/LoadingSpinner'

const OrderConfirmation = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  // Removed auto-redirect countdown to allow user to view status
  // const [countdown, setCountdown] = useState(15)

  const STATUS_STEPS = [
    { key: 'pending', label: 'Pending', icon: Clock },
    { key: 'confirmed', label: 'Confirmed', icon: Check },
    { key: 'preparing', label: 'Preparing', icon: Package },
    { key: 'out-for-delivery', label: 'Out for Delivery', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: Home },
  ]

  const normalizeStatus = (status) => {
    const s = String(status || '').toLowerCase()

    // Common legacy/alternate values
    if (s === 'processing') return 'preparing'
    if (s === 'shipped') return 'out-for-delivery'
    if (s === 'out_for_delivery') return 'out-for-delivery'
    if (s === 'out for delivery') return 'out-for-delivery'

    return s
  }

  const { data: orderData, isLoading, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderService.getOrder(orderId),
    retry: 1,
    refetchInterval: 60000, // Poll every 60 seconds for status updates
    staleTime: 30000, // Consider data fresh for 30 seconds
    cacheTime: 5 * 60 * 1000, // Cache for 5 minutes
    refetchOnWindowFocus: false,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
  })

  // Removed auto-redirect effect
  /*
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          navigate('/')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [navigate])
  */

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Order Details Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            We couldn't retrieve the details for order #{orderId}.
          </p>
          <Link to="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  const order = orderData?.data || orderData
  const normalizedStatus = normalizeStatus(order?.status)

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Order Details Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            We couldn't retrieve the details for order #{orderId}.
          </p>
          <Link to="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full">
        <div className="card p-8 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-500" />
          </div>

          {/* Success Message */}
          <h2 className="text-3xl font-bold mb-4 font-display">
            {normalizedStatus === 'delivered' ? 'Order Delivered!' : 
             normalizedStatus === 'cancelled' ? 'Order Cancelled' :
             'Order Confirmed!'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Thank you for your order. We've received it and will begin processing it right away.
          </p>

          {/* Order ID Badge */}
          <div className="inline-block bg-gray-100 dark:bg-gray-700 rounded-full px-4 py-2 mb-8">
            <span className="text-sm font-mono text-gray-600 dark:text-gray-300">
              Order ID: <span className="font-bold text-gray-900 dark:text-white">{order.orderNumber ? `#${order.orderNumber}` : `#${order._id.slice(-6).toUpperCase()}`}</span>
            </span>
          </div>

          {/* Status Timeline (single source of truth) */}
          <div className="mb-8 py-4">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 dark:bg-gray-700 -z-10" />

              {STATUS_STEPS.map(({ key, label, icon: Icon }) => {
                const statusOrder = STATUS_STEPS.map((s) => s.key)

                const currentStatusIndex = statusOrder.indexOf(normalizedStatus)
                const stepIndex = statusOrder.indexOf(key)

                const isKnownStatus = currentStatusIndex !== -1
                const isCompleted = isKnownStatus && stepIndex <= currentStatusIndex
                const isCurrent = isKnownStatus && stepIndex === currentStatusIndex

                return (
                  <div key={key} className="flex flex-col items-center bg-white dark:bg-gray-800 px-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                        isCompleted
                          ? 'bg-primary-500 border-primary-500 text-white'
                          : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400'
                      }`}
                      title={label}
                    >
                      <Icon size={18} />
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium ${
                        isCurrent ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                )
              })}
            </div>

            {normalizedStatus === 'cancelled' && (
               <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
                 <div className="flex items-center justify-center gap-2">
                   <XCircle size={20} />
                   <span className="font-medium">Order Cancelled</span>
                 </div>
                 {order.cancellationReason && (
                   <p className="text-sm mt-1">Reason: {order.cancellationReason}</p>
                 )}
               </div>
            )}

            {normalizedStatus && normalizedStatus !== 'cancelled' && !STATUS_STEPS.some((s) => s.key === normalizedStatus) && (
              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 rounded-lg text-sm">
                Current status: <span className="font-semibold">{order.status}</span>
              </div>
            )}
          </div>

          {/* Order Details */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-lg mb-4">Order Details</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="text-left">
                <p className="text-gray-600 dark:text-gray-400 mb-1">Order Number</p>
                <p className="font-semibold">#{order.orderNumber || orderId}</p>
              </div>
              <div className="text-left">
                <p className="text-gray-600 dark:text-gray-400 mb-1">Estimated Delivery</p>
                <p className="font-semibold flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {order.estimatedDeliveryTime ? formatDate(order.estimatedDeliveryTime) : '30-45 minutes'}
                </p>
              </div>
              <div className="text-left">
                <p className="text-gray-600 dark:text-gray-400 mb-1">Delivery Address</p>
                <p className="font-semibold flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                </p>
              </div>
              <div className="text-left">
                <p className="text-gray-600 dark:text-gray-400 mb-1">Payment Method</p>
                <p className="font-semibold capitalize">{order.paymentMethod?.replace('-', ' ')}</p>
              </div>
            </div>
            
            {/* Order Items Preview */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-left text-gray-600 dark:text-gray-400 mb-3">Items Ordered</p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                {order.items?.map((item) => (
                  <div key={item._id} className="relative group">
                    <div className="w-16 h-16 bg-white dark:bg-gray-700 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 flex items-center justify-center">
                      {(item.foodItem?.image || item.deal?.image) ? (
                        <img
                          src={getImageUrl(item.foodItem?.image || item.deal?.image)}
                          alt={item.foodItem?.name || item.deal?.title || 'Item'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.style.display = 'none'
                            e.target.parentElement.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>'
                          }}
                        />
                      ) : (
                        <Package className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                      {item.quantity}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-right">
                <p className="text-lg font-bold text-primary-600">
                  Total: {formatPrice(order.totalAmount)}
                </p>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mb-8">
            <h3 className="font-semibold text-lg mb-4">What happens next?</h3>
            <div className="space-y-3 text-left">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-500 font-semibold text-sm">1</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  We'll confirm your order and send it to our kitchen
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-500 font-semibold text-sm">2</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Our chefs will prepare your fresh, delicious meal
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-500 font-semibold text-sm">3</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Your order will be delivered hot and fresh to your door
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to={`/dashboard/orders/${orderId}`} className="flex-1">
              <Button variant="outline" className="w-full">
                Track Order
              </Button>
            </Link>
            <Link to="/" className="flex-1">
              <Button className="w-full">
                Continue Shopping
              </Button>
            </Link>
          </div>

          {/* Auto-redirect */}
          {/* <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            Redirecting to home in {countdown} seconds...
          </div> */}
        </div>

        {/* Support Information */}
        <div className="mt-8 card p-6">
          <h3 className="font-semibold text-lg mb-4">Need Help?</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-primary-500" />
              <span>Call us: +1 (555) 123-4567</span>
            </div>
            <div className="flex items-center space-x-2">
              <Home className="w-4 h-4 text-primary-500" />
              <span>Track your order online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmation