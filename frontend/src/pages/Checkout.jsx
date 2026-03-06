import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '@hooks/useCart'
import { useAuth } from '@hooks/useAuth'
import { CreditCard, MapPin, Phone, CheckCircle2, ShoppingBag, ArrowRight, ArrowLeft, Truck, Wallet, Package } from 'lucide-react'
import { formatPrice, getImageUrl } from '@utils/helpers'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import toast from 'react-hot-toast'
import { orderService } from '@services/orderService'
import { authService } from '@services/authService'
import { menuService } from '@services/menuService'

const Checkout = () => {
  const { cart, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [deliveryFee, setDeliveryFee] = useState(0)

  const steps = [
    { id: 1, label: 'Delivery', icon: MapPin },
    { id: 2, label: 'Payment', icon: Wallet },
    { id: 3, label: 'Review', icon: CheckCircle2 },
  ]

  const [formData, setFormData] = useState({
    deliveryAddress: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || '',
    },
    phone: user?.phone || '',
    paymentMethod: 'cod',
    notes: '',
    saveAddress: false,
  })

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        deliveryAddress: {
          street: prev.deliveryAddress.street || user.address?.street || '',
          city: prev.deliveryAddress.city || user.address?.city || '',
          state: prev.deliveryAddress.state || user.address?.state || '',
          zipCode: prev.deliveryAddress.zipCode || user.address?.zipCode || '',
        },
        phone: prev.phone || user.phone || '',
      }))
    }
  }, [user])

  // Fetch delivery fee from settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await menuService.getPublicSettings()
        const settings = response?.data || response
        setDeliveryFee(settings.deliveryFee || 0)
      } catch (error) {
        console.error('Failed to fetch delivery fee:', error)
        // Keep default 0 if fetch fails
      }
    }
    fetchSettings()
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked,
      }))
    } else if (name.startsWith('address.')) {
      const addressField = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        deliveryAddress: {
          ...prev.deliveryAddress,
          [addressField]: value,
        },
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const goToNextStep = () => {
    if (currentStep === 1) {
      if (!formData.deliveryAddress.street || !formData.deliveryAddress.city || !formData.deliveryAddress.state || !formData.deliveryAddress.zipCode || !formData.phone) {
        toast.error('Please fill in all required delivery details')
        return
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, steps.length))
  }

  const goToPrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (currentStep < steps.length) {
      goToNextStep()
      return
    }

    if (!user) {
      toast.error('Please login to place an order')
      navigate('/login')
      return
    }

    if (!cart.items || cart.items.length === 0) {
      toast.error('Your cart is empty.')
      return
    }

    setIsLoading(true)
    try {
      if (formData.saveAddress && user) {
        try {
          await authService.updateProfile({
            address: formData.deliveryAddress,
            phone: formData.phone
          })
        } catch (err) {
          console.error('Failed to save address:', err)
        }
      }

      const payload = {
        // Backend sets `user`, calculates `price/subtotal/totalAmount` server-side.
        // For validation debugging, we keep payload strictly to what the backend route validates.
        items: cart.items.map(item => {
          // WHY: Deals have their own MongoDB collection (`Deal`) and IDs.
          // If we send a deal _id as `foodItem`, the backend will look it up in `FoodItem`
          // and return 400 "Some items are not available".
          const isDeal = Boolean(item.isDeal)
          const mongoId = String(item.foodId || item._id)
          
          // Validate MongoDB ObjectId format (24 hex characters)
          if (!mongoId || !/^[a-f\d]{24}$/i.test(mongoId)) {
            console.error('[Checkout] Invalid item ID:', { item, mongoId, isDeal })
            throw new Error(`Invalid item ID for ${item.name}. Please remove and re-add this item to your cart.`)
          }
          
          return {
            ...(isDeal ? { deal: mongoId, itemType: 'deal' } : { foodItem: mongoId, itemType: 'food' }),
            quantity: Number(item.quantity),
            // Include selected options for admin to see
            selectedSize: item.options?.selectedSize || item.selectedSize || null,
            selectedRadio: item.options?.selectedRadioOptions || item.selectedRadio || null,
            selectedAddons: item.options?.selectedAddons || item.selectedAddons || [],
            selectedDrinks: item.options?.selectedDrinks || item.selectedDrinks || {},
            selectedOptions: item.selectedOptions || [], // Legacy format
            instructions: item.instructions || '',
            unitPrice: item.unitPrice || item.finalPrice || item.price || item.basePrice || 0,
          }
        }),
        paymentMethod: formData.paymentMethod,
        deliveryAddress: {
          street: String(formData.deliveryAddress.street || ''),
          city: String(formData.deliveryAddress.city || ''),
          state: String(formData.deliveryAddress.state || ''),
          zipCode: String(formData.deliveryAddress.zipCode || ''),
        },
        notes: String(formData.notes || ''),
      }

      console.log('[Checkout] Cart items before mapping:', cart.items)
      console.log('[Checkout] First cart item details:', {
        item: cart.items[0],
        foodId: cart.items[0]?.foodId,
        _id: cart.items[0]?._id,
        basePrice: cart.items[0]?.basePrice,
        unitPrice: cart.items[0]?.unitPrice,
        finalPrice: cart.items[0]?.finalPrice,
        price: cart.items[0]?.price,
        options: cart.items[0]?.options,
        selectedOptions: cart.items[0]?.selectedOptions
      })
      console.log('[Checkout] POST /api/orders payload:', payload)

      const res = await orderService.createOrder(payload)
      console.log('[Checkout] createOrder response:', res)

      const order = res?.data || res?.order || res

      if (!order || !order._id) {
        console.error('[Checkout] Unexpected createOrder response shape:', res)
        throw new Error('Invalid order response from server')
      }

      clearCart()
      toast.success('Order placed successfully!')
      navigate(`/order-confirmation/${order._id}`)
    } catch (error) {
      console.error('[Checkout] Order error:', error)
      console.error('[Checkout] Full error object:', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers
      })

      const validationErrors = error.response?.data?.errors
      if (Array.isArray(validationErrors) && validationErrors.length) {
        const msg = validationErrors
          .map(e => `${e.field}: ${e.message}`)
          .join('\n')
        toast.error(`Validation Failed\n${msg}`)
      } else {
        const errorMsg = error.response?.data?.message || error.message || 'Failed to place order'
        console.error('[Checkout] Displaying error:', errorMsg)
        toast.error(errorMsg)
      }
    } finally {
      setIsLoading(false)
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-warm-50 dark:bg-gray-900 p-4">
        <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-lg">
          <ShoppingBag size={40} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Add some delicious items to checkout</p>
        <Button onClick={() => navigate('/menu')} size="lg">
          Browse Menu
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-50 dark:bg-gray-900 py-12">
      <div className="container max-w-6xl">
        <h1 className="text-3xl md:text-4xl font-bold font-display mb-8 text-center">Checkout</h1>

        {/* Horizontal Stepper */}
        <div className="flex items-center justify-center mb-12 px-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              {/* Step circle + label */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                    index < currentStep - 1
                      ? 'bg-green-500 text-white shadow-md shadow-green-500/30'
                      : index === currentStep - 1
                        ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg shadow-orange-500/30 ring-4 ring-orange-500/20'
                        : 'bg-gray-200 dark:bg-[var(--surface)] text-gray-400 dark:text-[var(--muted)]'
                  }`}
                >
                  {index < currentStep - 1 ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <step.icon size={18} />
                  )}
                </div>
                <span
                  className={`text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-300 ${
                    index < currentStep - 1
                      ? 'text-green-600 dark:text-green-400'
                      : index === currentStep - 1
                        ? 'text-red-600 dark:text-orange-400 font-semibold'
                        : 'text-gray-400 dark:text-[var(--muted)]'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line between steps */}
              {index < steps.length - 1 && (
                <div
                  className={`w-16 sm:w-24 md:w-32 h-0.5 mx-2 sm:mx-3 rounded-full transition-all duration-500 mt-[-1.25rem] ${
                    index < currentStep - 1
                      ? 'bg-green-500'
                      : 'bg-gray-200 dark:bg-[var(--surface)]'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-6 md:p-8 transition-all duration-300">
              {currentStep === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Delivery Address</h2>
                      <p className="text-sm text-gray-500">Where should we send your food?</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <Input
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. 0300 1234567"
                      required
                      icon={Phone}
                    />
                    <Input
                      label="Street Address"
                      name="address.street"
                      value={formData.deliveryAddress.street}
                      onChange={handleChange}
                      placeholder="House #, Street, Area"
                      required
                      icon={MapPin}
                    />
                    <Input
                      label="City"
                      name="address.city"
                      value={formData.deliveryAddress.city}
                      onChange={handleChange}
                      placeholder="e.g. Lahore"
                      required
                    />
                    <Input
                      label="State/Province"
                      name="address.state"
                      value={formData.deliveryAddress.state}
                      onChange={handleChange}
                      placeholder="e.g. Punjab"
                      required
                    />
                    <Input
                      label="Zip Code"
                      name="address.zipCode"
                      value={formData.deliveryAddress.zipCode}
                      onChange={handleChange}
                      placeholder="e.g. 54000"
                      required
                    />
                  </div>

                  {user && (
                    <div className="flex items-center mt-4">
                      <input
                        id="save-address"
                        name="saveAddress"
                        type="checkbox"
                        checked={formData.saveAddress}
                        onChange={(e) => setFormData(prev => ({ ...prev, saveAddress: e.target.checked }))}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                      <label htmlFor="save-address" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                        Save this address for future orders
                      </label>
                    </div>
                  )}
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Delivery Instructions (Optional)
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
                      placeholder="e.g. Ring the doorbell, leave at gate..."
                    ></textarea>
                  </div>

                  <div className="mt-4 flex items-center">
                    <input
                      type="checkbox"
                      name="saveAddress"
                      checked={formData.saveAddress}
                      onChange={handleChange}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <label htmlFor="saveAddress" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Save this address for future orders
                    </label>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                      <Wallet size={20} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Payment Method</h2>
                      <p className="text-sm text-gray-500">Choose how you want to pay</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <label className={`relative flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-md ${
                      formData.paymentMethod === 'cod' 
                        ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-200'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={formData.paymentMethod === 'cod'}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-4">
                        <Truck size={24} />
                      </div>
                      <div>
                        <span className="block font-bold text-gray-900 dark:text-white">Cash on Delivery</span>
                        <span className="text-sm text-gray-500">Pay when you receive</span>
                      </div>
                      {formData.paymentMethod === 'cod' && (
                        <div className="absolute top-4 right-4 text-primary-500">
                          <CheckCircle2 size={20} fill="currentColor" className="text-white" />
                        </div>
                      )}
                    </label>

                    <label className={`relative flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-md ${
                      formData.paymentMethod === 'card' 
                        ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary-200'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={formData.paymentMethod === 'card'}
                        onChange={handleChange}
                        className="sr-only"
                        disabled
                      />
                      <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-4 grayscale opacity-50">
                        <CreditCard size={24} />
                      </div>
                      <div>
                        <span className="block font-bold text-gray-400">Card Payment</span>
                        <span className="text-sm text-gray-400">Coming Soon</span>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Review Order</h2>
                      <p className="text-sm text-gray-500">Please verify your details before placing order</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Deliver to:</span>
                      <span className="font-medium text-right">{formData.deliveryAddress.street}, {formData.deliveryAddress.city}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Phone:</span>
                      <span className="font-medium">{formData.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payment:</span>
                      <span className="font-medium uppercase">{formData.paymentMethod === 'cod' ? 'Cash on Delivery' : formData.paymentMethod}</span>
                    </div>
                    {formData.notes && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Notes:</span>
                        <span className="font-medium text-right max-w-[200px] truncate">{formData.notes}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-between mt-10 pt-6 border-t border-gray-100 dark:border-gray-700">
                {currentStep > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goToPrevStep}
                    className="border-gray-300 hover:bg-gray-50"
                  >
                    <ArrowLeft className="mr-2 w-4 h-4" /> Back
                  </Button>
                ) : (
                  <div></div>
                )}

                <Button
                  type="submit"
                  loading={isLoading}
                  className="px-8 shadow-lg shadow-primary-500/20"
                >
                  {currentStep === steps.length ? (
                    <>Place Order <CheckCircle2 className="ml-2 w-4 h-4" /></>
                  ) : (
                    <>Next Step <ArrowRight className="ml-2 w-4 h-4" /></>
                  )}
                </Button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-6 font-display">Order Summary</h3>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700 mb-6">
                {cart.items.map((item, index) => (
                  <div key={item.cartId || item._id || index} className="flex gap-3 items-center">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {item.image || item.images?.[0] ? (
                        <img 
                          src={getImageUrl(item.image || item.images[0])} 
                          alt={item.name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.style.display = 'none'
                            const fallback = document.createElement('div')
                            fallback.className = 'flex items-center justify-center w-full h-full'
                            fallback.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>'
                            e.target.parentElement.appendChild(fallback)
                          }}
                        />
                      ) : (
                        <Package className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-grow">
                      <h4 className="text-sm font-bold line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-gray-500">
                        {formatPrice(item.unitPrice || item.finalPrice || item.price || item.basePrice)} x {item.quantity}
                      </p>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <p className="text-xs text-gray-400 mt-1">
                          {item.selectedOptions.slice(0, 2).map(opt => opt.optionName).join(', ')}
                          {item.selectedOptions.length > 2 && '...'}
                        </p>
                      )}
                    </div>
                    <div className="font-bold text-sm">
                      {formatPrice((item.unitPrice || item.finalPrice || item.price || item.basePrice) * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white pt-4 border-t border-gray-100 dark:border-gray-700">
                  <span>Total</span>
                  <span className="text-primary-600">{formatPrice(cart.total + deliveryFee)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout