// Centralized currency formatter (PKR)
// Output format: "Rs 1,980"
export const formatPrice = (value) => {
  const amount = Number(value || 0)
  const formatted = new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
  }).format(amount)
  return `Rs ${formatted}`
}

// Format date
export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

// Format date only
export const formatDateOnly = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(date))
}

// Format time only
export const formatTimeOnly = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

// Generate random ID
export const generateId = () => {
  return Math.random().toString(36).substr(2, 9)
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Calculate total price for a food item with customizations
 * @param {Object} params
 * @param {number} params.basePrice - Base price of the item
 * @param {Object} [params.selectedSize] - Selected size object { price: number }
 * @param {Object} [params.selectedRadioOptions] - Selected radio options { groupName: { price: number } }
 * @param {Array} [params.selectedAddons] - Selected addons array [{ price: number }]
 * @param {Object} [params.selectedDrinks] - Selected drinks map { "Coke": 2 }
 * @param {Array} [params.drinkOptions] - Available drink options to look up prices
 * @param {number} [params.quantity] - Total item quantity
 * @returns {number} Total calculated price
 */
export const calculateItemTotal = ({
  basePrice = 0,
  selectedSize = null,
  selectedRadioOptions = {},
  selectedAddons = [],
  selectedDrinks = {},
  drinkOptions = [],
  quantity = 1
}) => {
  let total = Number(basePrice) || 0

  // Add Size Price
  if (selectedSize && typeof selectedSize.price === 'number') {
    total += selectedSize.price
  }

  // Add Radio Options Prices
  if (selectedRadioOptions) {
    Object.values(selectedRadioOptions).forEach(option => {
      if (option && typeof option.price === 'number') {
        total += option.price
      }
    })
  }

  // Add Addons Prices
  if (Array.isArray(selectedAddons)) {
    selectedAddons.forEach(addon => {
      if (addon && typeof addon.price === 'number') {
        total += addon.price
      }
    })
  }

  // Add Drinks Prices
  if (selectedDrinks && Array.isArray(drinkOptions)) {
    Object.entries(selectedDrinks).forEach(([name, qty]) => {
      const drink = drinkOptions.find(d => d.name === name)
      if (drink && typeof drink.price === 'number') {
        total += (drink.price * Number(qty))
      }
    })
  }

  return total * (Number(quantity) || 1)
}

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate phone
export const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[\d\s-()]+$/
  return phoneRegex.test(phone)
}

// Get order status color
export const getOrderStatusColor = (status) => {
  const colors = {
    'pending': 'warning',
    'confirmed': 'info',
    'preparing': 'accent',
    'out-for-delivery': 'primary',
    'delivered': 'success',
    'cancelled': 'error'
  }
  return colors[status] || 'secondary'
}

// Get order status label
export const getOrderStatusLabel = (status) => {
  const labels = {
    'pending': 'Pending',
    'confirmed': 'Confirmed',
    'preparing': 'Preparing',
    'out-for-delivery': 'Out for Delivery',
    'delivered': 'Delivered',
    'cancelled': 'Cancelled'
  }
  return labels[status] || status
}

// Calculate delivery time
export const calculateDeliveryTime = (createdAt, status) => {
  const created = new Date(createdAt)
  const now = new Date()
  
  switch (status) {
    case 'pending':
      return '30-45 minutes'
    case 'confirmed':
      return '25-35 minutes'
    case 'preparing':
      return '15-20 minutes'
    case 'out-for-delivery':
      return '10-15 minutes'
    case 'delivered':
      return 'Delivered'
    default:
      return 'Calculating...'
  }
}

// Scroll to top
export const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Failed to copy text: ', err)
    return false
  }
}

// Local storage helpers
export const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

export const loadFromStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error('Error loading from localStorage:', error)
    return defaultValue
  }
}

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error('Error removing from localStorage:', error)
    return false
  }
}

/**
 * Get image URL
 * Converts relative image paths to absolute URLs using the centralized API config
 * 
 * @param {string} imagePath - The image path (relative or absolute)
 * @returns {string} The complete image URL
 * 
 * @example
 * getImageUrl('burger.jpg') // => 'http://localhost:5000/api/uploads/burger.jpg'
 * getImageUrl('/api/uploads/burger.jpg') // => 'http://localhost:5000/api/uploads/burger.jpg'
 * getImageUrl('https://cdn.example.com/image.jpg') // => 'https://cdn.example.com/image.jpg'
 */
export const getImageUrl = (imagePath) => {
  // Return inline SVG placeholder if no image path provided
  if (!imagePath) {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="500" height="400"%3E%3Crect fill="%23ddd" width="500" height="400"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="30" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
  }
  
  // Return as-is if already a complete URL
  if (imagePath.startsWith('http')) {
    return imagePath
  }

  // Get API URL based on environment
  const API_URL = import.meta.env.MODE === 'production'
    ? import.meta.env.VITE_API_URL_PRODUCTION || 'https://fast-food-ordering-system-1.onrender.com'
    : import.meta.env.VITE_API_URL_LOCAL || 'http://localhost:5000'

  // Handle different image path formats
  // Case 1: Already has /api/uploads/ prefix
  if (imagePath.startsWith('/api/uploads/')) {
    return `${API_URL}${imagePath}`
  }
  
  // Case 2: Has /uploads/ prefix (from deals)
  if (imagePath.startsWith('/uploads/')) {
    return `${API_URL}/api${imagePath}`
  }

  // Case 3: Just a filename (from food items)
  // Default: assume it's just a filename that needs /api/uploads/ prefix
  return `${API_URL}/api/uploads/${imagePath}`
}