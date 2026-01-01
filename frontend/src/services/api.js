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

// De-dupe identical in-flight GET requests (prevents request storms on mount)
const inflightGets = new Map()
const getKey = (config) => {
  const method = (config.method || 'get').toLowerCase()
  if (method !== 'get') return null
  const url = config.baseURL ? `${config.baseURL}${config.url}` : config.url
  const params = config.params ? JSON.stringify(config.params) : ''
  return `${method}:${url}?${params}`
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Support both legacy and current token keys
    const token = localStorage.getItem('userToken') || localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Attach an AbortController for GET de-duplication
    const key = getKey(config)
    if (key) {
      // If an identical GET is already in-flight, cancel this one.
      if (inflightGets.has(key)) {
        const controller = new AbortController()
        config.signal = controller.signal
        controller.abort('Duplicate GET request cancelled')
        return config
      }
      const controller = new AbortController()
      config.signal = controller.signal
      inflightGets.set(key, controller)
      config.__inflightKey = key
    }

    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    const key = response?.config?.__inflightKey
    if (key) inflightGets.delete(key)
    return response
  },
  (error) => {
    const key = error?.config?.__inflightKey
    if (key) inflightGets.delete(key)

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