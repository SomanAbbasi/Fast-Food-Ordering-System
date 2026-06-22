/**
 * API Configuration
 *
 * Production on Vercel: browser calls same-origin `/api/...` (frontend proxy → backend).
 * Do NOT set the backend URL in the client bundle.
 */

const SAME_ORIGIN_VALUES = new Set(['', 'proxy', 'same-origin', 'relative', '/'])

const isSameOriginApi = (value) => {
  if (value === undefined || value === null) return true
  return SAME_ORIGIN_VALUES.has(String(value).trim().toLowerCase())
}

const getApiBaseUrl = () => {
  const explicitBase = import.meta.env.VITE_API_BASE

  if (isSameOriginApi(explicitBase)) {
    if (import.meta.env.MODE !== 'production') {
      const local = import.meta.env.VITE_API_URL_LOCAL
      if (local !== undefined && local !== null && local !== '') {
        return local
      }
      return 'http://localhost:5000'
    }
    return ''
  }

  return String(explicitBase).replace(/\/$/, '')
}

export const API_BASE_URL = getApiBaseUrl()

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    PROFILE: '/api/auth/profile',
  },
  MENU: {
    BASE: '/api/menu',
    BY_ID: (id) => `/api/menu/${id}`,
    CATEGORIES: '/api/menu/categories',
  },
  ORDERS: {
    BASE: '/api/orders',
    BY_ID: (id) => `/api/orders/${id}`,
    USER_ORDERS: '/api/orders/user',
  },
  ADMIN: {
    DASHBOARD: '/api/admin/dashboard',
    USERS: '/api/admin/users',
    ORDERS: '/api/admin/orders',
    MENU: '/api/admin/menu',
  },
  DEALS: {
    BASE: '/api/deals',
    BY_ID: (id) => `/api/deals/${id}`,
  },
  REVIEWS: {
    BASE: '/api/reviews',
    BY_ID: (id) => `/api/reviews/${id}`,
  },
  UPLOADS: {
    BASE: '/api/uploads',
  },
}

if (import.meta.env.DEV) {
  console.log('🔧 API Configuration:')
  console.log('   Mode:', import.meta.env.MODE)
  console.log('   Base URL:', API_BASE_URL || '(same-origin /api)')
}

export default API_BASE_URL
