import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react'
import { useCart } from '@hooks/useCart'
import { formatPrice, getImageUrl } from '@utils/helpers'
import Button from '@components/ui/Button'
import LoadingSpinner from '@components/ui/LoadingSpinner'

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, clearCart } = useCart()

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50 dark:bg-gray-900">
        <div className="text-center p-8">
          <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-soft">
            <ShoppingCart size={48} className="text-primary-500" />
          </div>
          <h2 className="text-3xl font-bold mb-4 font-display text-gray-900 dark:text-white">Your cart is empty</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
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
    <div className="min-h-screen py-12 bg-warm-50 dark:bg-gray-900">
      <div className="container">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl md:text-4xl font-bold font-display text-gray-900 dark:text-white">Shopping Cart</h1>
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-500 hover:bg-red-50 hover:text-red-600">
              <Trash2 size={18} className="mr-2" />
              Clear Cart
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div key={item._id} className="card p-4 flex items-center space-x-4 hover:shadow-md transition-shadow border-0 bg-white dark:bg-gray-800">
                  {/* Item Image */}
                  <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-xl flex-shrink-0 overflow-hidden relative shadow-sm">
                    {item.images && item.images.length > 0 ? (
                      <img
                        src={getImageUrl(item.images[0])}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div className={`w-full h-full flex items-center justify-center absolute inset-0 bg-gray-200 dark:bg-gray-700 ${item.images && item.images.length > 0 ? 'hidden' : ''}`}>
                        <span className="text-2xl opacity-50">
                          {item.category?.name === 'Burgers' ? '🍔' : 
                           item.category?.name === 'Pizza' ? '🍕' : 
                           item.category?.name === 'Drinks' ? '🥤' : 
                           item.category?.name === 'Sides' ? '🍟' : '🍽️'}
                        </span>
                      </div>
                  </div>

                  {/* Item Details */}
                  <div className="flex-grow">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-medium text-gray-900 dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right min-w-[80px]">
                    <div className="font-semibold text-lg text-primary-600">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item._id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24 bg-white dark:bg-gray-800">
                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Order Summary</h2>
                
                <div className="space-y-3 mb-6 text-gray-600 dark:text-gray-300">
                  <div className="flex justify-between">
                    <span>Subtotal ({cart.itemCount} items)</span>
                    <span>{formatPrice(cart.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="text-green-500">Calculated at checkout</span>
                  </div>
                  <hr className="border-gray-200 dark:border-gray-700" />
                  <div className="flex justify-between font-semibold text-lg text-gray-900 dark:text-white">
                    <span>Total</span>
                    <span className="text-primary-600">{formatPrice(cart.total)}</span>
                  </div>
                </div>

                <Link to="/checkout">
                  <Button size="lg" className="w-full shadow-lg shadow-primary-500/20">
                    Proceed to Checkout
                  </Button>
                </Link>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
                  Secure checkout with SSL encryption
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart