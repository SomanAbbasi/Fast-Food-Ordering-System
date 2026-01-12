import { Link } from 'react-router-dom'
import { Star, Clock, Plus, Minus, ShoppingBag } from 'lucide-react'
import { useCart } from '@hooks/useCart'
import { formatPrice, getImageUrl } from '@utils/helpers'
import Button from '@components/ui/Button'
import toast from 'react-hot-toast'
import { useState } from 'react'
import FoodReviewsModal from './FoodReviewsModal'
import FoodItemModal from './FoodItemModal'

const FoodCard = ({ item, showAddToCart = true }) => {
  const { addToCart, removeFromCart, updateQuantity, isInCart, cartItems } = useCart()
  const [showReviews, setShowReviews] = useState(false)
  const [showOptionsModal, setShowOptionsModal] = useState(false)

  const cartItem = cartItems?.find(cartItem => cartItem._id === item._id)
  const quantity = cartItem ? cartItem.quantity : 0

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()

    // If item has customization options, open modal; otherwise add directly.
    // Support both backend shapes: `options` (current) and legacy `optionGroups`.
    const hasOptions =
      (item.options &&
        ((Array.isArray(item.options.sizes) && item.options.sizes.length > 0) ||
          (Array.isArray(item.options.radioGroups) && item.options.radioGroups.length > 0) ||
          (Array.isArray(item.options.addons) && item.options.addons.length > 0) ||
          (Array.isArray(item.options.drinks) && item.options.drinks.length > 0))) ||
      (Array.isArray(item.optionGroups) && item.optionGroups.length > 0)

    if (hasOptions) {
      setShowOptionsModal(true)
    } else {
      addToCart(item)
      toast.success('Added to cart')
    }
  }

  // Clicking the card should always open the item details/options modal
  const handleOpenModal = (e) => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    setShowOptionsModal(true)
  }

  const handleIncrement = (e) => {
    e.preventDefault()
    e.stopPropagation()
    updateQuantity(item._id, quantity + 1)
  }

  const handleDecrement = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (quantity > 1) {
      updateQuantity(item._id, quantity - 1)
    } else {
      removeFromCart(item._id)
    }
  }

  // Determine image URL with fallback
  const imageUrl = item.images && item.images.length > 0 
    ? getImageUrl(item.images[0]) 
    : item.image 
      ? getImageUrl(item.image) 
      : null;

  return (
    <>
      <div 
        onClick={handleOpenModal}
        className="group relative rounded-3xl bg-[var(--card)] border border-[color:var(--border)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-[0_38px_90px_-60px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,59,59,0.18)] flex flex-col h-full cursor-pointer"
      >
        {/* Image */}
        <div className="relative h-64 overflow-hidden">
          <div className="absolute inset-0 bg-[var(--surface)]">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'flex'
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[var(--surface)] text-[var(--muted)]">
                No Image
              </div>
            )}
            <div className="hidden w-full h-full items-center justify-center bg-[var(--surface)] text-[var(--muted)]">
              No Image
            </div>
          </div>

          {/* Premium overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)]/85 via-black/10 to-transparent" />

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
            {item.isNewArrival && (
              <span className="bg-white/80 dark:bg-[var(--surface)]/80 backdrop-blur-xl text-gray-900 dark:text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-gray-200 dark:border-[color:var(--border)] shadow-sm uppercase tracking-wide">
                New
              </span>
            )}
            {item.isVegetarian && (
              <span className="bg-emerald-100/80 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-500/25 uppercase tracking-wide">
                Veg
              </span>
            )}
            {item.isSpicy && (
              <span className="bg-red-100/80 dark:bg-[color:rgba(255,59,59,0.15)] text-red-700 dark:text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-red-200 dark:border-[color:rgba(255,59,59,0.25)] uppercase tracking-wide">
                Spicy
              </span>
            )}
          </div>

          {/* Floating Price badge */}
          <div className="absolute -bottom-4 left-4 z-10">
            <div className="px-3 py-1.5 rounded-full text-sm font-semibold text-gray-900 dark:text-white bg-white/90 dark:bg-[var(--surface)]/85 backdrop-blur-xl border border-gray-200 dark:border-[color:var(--border)] shadow-lg">
              {formatPrice(item.price)}
            </div>
          </div>

          {/* Rating Badge */}
          <button
            type="button"
            className="absolute top-4 right-4 bg-[var(--card)]/70 backdrop-blur-xl px-2.5 py-1.5 rounded-full border border-[color:var(--border)] shadow-[0_18px_55px_-45px_rgba(0,0,0,0.9)] flex items-center gap-1.5 hover:bg-[var(--surface)]/70 transition-all duration-300"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setShowReviews(true)
            }}
          >
            <Star className="w-3.5 h-3.5 text-[var(--accent2)] fill-current" />
            <span className="text-xs font-bold text-white">
              {item.rating > 0 ? item.rating.toFixed(1) : 'New'}
            </span>
            {item.reviewCount > 0 && (
              <span className="text-xs text-[var(--muted)]">({item.reviewCount})</span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="p-5 pt-7 flex flex-col flex-grow">
          <div className="mb-3 flex-grow">
            <div className="flex justify-between items-start mb-1">
              <Link
                to={`/menu?category=${item.category?._id}`}
                className="text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-all duration-300"
              >
                {item.category?.name}
              </Link>
            </div>
            <Link to={`/menu/item/${item._id}`}>
              <h3 className="font-semibold text-[var(--text)] text-lg leading-tight mb-1 group-hover:text-[var(--accent2)] transition-all duration-300 line-clamp-1">
                {item.name}
              </h3>
            </Link>
            <p className="text-[var(--muted)] text-sm line-clamp-2 h-10">
              {item.description}
            </p>
          </div>

          <div className="flex items-center justify-between mt-auto pt-4 border-t border-[color:var(--border)]">
            <div className="flex flex-col">
              {item.isDeal ? (
                <>
                  <span className="text-xs text-[var(--muted)] line-through">
                    {formatPrice(item.price * 1.2)}
                  </span>
                  <span className="text-lg font-bold text-[var(--text)]">
                    {formatPrice(item.price)}
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold text-[var(--text)]">
                  {formatPrice(item.price)}
                </span>
              )}
            </div>

            {showAddToCart &&
              (isInCart(item._id) ? (
                <div className="flex items-center rounded-full p-1 bg-[var(--surface)]/70 border border-[color:var(--border)]">
                  <button
                    onClick={handleDecrement}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--card)] text-[var(--muted)] hover:text-white hover:bg-[var(--surface)]/80 transition-all duration-300"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center font-bold text-sm text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white shadow-[0_18px_55px_-45px_var(--accent-glow)] hover:scale-105 transition-all duration-300"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={!item.isAvailable}
                  className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-all duration-300 ${
                    item.isAvailable
                      ? 'bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white shadow-[0_18px_55px_-45px_var(--accent-glow)] hover:shadow-[0_28px_80px_-55px_var(--accent-glow)] hover:scale-110'
                      : 'bg-[var(--surface)] text-[var(--muted)] border border-[color:var(--border)] cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag size={18} />
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Reviews Modal */}
      <FoodReviewsModal
        isOpen={showReviews}
        onClose={() => setShowReviews(false)}
        foodItem={item}
      />

      {/* Options/Details Modal */}
      <FoodItemModal 
        isOpen={showOptionsModal} 
        onClose={() => setShowOptionsModal(false)} 
        foodItem={item} 
      />
    </>
  )
}

export default FoodCard