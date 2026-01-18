import axios from 'axios'

// Dynamic API URL based on environment
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === 'development'
    ? 'http://localhost:5000'
    : 'https://fast-food-ordering-system-1.onrender.com')

// Maximum number of retries for 429 errors
const MAX_RETRIES = 3
const BASE_RETRY_DELAY = 1000 // 1 second

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // Increased to 30 seconds for heavy load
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

// Response interceptor with retry logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Ignore intentional duplicate-request cancellations
    if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const config = error.config

    // Handle 429 rate limit errors with exponential backoff
    if (status === 429 && config && !config.__isRetryRequest) {
      config.__retryCount = config.__retryCount || 0
      if (config.__retryCount < MAX_RETRIES) {
        config.__retryCount += 1
        config.__isRetryRequest = true

        const delay = BASE_RETRY_DELAY * Math.pow(2, config.__retryCount - 1)
        const jitter = Math.random() * 500
        await new Promise((resolve) => setTimeout(resolve, delay + jitter))

        console.log(`Rate limited (429). Retrying in ${Math.round(delay + jitter)}ms... (Attempt ${config.__retryCount}/${MAX_RETRIES})`)
        return api(config)
      }
      console.warn('Rate limit exceeded after max retries. Please try again later.')
      return Promise.reject(error)
    }

    // Handle 401 Unauthorized
    if (status === 401 && !window.__didAuthRedirect) {
      window.__didAuthRedirect = true
      localStorage.removeItem('userToken')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    // Handle 403 Forbidden
    if (status === 403 && !window.__didForbiddenRedirect) {
      window.__didForbiddenRedirect = true
      window.location.href = '/'
    }

    return Promise.reject(error)
  }
)

export default api


/*import axios from 'axios'

//const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const API_URL = import.meta.env.VITE_API_URL || 'https://fast-food-ordering-system-1.onrender.com'

// Maximum number of retries for 429 errors
const MAX_RETRIES = 3
const BASE_RETRY_DELAY = 1000 // 1 second

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // Increased to 30 seconds for heavy load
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

// Response interceptor with retry logic
api.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    // Ignore intentional duplicate-request cancellations
    if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const config = error.config

    // Handle 429 rate limit errors with exponential backoff
    if (status === 429 && config && !config.__isRetryRequest) {
      config.__retryCount = config.__retryCount || 0
      
      // Retry up to MAX_RETRIES times
      if (config.__retryCount < MAX_RETRIES) {
        config.__retryCount += 1
        config.__isRetryRequest = true
        
        // Exponential backoff: 1s, 2s, 4s
        const delay = BASE_RETRY_DELAY * Math.pow(2, config.__retryCount - 1)
        
        // Add jitter to prevent thundering herd
        const jitter = Math.random() * 500
        const totalDelay = delay + jitter
        
        console.log(`Rate limited (429). Retrying in ${Math.round(totalDelay)}ms... (Attempt ${config.__retryCount}/${MAX_RETRIES})`)
        
        await new Promise(resolve => setTimeout(resolve, totalDelay))
        return api(config)
      }
      
      // Max retries exceeded - show user friendly message
      console.warn('Rate limit exceeded after max retries. Please try again later.')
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
*/