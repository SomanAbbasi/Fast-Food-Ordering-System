import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Package } from 'lucide-react'
import { useCart } from '@hooks/useCart'
import { formatPrice, getImageUrl } from '@utils/helpers'
import Button from '@components/ui/Button'

const CartDrawer = ({ isOpen, onClose }) => {
  const { cart, updateQuantity, removeFromCart } = useCart()
  const navigate = useNavigate()
  const drawerRef = useRef(null)

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  const handleCheckout = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`fixed inset-y-0 right-0 w-full max-w-md bg-white dark:bg-[var(--bg)] shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-[color:var(--border)] flex items-center justify-between bg-white/80 dark:bg-[#1a1a1a]/95 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-50 dark:bg-[var(--surface)] flex items-center justify-center text-primary-600">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">Your Cart</h2>
              <p className="text-xs text-[var(--muted)]">{cart.itemCount} items</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-[var(--surface)] rounded-full transition-colors"
          >
            <X size={20} className="text-[var(--muted)]" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-gray-100 dark:bg-[var(--surface)] rounded-full flex items-center justify-center mb-4">
                <ShoppingBag size={32} className="text-[var(--muted)]" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text)] mb-2">Your cart is empty</h3>
              <p className="text-[var(--muted)] mb-6">Looks like you haven't added anything yet.</p>
              <Button onClick={onClose} variant="outline">
                Start Shopping
              </Button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item._id} className="flex gap-4 bg-gray-50 dark:bg-[var(--surface)] p-3 rounded-xl group border border-transparent dark:border-[color:var(--border)]">
                {/* Image */}
                <div className="w-20 h-20 bg-white dark:bg-[var(--card)] rounded-lg overflow-hidden flex-shrink-0 relative">
                  {item.image ? (
                    <img 
                      src={getImageUrl(item.image)} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = 'https://via.placeholder.com/100?text=Food'
                      }}
                    />
                  ) : item.images?.[0] ? (
                    <img 
                      src={getImageUrl(item.images[0])} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.style.display = 'none'
                        const fallback = document.createElement('div')
                        fallback.className = 'w-full h-full flex items-center justify-center'
                        fallback.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>'
                        e.target.parentElement.appendChild(fallback)
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-[var(--text)] line-clamp-1 text-sm">
                        {item.name}
                      </h3>
                      <button 
                        onClick={() => removeFromCart(item._id)}
                        className="text-[var(--muted)] hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="text-primary-600 font-bold text-sm">
                      {formatPrice(item.finalPrice || item.price || item.basePrice)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 bg-white dark:bg-[var(--card)] rounded-lg p-1 border border-gray-200 dark:border-[color:var(--border)]">
                      <button 
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-[var(--surface)] rounded-md transition-colors disabled:opacity-50"
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={12} className="text-[var(--muted)]" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center text-[var(--text)]">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-[var(--surface)] rounded-md transition-colors"
                      >
                        <Plus size={12} className="text-[var(--muted)]" />
                      </button>
                    </div>
                    <span className="font-bold text-sm text-[var(--text)]">
                      {formatPrice((item.finalPrice || item.price || item.basePrice || 0) * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <div className="p-4 bg-white dark:bg-[var(--bg)] border-t border-gray-100 dark:border-[color:var(--border)] space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-[var(--muted)] text-sm">
                <span>Subtotal</span>
                <span>{formatPrice(cart.total)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)] text-sm">
                <span>Delivery Fee</span>
                <span className="text-green-500 font-medium">Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[var(--text)] pt-2 border-t border-gray-100 dark:border-[color:var(--border)]">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(cart.total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link 
                to="/cart" 
                onClick={onClose}
                className="flex items-center justify-center px-4 py-3 rounded-xl border border-gray-200 dark:border-[color:var(--border)] font-bold text-[var(--muted)] hover:text-[var(--text)] hover:bg-gray-50 dark:hover:bg-[var(--surface)] transition-colors"
              >
                View Cart
              </Link>
              <Button 
                onClick={handleCheckout}
                className="w-full shadow-lg shadow-primary-500/20"
              >
                Checkout <ArrowRight size={16} className="ml-2" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default CartDrawer
