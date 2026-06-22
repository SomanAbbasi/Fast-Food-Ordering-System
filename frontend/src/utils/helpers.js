// Centralized currency formatter (PKR)
// Output format: "Rs 1,980"
import { API_BASE_URL } from '../config/api'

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

export const FALLBACK_IMAGE_SVG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="500" height="400"%3E%3Crect fill="%23e5e7eb" width="500" height="400"/%3E%3Ctext fill="%236b7280" font-family="sans-serif" font-size="30" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'

/** Use on <img onError> to swap to placeholder instead of hiding the image. */
export const handleImageError = (event) => {
  const target = event?.currentTarget || event?.target
  if (!target) return
  target.onerror = null
  target.src = FALLBACK_IMAGE_SVG
  target.style.display = ''
  target.style.opacity = '1'
}

/** Initials for avatar fallback, e.g. "Mss Abbasi" → "MA" */
export const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
const CLOUDINARY_HOST_PATTERN = /cloudinary\.com|res\.cloudinary/i
const DEFAULT_CLOUDINARY_TRANSFORMS = {
  quality: 'auto',
  format: 'auto',
  dpr: 'auto'
}

const isPositiveNumber = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0

const buildCloudinaryTransformString = (options) => {
  const transforms = []
  const {
    width,
    height,
    crop,
    gravity,
    quality,
    format,
    dpr,
    effect,
    flags,
    background
  } = options

  if (isPositiveNumber(width)) transforms.push(`w_${Math.round(width)}`)
  if (isPositiveNumber(height)) transforms.push(`h_${Math.round(height)}`)
  if (crop) transforms.push(`c_${crop}`)
  if (gravity) transforms.push(`g_${gravity}`)
  if (quality) transforms.push(`q_${quality}`)
  if (format) transforms.push(`f_${format}`)
  if (dpr) transforms.push(`dpr_${dpr}`)
  if (effect) transforms.push(`e_${effect}`)
  if (background) transforms.push(`b_${background}`)

  if (flags) {
    const normalizedFlags = Array.isArray(flags) ? flags : `${flags}`.split('.').filter(Boolean)
    if (normalizedFlags.length) {
      transforms.push(`fl_${normalizedFlags.join('.')}`)
    }
  }

  return transforms.join(',')
}

const applyCloudinaryTransforms = (urlString, options) => {
  if (!CLOUDINARY_HOST_PATTERN.test(urlString)) {
    return urlString
  }

  const transformString = buildCloudinaryTransformString(options)
  if (!transformString) {
    return urlString
  }

  try {
    const url = new URL(urlString)
    const rawSegments = url.pathname.split('/')
    const segments = rawSegments.filter(Boolean)
    const uploadIndex = segments.indexOf('upload')

    if (uploadIndex === -1) {
      return urlString
    }

    const nextSegment = segments[uploadIndex + 1]
    const isExistingTransform = nextSegment && nextSegment.includes(',') && !nextSegment.startsWith('v')

    if (isExistingTransform) {
      const currentTransforms = new Set(nextSegment.split(',').filter(Boolean))
      transformString.split(',').forEach(part => {
        if (part && !currentTransforms.has(part)) {
          currentTransforms.add(part)
        }
      })
      segments[uploadIndex + 1] = Array.from(currentTransforms).join(',')
    } else {
      segments.splice(uploadIndex + 1, 0, transformString)
    }

    url.pathname = '/' + segments.join('/')
    return url.toString()
  } catch (error) {
    console.error('Failed to apply Cloudinary transforms:', error)
    return urlString
  }
}

/**
 * Get image URL with optional Cloudinary optimizations.
 * Converts relative image paths to absolute URLs using the centralized API config
 * and injects lazy, responsive Cloudinary transformations when appropriate.
 *
 * For self-hosted images (non-Cloudinary), appends query params for backend
 * sharp-based optimization (w, h, q, format).
 *
 * @param {string} imagePath - The image path (relative or absolute)
 * @param {Object} [options]
 * @param {boolean} [options.disableCloudinaryTransform=false]
 * @param {number} [options.width]
 * @param {number} [options.height]
 * @param {string} [options.crop]
 * @param {string} [options.gravity]
 * @param {string|number} [options.quality]
 * @param {string} [options.format]
 * @param {string|number} [options.dpr]
 * @param {string|string[]} [options.flags]
 * @returns {string}
 */
export const getImageUrl = (imagePath, options = {}) => {
  const placeholder = FALLBACK_IMAGE_SVG
  if (!imagePath || typeof imagePath !== 'string') {
    return placeholder
  }

  let normalizedPath = imagePath.trim()
  if (!normalizedPath) {
    return placeholder
  }

  if (normalizedPath.startsWith('data:')) {
    return normalizedPath
  }

  if (normalizedPath.startsWith('//')) {
    normalizedPath = `https:${normalizedPath}`
  }

  const { disableCloudinaryTransform, ...transformOptions } = options

  if (normalizedPath.startsWith('http')) {
    if (!disableCloudinaryTransform && CLOUDINARY_HOST_PATTERN.test(normalizedPath)) {
      const mergedOptions = { ...DEFAULT_CLOUDINARY_TRANSFORMS, ...transformOptions }
      return applyCloudinaryTransforms(normalizedPath, mergedOptions)
    }
    return normalizedPath
  }

  const API_URL = API_BASE_URL

  // Build the base URL for self-hosted images (prefer same-origin relative paths)
  let baseUrl
  const apiPrefix = API_URL || ''

  if (normalizedPath.startsWith('/api/uploads/')) {
    baseUrl = `${apiPrefix}${normalizedPath}`
  } else if (normalizedPath.startsWith('/uploads/')) {
    baseUrl = `${apiPrefix}/api${normalizedPath}`
  } else {
    baseUrl = `${apiPrefix}/api/uploads/${normalizedPath}`
  }

  // Only run backend sharp optimization when resizing (avoids slow on-the-fly conversion per request)
  const { width, height, quality, format: outputFormat } = transformOptions
  const params = new URLSearchParams()
  const hasResize = isPositiveNumber(width) || isPositiveNumber(height)

  if (isPositiveNumber(width)) params.set('w', Math.round(width))
  if (isPositiveNumber(height)) params.set('h', Math.round(height))

  if (quality) {
    const qStr = String(quality)
    if (qStr.startsWith('auto:eco')) params.set('q', '60')
    else if (qStr.startsWith('auto:good')) params.set('q', '75')
    else if (qStr.startsWith('auto:best')) params.set('q', '85')
    else if (qStr === 'auto') params.set('q', '75')
    else {
      const qNum = parseInt(qStr, 10)
      if (Number.isFinite(qNum) && qNum > 0) params.set('q', qNum)
    }
  }

  if (hasResize) {
    params.set('format', outputFormat || 'webp')
  }

  const qs = params.toString()
  return qs ? `${baseUrl}?${qs}` : baseUrl
}

/**
 * Avatar URL — external URLs (Google, etc.) are used as-is with size hint.
 * Local filenames go through getImageUrl.
 */
export const getAvatarUrl = (avatar, options = {}) => {
  if (!avatar || avatar === 'default-avatar.png') return null

  let url = String(avatar).trim()
  if (!url) return null

  if (url.startsWith('data:')) return url
  if (url.startsWith('//')) url = `https:${url}`

  if (/^https?:\/\//i.test(url)) {
    if (/googleusercontent\.com/i.test(url)) {
      const base = url.replace(/=s\d+(-c)?(\?.*)?$/, '')
      url = `${base}=s96-c`
    }
    return url
  }

  return getImageUrl(url, options)
}