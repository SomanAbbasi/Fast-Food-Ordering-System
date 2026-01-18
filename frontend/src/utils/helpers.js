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


// Get image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return 'https://via.placeholder.com/500x400?text=No+Image';
  if (imagePath.startsWith('http')) return imagePath;

  // Use the API_URL from environment or default to localhost
  const API_URL =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.MODE === 'development'
      ? 'http://localhost:5000'
      : 'https://fast-food-ordering-system-1.onrender.com');

  // If imagePath already starts with /api/uploads, don't prepend it again
  if (imagePath.startsWith('/api/uploads/')) {
    return `${API_URL}${imagePath}`;
  }

  // If imagePath starts with /uploads/, adjust it
  if (imagePath.startsWith('/uploads/')) {
    return `${API_URL}/api${imagePath}`;
  }

  // Otherwise assume it's just the filename
  return `${API_URL}/api/uploads/${imagePath}`;
};


/*
// Get image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return 'https://via.placeholder.com/500x400?text=No+Image'
  if (imagePath.startsWith('http')) return imagePath
  
  // Use the API_URL from environment or default
 // const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const API_URL = import.meta.env.VITE_API_URL || 'https://fast-food-ordering-system-1.onrender.com'


  // If imagePath already starts with /api/uploads, don't prepend it again
  if (imagePath.startsWith('/api/uploads/')) {
    return `${API_URL}${imagePath}`
  }
  
  // If imagePath starts with /uploads/, adjust it
  if (imagePath.startsWith('/uploads/')) {
    return `${API_URL}/api${imagePath}`
  }

  // Otherwise assume it's just the filename
  return `${API_URL}/api/uploads/${imagePath}`
} */