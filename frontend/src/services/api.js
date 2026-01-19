/**
 * API Service
 * 
 * Centralized Axios instance for all API requests
 * Includes request/response interceptors for:
 * - Authentication token injection
 * - Automatic retry logic for rate limiting (429 errors)
 * - Error handling and redirects
 */

import axios from 'axios'
import { API_BASE_URL } from '@/config/api'

// Maximum number of retries for 429 errors
const MAX_RETRIES = 3
const BASE_RETRY_DELAY = 1000 // 1 second

/**
 * Create axios instance with centralized configuration
 * Base URL is automatically determined by environment (dev/production)
 */
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds for heavy load scenarios
})

/**
 * Request Interceptor
 * Automatically injects authentication token from localStorage
 */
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

/**
 * Response Interceptor
 * Handles errors, rate limiting with exponential backoff, and auth redirects
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Ignore intentional request cancellations
    if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const config = error.config

    // Handle 429 rate limit errors with exponential backoff and jitter
    if (status === 429 && config && !config.__isRetryRequest) {
      config.__retryCount = config.__retryCount || 0
      
      // Retry up to MAX_RETRIES times
      if (config.__retryCount < MAX_RETRIES) {
        config.__retryCount += 1
        config.__isRetryRequest = true
        
        // Exponential backoff: 1s, 2s, 4s
        const delay = BASE_RETRY_DELAY * Math.pow(2, config.__retryCount - 1)
        
        // Add random jitter to prevent thundering herd problem
        const jitter = Math.random() * 500
        const totalDelay = delay + jitter
        
        console.log(
          `⚠️ Rate limited (429). Retrying in ${Math.round(totalDelay)}ms... ` +
          `(Attempt ${config.__retryCount}/${MAX_RETRIES})`
        )
        
        await new Promise(resolve => setTimeout(resolve, totalDelay))
        return api(config)
      }
      
      // Max retries exceeded
      console.warn('❌ Rate limit exceeded after max retries. Please try again later.')
      return Promise.reject(error)
    }

    // Handle 401 Unauthorized
    // WHY: Using window.location.href triggers a *full page reload*.
    // On static hosts (Render), /login is a client route, and a hard reload can 404
    // unless rewrites are configured. We prefer client-side navigation.
    // Avoid redirect loops: only redirect once per page load.
    if (status === 401 && !window.__didAuthRedirect) {
      window.__didAuthRedirect = true

      // Clear any cached auth artifacts (legacy + current keys)
      localStorage.removeItem('userToken')
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      // Preserve current location for post-login redirect
      try {
        const currentPath = window.location.pathname + window.location.search
        sessionStorage.setItem('postLoginRedirect', currentPath)
      } catch {
        // ignore storage issues
      }

      // Client-side navigation without hitting the server /login path.
      // React Router listens for popstate; dispatch it to ensure route updates.
      window.history.pushState({}, '', '/login')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }

    // Handle 403 Forbidden - redirect to home
    if (status === 403 && !window.__didForbiddenRedirect) {
      window.__didForbiddenRedirect = true
      window.location.href = '/'
    }

    return Promise.reject(error)
  }
)

export default api