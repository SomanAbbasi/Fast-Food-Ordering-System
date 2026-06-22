import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react'
import { useCart } from '@hooks/useCart'
import { formatPrice, getImageUrl, handleImageError } from '@utils/helpers'
import Button from '@components/ui/Button'
import LoadingSpinner from '@components/ui/LoadingSpinner'

const Cart = () => {
  const { cart, updateCartItemQuantity, removeCartItem, updateQuantity, removeFromCart, clearCart } = useCart()
  const navigate = useNavigate()

  // Safely access items
  const items = cart?.items || []

  // Wrapper to handle legacy vs new cart actions
  const handleUpdateQty = (item, newQty) => {
      if (item.cartId) {
          updateCartItemQuantity(item.cartId, newQty);
      } else {
          updateQuantity(item._id, newQty);
      }
  }

  const handleRemove = (item) => {
      if (item.cartId) {
          removeCartItem(item.cartId);
      } else {
          removeFromCart(item._id);
      }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] p-4 sm:p-6">
        <div className="text-center w-full max-w-md mx-auto">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[var(--card)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-soft border border-[color:var(--border)]">
            <ShoppingCart size={40} className="text-[var(--accent)]" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 font-display text-[var(--text)]">Your cart is empty</h2>
          <p className="text-[var(--muted)] mb-8 text-base sm:text-lg">
            Add some delicious items to get started!
          </p>
          <Link to="/menu">
            <Button size="lg" className="shadow-lg shadow-primary-500/30">Browse Menu</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen page-y bg-[var(--bg)]">
      <div className="container w-full max-w-4xl">
          <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-4 mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-[var(--text)] text-center xs:text-left">
              Shopping Cart
            </h1>
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-[var(--accent)] hover:bg-[var(--surface)] self-center xs:self-auto">
              <Trash2 size={18} className="mr-2" />
              Clear Cart
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-4 min-w-0 order-2 lg:order-1">
              <div className="divide-y divide-[color:var(--border)]">
                {items.map((item) => (
                  <div key={item.cartId || item._id} className="py-4 sm:py-6 flex flex-col xs:flex-row gap-3 sm:gap-4">
                    <div className="h-20 w-20 sm:h-24 sm:w-24 flex-shrink-0 overflow-hidden rounded-xl border border-[color:var(--border)] mx-auto xs:mx-0">
                      <img
                        src={getImageUrl(item.images?.[0] || item.image, { width: 240, quality: 'auto:good' })}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center bg-gray-100 dark:bg-gray-800"
                        onError={handleImageError}
                      />
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div>
                        <div className="flex justify-between text-base font-medium text-gray-900 dark:text-white">
                          <h3>
                            <Link to={`/menu/${item._id}`}>{item.name}</Link>
                          </h3>
                          <p className="ml-4">{formatPrice((item.finalPrice || item.price) * item.quantity)}</p>
                        </div>
                        {/* Options Display */}
                        <div className="mt-1 text-sm text-gray-500 dark:text-gray-400 space-y-1">
                            {/* Size */}
                            {item.selectedSize && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 mr-1">
                                    Size: {item.selectedSize.name}
                                </span>
                            )}
                            
                            {/* Flavor */}
                            {item.selectedFlavor && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 mr-1">
                                    Flavor: {item.selectedFlavor.name}
                                </span>
                            )}

                            {/* Radio Options */}
                            {item.selectedRadio && Object.entries(item.selectedRadio).length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {Object.entries(item.selectedRadio).map(([groupName, choice], idx) => (
                                        <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
                                            {groupName}: {choice.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                            
                            {/* Addons */}
                            {item.selectedAddons && item.selectedAddons.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {item.selectedAddons.map((addon, idx) => (
                                        <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200">
                                            + {addon.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                            
                            {/* Drinks */}
                            {item.selectedDrinks && Object.entries(item.selectedDrinks).length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {Object.entries(item.selectedDrinks).map(([drinkName, qty], idx) => (
                                        <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200">
                                            {drinkName} x{qty}
                                        </span>
                                    ))}
                                </div>
                            )}
                            
                            {/* Legacy format support */}
                            {item.selectedOptions && Array.isArray(item.selectedOptions) && item.selectedOptions.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {item.selectedOptions.map((opt, idx) => (
                                        <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                                            {opt.groupName}: {opt.optionName} 
                                            {opt.quantity > 1 ? ` x${opt.quantity}` : ''}
                                        </span>
                                    ))}
                                </div>
                            )}
                            
                            {item.instructions && (
                                <p className="text-xs italic mt-1">Note: {item.instructions}</p>
                            )}
                        </div>
                      </div>

                      <div className="flex flex-1 items-end justify-between text-sm">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                            <button
                              onClick={() => handleUpdateQty(item, item.quantity - 1)}
                              className="p-1 hover:text-primary-600"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="px-2 font-medium">{item.quantity}</span>
                            <button
                              onClick={() => handleUpdateQty(item, item.quantity + 1)}
                              className="p-1 hover:text-primary-600"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          className="font-medium text-red-600 hover:text-red-500 flex items-center gap-1"
                        >
                          <Trash2 size={16} />
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-1 min-w-0 order-1 lg:order-2">
              <div className="card p-4 sm:p-6 lg:sticky lg:top-24">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 text-[var(--text)]">Order Summary</h2>

                <div className="space-y-3 mb-6 text-[var(--muted)]">
                  <div className="flex justify-between text-sm sm:text-base">
                    <span>Subtotal ({cart?.itemCount || 0} items)</span>
                    <span>{formatPrice(cart?.total || 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base">
                    <span>Delivery Fee</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm">At checkout</span>
                  </div>
                  <hr className="border-[color:var(--border)]" />
                  <div className="flex justify-between font-semibold text-base sm:text-lg text-[var(--text)]">
                    <span>Total</span>
                    <span className="text-[var(--accent)]">{formatPrice(cart?.total || 0)}</span>
                  </div>
                </div>

                <Link to="/checkout">
                  <Button size="lg" className="w-full">
                    Proceed to Checkout
                  </Button>
                </Link>

                <p className="text-xs sm:text-sm text-[var(--muted)] mt-4 text-center">
                  Secure checkout with SSL encryption
                </p>
              </div>
            </div>
          </div>
      </div>
    </div>
  )
}

export default Cart