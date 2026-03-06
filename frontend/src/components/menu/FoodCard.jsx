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
  
  // If quantity is 0 but item is marked as in cart, it's an inconsistency - treat as not in cart
  const isActuallyInCart = isInCart(item._id) && quantity > 0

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
      addToCart({
        ...item,
        price: item.basePrice || item.price || 0 
      })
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

  const primaryImage = item.images?.[0] || item.image || null
  const imageUrl = primaryImage
    ? getImageUrl(primaryImage, {
        width: 640,
        height: 420,
        crop: 'fill',
        gravity: 'auto',
        quality: 'auto:good',
        flags: ['progressive'],
      })
    : null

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
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                sizes="(min-width: 1280px) 320px, (min-width: 768px) 45vw, 90vw"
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

          {/* Price badge - Single display on image */}
          <div className="absolute bottom-4 left-4 z-10">
            <div className="px-3.5 py-2 rounded-xl text-base font-bold text-gray-900 dark:text-white bg-white/95 dark:bg-[var(--card)]/95 backdrop-blur-xl border border-gray-200/50 dark:border-[color:var(--border)] shadow-xl">
              {(() => {
                 // Calculate display price: First size price OR basePrice (OR price for legacy/API variants)
                 // Priority: 1. First Size Price, 2. item.basePrice, 3. item.price
                 let displayPrice = item.basePrice ?? item.price ?? 0;

                 if (item.options?.sizes?.length > 0) {
                     const firstSize = item.options.sizes[0];
                     if (firstSize && typeof firstSize.price === 'number') {
                         displayPrice = firstSize.price;
                     }
                 }

                 return (
                    <>
                      {item.isDeal && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 line-through mr-2">
                          {formatPrice(displayPrice * 1.2)}
                        </span>
                      )}
                      <span className="text-[var(--accent)]">{formatPrice(displayPrice)}</span>
                    </>
                 );
              })()}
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
        <div className="p-5 pt-6 flex flex-col flex-grow">
          <div className="mb-2 flex-grow">
            <Link
              to={`/menu?category=${item.category?._id}`}
              className="text-xs font-semibold text-[var(--accent2)] hover:text-[var(--accent)] transition-all duration-300 uppercase tracking-wider"
            >
              {item.category?.name}
            </Link>
            <Link to={`/menu/item/${item._id}`}>
              <h3 className="font-bold text-[var(--text)] text-xl leading-tight mt-1.5 mb-2 group-hover:text-[var(--accent2)] transition-all duration-300 line-clamp-1">
                {item.name}
              </h3>
            </Link>
            <p className="text-[var(--muted)] text-sm leading-relaxed line-clamp-2">
              {item.description}
            </p>
          </div>

          <div className="flex items-center justify-end mt-auto pt-3">
            {showAddToCart &&
              (isActuallyInCart ? (
                <div className="flex items-center rounded-full p-1 bg-gradient-to-r from-[var(--surface)]/90 to-[var(--surface)]/70 border-2 border-[var(--accent)]/30 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-sm animate-in fade-in zoom-in duration-300">
                  <button
                    onClick={handleDecrement}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-br from-[var(--card)] to-[var(--surface)] text-[var(--muted)] hover:text-white hover:bg-gradient-to-br hover:from-red-500 hover:to-red-600 hover:scale-110 active:scale-95 transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    <Minus size={16} className="transition-transform group-hover:scale-110" />
                  </button>
                  <span className="w-10 text-center font-bold text-base text-gray-900 dark:text-white transition-all duration-200 scale-100 hover:scale-110">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white shadow-[0_8px_25px_-8px_var(--accent-glow)] hover:shadow-[0_12px_35px_-8px_var(--accent-glow)] hover:scale-110 active:scale-95 transition-all duration-200 hover:rotate-90"
                  >
                    <Plus size={16} className="transition-transform" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={!item.isAvailable}
                  className={`px-6 py-2.5 rounded-full inline-flex items-center gap-2 font-semibold text-sm transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
                    item.isAvailable
                      ? 'bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white shadow-[0_18px_55px_-45px_var(--accent-glow)] hover:shadow-[0_28px_80px_-55px_var(--accent-glow)] hover:scale-105 active:scale-95 hover:-translate-y-0.5'
                      : 'bg-[var(--surface)] text-[var(--muted)] border border-[color:var(--border)] cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag size={16} className="transition-transform group-hover:scale-110" />
                  <span>{item.isAvailable ? 'Add to Cart' : 'Unavailable'}</span>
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