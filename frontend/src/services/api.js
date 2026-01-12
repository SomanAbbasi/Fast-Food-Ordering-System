import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Support both legacy and current token keys
    const token = localStorage.getItem('userToken') || localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Ignore intentional duplicate-request cancellations
    if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }

    const status = error.response?.status

    // 429: don't redirect; let UI show a friendly message. Server may include Retry-After.
    if (status === 429) {
      return Promise.reject(error)
    }

    // Avoid redirect loops: only redirect once per page load.
    if (status === 401) {
      if (!window.__didAuthRedirect) {
        window.__didAuthRedirect = true
        localStorage.removeItem('userToken')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }

    if (status === 403) {
      if (!window.__didForbiddenRedirect) {
        window.__didForbiddenRedirect = true
        window.location.href = '/'
      }
    }

    return Promise.reject(error)
  }
)

export default api