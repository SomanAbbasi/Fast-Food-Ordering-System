import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { Star, X, Package } from 'lucide-react'
import api from '@services/api'
import toast from 'react-hot-toast'
import { orderService } from '@services/orderService'
import { reviewService } from '@services/reviewService'
import { useCart } from '@hooks/useCart'
import { formatDate, formatPrice, getOrderStatusLabel, getImageUrl } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import { Skeleton } from '@components/ui/Skeleton'

const StarRatingInput = ({ value, onChange, disabled }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        disabled={disabled}
        className={`p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/40 ${disabled ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-slate-700'}`}
        aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
      >
        <Star
          className={`w-7 h-7 ${star <= value ? 'text-amber-400 fill-current' : 'text-gray-300 dark:text-slate-600'}`}
        />
      </button>
    ))}
  </div>
)

const ReviewModal = ({ isOpen, onClose, foodItem, orderId, onSubmitted }) => {
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canSubmit = rating >= 1 && rating <= 5 && reviewText.trim().length > 0 && !isSubmitting

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (rating < 1 || rating > 5) {
      toast.error('Please select a rating')
      return
    }

    if (!reviewText.trim()) {
      toast.error('Please write your feedback')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await reviewService.createReview({
        foodItemId: foodItem._id,
        orderId,
        rating,
        reviewText: reviewText.trim(),
      })

      if (res?.success) {
        toast.success(res?.message || 'Review submitted')
        onClose()
        onSubmitted?.()
      } else {
        toast.error(res?.message || 'Failed to submit review')
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit review')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl border border-gray-100 dark:border-slate-700">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 dark:hover:text-gray-200"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Write a Review</h3>
          <p className="text-sm text-gray-500 dark:text-slate-300 mt-1">{foodItem?.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 mb-2">Rating</label>
            <StarRatingInput value={rating} onChange={setRating} disabled={isSubmitting} />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 mb-2">Feedback</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={4}
              className="w-full px-3 py-2.5 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 dark:bg-slate-700 dark:text-white resize-none"
              placeholder="Share your experience..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

const OrderTracking = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { addToCart } = useCart()
  const [reviewModal, setReviewModal] = useState({ isOpen: false, foodItem: null })

  const { data: orderData, isLoading, error, isFetching } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderService.getOrder(orderId),
    refetchInterval: 45000, // Poll every 45 seconds for status updates
    refetchOnWindowFocus: false, // Disable to prevent duplicate calls on tab switch
    staleTime: 20000, // Consider data fresh for 20 seconds
    cacheTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: (failureCount, err) => {
      if (err?.response?.status === 429) return false
      return failureCount < 2
    },
  })

  const order = useMemo(() => (orderData?.data || orderData || {}), [orderData])

  const OrdersSkeleton = () => (
    <div className="space-y-6 animate-pulse">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-4 w-56" />
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-40 rounded-xl" />
    </div>
  )

  if (isLoading) {
    return <OrdersSkeleton />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2">Order Not Found</h3>
        <p className="text-gray-600 dark:text-gray-400">
          {error.response?.data?.message || 'Unable to load order details'}
        </p>
      </div>
    )
  }

  const handleReorder = () => {
    if (!order?.items) return

    order.items.forEach((item) => {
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

  const onReviewSubmitted = async () => {
    await queryClient.invalidateQueries(['menu-items'])
    await queryClient.invalidateQueries(['menu-item'])
    await queryClient.invalidateQueries(['order', orderId])
  }

  const timelineSteps = [
    { status: 'pending', title: 'Order Placed', description: 'Your order has been received' },
    { status: 'confirmed', title: 'Order Confirmed', description: 'Restaurant has confirmed your order' },
    { status: 'preparing', title: 'Preparing', description: 'Your food is being prepared' },
    { status: 'out-for-delivery', title: 'Out for Delivery', description: 'Your order is on its way' },
    { status: 'delivered', title: 'Delivered', description: 'Your order has been delivered' },
  ]

  const currentStepIndex = timelineSteps.findIndex(step => step.status === order?.status)

  return (
    <div className="bg-[var(--card)] p-8 rounded-2xl border border-[var(--border)] shadow-lg">
      <ReviewModal
        isOpen={reviewModal.isOpen}
        onClose={() => setReviewModal({ isOpen: false, foodItem: null })}
        foodItem={reviewModal.foodItem}
        orderId={orderId}
        onSubmitted={onReviewSubmitted}
      />
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2 text-[var(--text)]">Order {order?.orderNumber ? `#${order.orderNumber}` : `#${order?._id}`}</h2>
        <p className="text-[var(--muted)]">
          Placed on {formatDate(order?.createdAt)}
        </p>
      </div>

      {/* Order Timeline */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-6 text-[var(--text)]">Order Status</h3>
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-[var(--border)]"></div>
          
          <div className="space-y-8">
            {timelineSteps.map((step, index) => {
              const isCompleted = index < currentStepIndex
              const isCurrent = index === currentStepIndex
              const isPending = index > currentStepIndex

              return (
                <div key={step.status} className="relative flex items-start">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${
                    isCompleted ? 'bg-green-500 border-green-500 text-white' :
                    isCurrent ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-[0_0_15px_var(--accent-glow)]' :
                    'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                  }`}>
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  <div className="ml-6">
                    <h4 className={`font-semibold ${
                      isCurrent ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                    }`}>
                      {step.title}
                    </h4>
                    <p className="text-sm text-[var(--muted)]">
                      {step.description}
                    </p>
                    {isCurrent && order?.estimatedDeliveryTime && (
                      <p className="text-sm text-[var(--accent)] mt-1">
                        Estimated: {formatDate(order.estimatedDeliveryTime)}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 text-[var(--text)]">Order Items</h3>
        <div className="space-y-4">
          {order?.items?.map((item) => (
            <div key={item._id} className="flex items-center space-x-4 p-4 bg-[var(--surface)] rounded-xl border border-[var(--border)]">
              <div className="w-16 h-16 bg-[var(--bg)] rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden relative border border-[var(--border)]">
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
                <div className={`w-full h-full flex items-center justify-center absolute inset-0 bg-[var(--bg)] ${(item.foodItem?.image || item.deal?.image) ? 'hidden' : ''}`}>
                  <Package className="w-6 h-6 text-gray-400 opacity-50" />
                </div>
              </div>
              <div className="flex-grow">
                <h4 className="font-medium text-[var(--text)]">{item.foodItem?.name || item.deal?.title || 'Unknown Item'}</h4>
                <p className="text-sm text-[var(--muted)]">
                  {item.foodItem?.description || ''}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-[var(--text)]">{formatPrice(item.price)}</p>
                <p className="text-sm text-[var(--muted)]">Qty: {item.quantity}</p>
                {order.status === 'delivered' && item.foodItem && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setReviewModal({ isOpen: true, foodItem: item.foodItem })}
                    className="mt-2"
                  >
                    Write Review
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-semibold mb-4 text-[var(--text)]">Delivery Information</h3>
          <div className="space-y-2 text-sm">
            <p><strong>Address:</strong></p>
            <p>{order?.deliveryAddress?.street}</p>
            <p>{order?.deliveryAddress?.city}, {order?.deliveryAddress?.state} {order?.deliveryAddress?.zipCode}</p>
            {order?.notes && (
              <div className="mt-4">
                <p><strong>Notes:</strong></p>
                <p className="text-[var(--muted)]">{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4 text-[var(--text)]">Payment Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatPrice((order?.totalAmount || 0) - (order?.deliveryFee || 0))}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span>{order?.deliveryFee ? formatPrice(order.deliveryFee) : 'FREE'}</span>
            </div>
            <hr className="border-[var(--border)]" />
            <div className="flex justify-between font-semibold text-base">
              <span>Total:</span>
              <span>{formatPrice(order?.totalAmount || 0)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-4">
        <Link to="/dashboard/orders">
          <Button variant="outline">Back to Orders</Button>
        </Link>
        <Button onClick={handleReorder}>
          Reorder Items
        </Button>
      </div>
    </div>
  )
}

export default OrderTracking