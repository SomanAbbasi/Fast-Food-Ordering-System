/**
 * API Configuration
 * 
 * Centralized API URL management that automatically switches between:
 * - Development: http://localhost:5000
 * - Production: Vercel same-origin proxy (VITE_API_BASE='') or VITE_API_URL_PRODUCTION
 * 
 * Uses Vite's import.meta.env.MODE to determine the environment.
 * 
 * Environment Variables (from .env file):
 * - VITE_API_URL_LOCAL: Local development backend URL
 * - VITE_API_URL_PRODUCTION: Production backend URL
 */

/**
 * Determines the appropriate API base URL based on the current environment
 * @returns {string} The API base URL
 */
const getApiBaseUrl = () => {
  if (typeof import.meta.env.VITE_API_BASE === 'string') {
    return import.meta.env.VITE_API_BASE
  }

  // Check if we're in production mode
  const isProduction = import.meta.env.MODE === 'production'
  
  // Use production URL if in production mode, otherwise use local URL
  const apiUrl = isProduction
    ? import.meta.env.VITE_API_URL_PRODUCTION
    : import.meta.env.VITE_API_URL_LOCAL
  
  // Fallback to default local URL if environment variables are not set
  // WHY: No hardcoded URLs. If this is missing, we want a loud failure
  // so dev/prod are configured identically via environment variables.
  if (apiUrl === undefined || apiUrl === null) {
    throw new Error(
      'Missing API base URL. Set VITE_API_URL_LOCAL (dev) and VITE_API_URL_PRODUCTION (prod).'
    )
  }
  return apiUrl || ''
}

/**
 * The base URL for all API requests
 * Automatically switches based on environment
 */
export const API_BASE_URL = getApiBaseUrl()

/**
 * API endpoints configuration
 * Append these to API_BASE_URL to form complete URLs
 */
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    PROFILE: '/api/auth/profile',
  },
  
  // Menu
  MENU: {
    BASE: '/api/menu',
    BY_ID: (id) => `/api/menu/${id}`,
    CATEGORIES: '/api/menu/categories',
  },
  
  // Orders
  ORDERS: {
    BASE: '/api/orders',
    BY_ID: (id) => `/api/orders/${id}`,
    USER_ORDERS: '/api/orders/user',
  },
  
  // Admin
  ADMIN: {
    DASHBOARD: '/api/admin/dashboard',
    USERS: '/api/admin/users',
    ORDERS: '/api/admin/orders',
    MENU: '/api/admin/menu',
  },
  
  // Deals
  DEALS: {
    BASE: '/api/deals',
    BY_ID: (id) => `/api/deals/${id}`,
  },
  
  // Reviews
  REVIEWS: {
    BASE: '/api/reviews',
    BY_ID: (id) => `/api/reviews/${id}`,
  },
  
  // Uploads
  UPLOADS: {
    BASE: '/api/uploads',
  },
}

/**
 * Log the current API configuration (useful for debugging)
 */
if (import.meta.env.DEV) {
  console.log('🔧 API Configuration:')
  console.log('   Mode:', import.meta.env.MODE)
  console.log('   Base URL:', API_BASE_URL)
}

export default API_BASE_URL
