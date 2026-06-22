/**
 * API Service
 *
 * Centralized Axios instance for all API requests
 * Includes request/response interceptors for:
 * - Cookie-based authentication + silent token refresh
 * - Automatic retry logic for rate limiting (429 errors)
 * - Error handling and redirects
 */

import axios from 'axios'
import { API_BASE_URL } from '@/config/api'
import { devLog, devWarn } from '@/utils/logger'
import { writeCachedUser } from '@/utils/sessionStorage'

const MAX_RETRIES = 3
const BASE_RETRY_DELAY = 1000

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 30000,
})

/** Auth routes where 401 is expected and must NOT trigger refresh/redirect */
const AUTH_ROUTES_NO_RETRY = [
  '/auth/me',
  '/auth/refresh',
  '/auth/login',
  '/auth/register',
  '/auth/google',
  '/auth/forgot-password',
]

const shouldSkipAuthRetry = (config) => {
  const url = String(config?.url || '')
  if (config?.__skipAuthRedirect) return true
  return AUTH_ROUTES_NO_RETRY.some((route) => url.includes(route))
}

const isAuthPage = () => {
  const path = window.location.pathname
  return (
    path === '/login' ||
    path === '/register' ||
    path.startsWith('/forgot-password') ||
    path.startsWith('/reset-password') ||
    path.startsWith('/verify-email')
  )
}

let refreshPromise = null

const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/auth/refresh', {}, { __skipAuthRedirect: true })
      .then(() => {
        window.__didAuthRedirect = false
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

/** Let axios set multipart boundary automatically */
api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    if (config.headers) {
      delete config.headers['Content-Type']
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const config = error.config

    if (status === 429 && config && !config.__isRetryRequest) {
      config.__retryCount = config.__retryCount || 0

      if (config.__retryCount < MAX_RETRIES) {
        config.__retryCount += 1
        config.__isRetryRequest = true

        const delay = BASE_RETRY_DELAY * Math.pow(2, config.__retryCount - 1)
        const jitter = Math.random() * 500
        const totalDelay = delay + jitter

        devLog(
          `Rate limited (429). Retrying in ${Math.round(totalDelay)}ms... ` +
            `(Attempt ${config.__retryCount}/${MAX_RETRIES})`
        )

        await new Promise((resolve) => setTimeout(resolve, totalDelay))
        return api(config)
      }

      devWarn('Rate limit exceeded after max retries.')
      return Promise.reject(error)
    }

    // Silent refresh when access cookie expires (e.g. after 15 min)
    if (
      status === 401 &&
      config &&
      !config.__isRetryAfterRefresh &&
      !shouldSkipAuthRetry(config) &&
      !String(config.url || '').includes('/auth/refresh')
    ) {
      config.__isRetryAfterRefresh = true
      try {
        await refreshSession()
        return api(config)
      } catch {
        // Refresh failed — fall through to login redirect below
      }
    }

    if (status === 401 && !shouldSkipAuthRetry(config) && !isAuthPage() && !window.__didAuthRedirect) {
      // Only redirect when refresh already failed (request was retried once)
      if (!config.__isRetryAfterRefresh) {
        return Promise.reject(error)
      }

      window.__didAuthRedirect = true
      writeCachedUser(null)

      try {
        const currentPath = window.location.pathname + window.location.search
        sessionStorage.setItem('postLoginRedirect', currentPath)
      } catch {
        // ignore storage issues
      }

      window.history.pushState({}, '', '/login')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }

    if (status === 403 && !window.__didForbiddenRedirect) {
      window.__didForbiddenRedirect = true
      window.location.href = '/'
    }

    return Promise.reject(error)
  }
)

export default api
