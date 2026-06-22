import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import ConfirmDialog from '@components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { formatDate, formatPrice, getImageUrl, handleImageError } from '@utils/helpers'
import { ArrowLeft, Package, User, Phone, Mail, MapPin, CreditCard, StickyNote, Clock, CheckCircle } from 'lucide-react'

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const statusFlow = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['out-for-delivery', 'cancelled'],
  'out-for-delivery': ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

const statusSteps = [
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out-for-delivery', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' }
]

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

const paymentMethodLabel = (method) => {
  const m = String(method || '').toLowerCase()
  if (m === 'cod') return 'Cash on Delivery'
  if (m === 'card') return 'Card'
  if (m === 'online') return 'Online'
  return safeText(method)
}

const paymentStatusLabel = (status) => {
  const s = String(status || '').toLowerCase()
  if (!s) return '—'
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const AdminOrderDetails = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [confirm, setConfirm] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-order', orderId],
    queryFn: () => adminService.getOrderById(orderId),
    // Avoid hitting backend rate limiter
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (error?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const order = useMemo(() => {
    const raw = data?.data || data || {}
    return raw.order || raw
  }, [data])

  const currentStatus = order?.status
  const allowedNext = statusFlow[currentStatus] || []

  const getStepStatus = (stepId) => {
    if (currentStatus === 'cancelled') return 'cancelled'
    
    const statusOrder = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered']
    const currentIndex = statusOrder.indexOf(currentStatus)
    const stepIndex = statusOrder.indexOf(stepId)

    if (stepIndex < currentIndex) return 'completed'
    if (stepIndex === currentIndex) return 'current'
    return 'upcoming'
  }

  const onChangeStatus = (newStatus) => {
    if (!order?._id) return

    if (newStatus === currentStatus) {
      toast.error('Order is already in this status')
      return
    }

    setConfirm({
      title: 'Update order status?',
      message: `Change status to "${newStatus.replace(/-/g, ' ')}"?`,
      confirmLabel: 'Update status',
      variant: 'primary',
      onConfirm: async () => {
        setActionLoading(true)
        try {
          await adminService.updateOrderStatus(order._id, newStatus)
          toast.success('Order status updated')
          setConfirm(null)
          await queryClient.invalidateQueries(['admin-orders'])
          setTimeout(() => queryClient.invalidateQueries(['admin-notification-count']), 500)
          setTimeout(() => queryClient.invalidateQueries(['admin-dashboard']), 1000)
          refetch()
        } catch (e) {
          if (e?.response?.status === 429) {
            toast.error('Too many requests. Please wait a moment and try again.')
          } else {
            toast.error(e?.response?.data?.message || 'Failed to update status')
          }
        } finally {
          setActionLoading(false)
        }
      },
    })
  }

  const onSoftDelete = () => {
    if (!order?._id) return

    setConfirm({
      title: 'Move order to trash?',
      message: 'The order will be hidden from the active list. You can restore it from Orders Trash.',
      confirmLabel: 'Move to trash',
      variant: 'danger',
      onConfirm: async () => {
        setActionLoading(true)
        try {
          await adminService.softDeleteOrder(order._id)
          toast.success('Order moved to trash')
          setConfirm(null)
          await queryClient.invalidateQueries(['admin-orders'])
          await queryClient.invalidateQueries(['admin-orders-trash'])
          navigate('/admin/orders')
        } catch (e) {
          toast.error(e?.response?.data?.message || 'Failed to delete order')
        } finally {
          setActionLoading(false)
        }
      },
    })
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Error loading order details</p>
        <Button onClick={() => navigate('/admin/orders')} variant="outline">
          Back to Orders
        </Button>
      </div>
    )
  }

  if (!order?._id) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin/orders')}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Order #{order.orderNumber}
        </h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize
          ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 
            order.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
            'bg-blue-100 text-blue-800'}`}
        >
          {order.status.replace(/-/g, ' ')}
        </span>
      </div>

      {/* Timeline */}
      {order.status !== 'cancelled' && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="relative">
            <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 dark:bg-gray-700 -translate-y-1/2 hidden md:block" />
            <div className="flex flex-col md:flex-row justify-between relative z-10 gap-8 md:gap-0">
              {statusSteps.map((step, index) => {
                const status = getStepStatus(step.id)
                return (
                  <div key={step.id} className="flex flex-col items-center bg-white dark:bg-gray-800 md:px-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300
                      ${status === 'completed' ? 'bg-green-500 border-green-500 text-white' : 
                        status === 'current' ? 'bg-blue-500 border-blue-500 text-white' : 
                        'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-300 dark:text-gray-500'}`}
                    >
                      {status === 'completed' ? <CheckCircle className="w-6 h-6" /> : 
                       status === 'current' ? <Clock className="w-6 h-6" /> :
                       <div className="w-3 h-3 rounded-full bg-current" />}
                    </div>
                    <span className={`mt-2 text-sm font-medium ${
                      status === 'completed' ? 'text-green-600' :
                      status === 'current' ? 'text-blue-600' :
                      'text-gray-400'
                    }`}>
                      {step.label}
                    </span>
                    {status === 'completed' && order.statusHistory?.find(h => h.status === step.id) && (
                      <span className="text-xs text-gray-400 mt-1">
                        {new Date(order.statusHistory.find(h => h.status === step.id).timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Order Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                Order Items
              </h2>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {order.items?.map((item, index) => (
                <div key={index} className="p-6 flex items-start gap-4">
                  {(item.foodItem?.image || item.foodItem?.images?.[0] || item.deal?.image) ? (
                    <img
                        src={getImageUrl(item.foodItem?.image || item.foodItem?.images?.[0] || item.deal?.image, { width: 160, quality: 'auto:eco' })}
                        alt={item.foodItem?.name || item.deal?.title || 'Item'}
                        loading="lazy"
                        decoding="async"
                        className="w-20 h-20 object-cover rounded-lg bg-gray-100 dark:bg-gray-700 flex-shrink-0"
                        onError={handleImageError}
                    />
                  ) : (
                    <div className="w-20 h-20 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700 flex-shrink-0 text-gray-400">
                      <Package size={32} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-white">{item.foodItem?.name || item.deal?.title || 'Unknown Item'}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Quantity: {item.quantity} × {formatPrice(((item.subtotal || 0) / item.quantity))}
                    </p>
                    
                    {/* Display Selected Options */}
                    <div className="mt-2 space-y-1">
                      {/* Size */}
                      {item.selectedSize && (
                        <div className="text-xs">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium">
                            Size: {item.selectedSize.name}
                            {item.selectedSize.price > 0 && ` (+${formatPrice(item.selectedSize.price)})`}
                          </span>
                        </div>
                      )}
                      
                      {/* Radio Options */}
                      {item.selectedRadio && Object.entries(item.selectedRadio).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(item.selectedRadio).map(([groupName, choice], idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium">
                              {groupName}: {choice.name}
                              {choice.price > 0 && ` (+${formatPrice(choice.price)})`}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Addons */}
                      {item.selectedAddons && item.selectedAddons.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.selectedAddons.map((addon, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-xs font-medium">
                              + {addon.name}
                              {addon.price > 0 && ` (+${formatPrice(addon.price)})`}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Drinks */}
                      {item.selectedDrinks && item.foodItem && Object.entries(item.selectedDrinks).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(item.selectedDrinks).map(([drinkName, qty], idx) => {
                            const drinkPrice = item.foodItem?.options?.drinks?.find(d => d.name === drinkName)?.price || 0
                            return (
                              <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium">
                                {drinkName} x{qty}
                                {drinkPrice > 0 && ` (+${formatPrice(drinkPrice * qty)})`}
                              </span>
                            )
                          })}
                        </div>
                      )}
                      
                      {/* Legacy Options Format */}
                      {item.selectedOptions && Array.isArray(item.selectedOptions) && item.selectedOptions.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.selectedOptions.map((opt, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium">
                              {opt.groupName}: {opt.optionName}
                              {opt.quantity > 1 && ` x${opt.quantity}`}
                              {opt.price > 0 && ` (+${formatPrice(opt.price * (opt.quantity || 1))})`}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Instructions */}
                      {item.instructions && (
                        <p className="text-xs text-gray-500 italic mt-1">
                          Note: {item.instructions}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right font-medium text-gray-900 dark:text-white flex-shrink-0">
                    {formatPrice(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center text-lg font-bold text-gray-900 dark:text-white">
                <span>Total Amount</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Status Management */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Update Status</h2>
            <div className="flex flex-wrap gap-3">
              {statusOptions.map((option) => {
                const isCurrent = currentStatus === option.value
                const isDisabled = currentStatus === 'cancelled' || (currentStatus === 'delivered' && option.value !== 'cancelled')
                
                return (
                  <button
                    key={option.value}
                    onClick={() => onChangeStatus(option.value)}
                    disabled={isCurrent || isDisabled}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                      ${isCurrent 
                        ? 'bg-blue-600 text-white cursor-default shadow-md' 
                        : isDisabled
                          ? 'bg-gray-100 dark:bg-gray-900 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                          : 'bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-600 hover:border-blue-500 dark:hover:border-blue-500'
                      }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
            {currentStatus === 'cancelled' && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
                This order has been cancelled. No further status updates are allowed.
              </div>
            )}
            {currentStatus === 'delivered' && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg text-sm">
                This order has been delivered. You can only cancel it if needed.
              </div>
            )}
            <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
              Note: You can change the order status to any available state directly.
            </p>
          </div>
        </div>

        {/* Right Column - Customer & Delivery Info */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              Customer Details
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                <User className="w-4 h-4" />
                <span className="font-medium text-gray-900 dark:text-white">{safeText(order.user?.name, 'Guest User')}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${order.user?.email}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                  {safeText(order.user?.email)}
                </a>
              </div>
              {order.user?.phone && (
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4" />
                  <a href={`tel:${order.user.phone}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                    {order.user.phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              Delivery Address
            </h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              {formatAddress(order.deliveryAddress)}
            </p>
          </div>

          {/* Payment Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              Payment Info
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Method</span>
                <span className="font-medium text-gray-900 dark:text-white">{paymentMethodLabel(order.paymentMethod)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Status</span>
                <span className={`font-medium px-2 py-0.5 rounded-full text-xs
                  ${order.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' :
                    order.paymentStatus === 'failed' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'}`}>
                  {paymentStatusLabel(order.paymentStatus)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                Order Notes
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm italic">
                "{order.notes}"
              </p>
            </div>
          )}
        </div>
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

export default AdminOrderDetails
