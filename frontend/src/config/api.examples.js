/**
 * Example: How to Use the Centralized API Configuration
 * 
 * This file demonstrates best practices for making API calls
 * in the Fast Food Ordering System frontend.
 */

// ============================================
// Example 1: Basic API Service
// ============================================

import api from '@/services/api'

export const exampleService = {
  // GET request
  async getItems() {
    const response = await api.get('/items')
    return response.data
  },

  // POST request with data
  async createItem(itemData) {
    const response = await api.post('/items', itemData)
    return response.data
  },

  // PUT request to update
  async updateItem(id, itemData) {
    const response = await api.put(`/items/${id}`, itemData)
    return response.data
  },

  // DELETE request
  async deleteItem(id) {
    const response = await api.delete(`/items/${id}`)
    return response.data
  },
}

// ============================================
// Example 2: Using API Endpoints Constants
// ============================================

import { API_ENDPOINTS } from '@/config/api'

export const menuService = {
  // Using predefined endpoints
  async getAllMenu() {
    const response = await api.get(API_ENDPOINTS.MENU.BASE)
    return response.data
  },

  // Using dynamic endpoint function
  async getMenuItem(id) {
    const response = await api.get(API_ENDPOINTS.MENU.BY_ID(id))
    return response.data
  },
}

// ============================================
// Example 3: Using in React Components
// ============================================

import { useState, useEffect } from 'react'
import api from '@/services/api'
import { getImageUrl } from '@/utils/helpers'

export const MenuComponent = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await api.get('/menu')
        setItems(response.data)
      } catch (error) {
        console.error('Failed to fetch menu:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMenu()
  }, [])

  if (loading) return <div>Loading...</div>

  return (
    <div>
      {items.map((item) => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <img 
            src={getImageUrl(item.image)} 
            alt={item.name} 
          />
          <p>${item.price}</p>
        </div>
      ))}
    </div>
  )
}

// ============================================
// Example 4: Error Handling
// ============================================

export const robustApiCall = async () => {
  try {
    const response = await api.get('/some-endpoint')
    return {
      success: true,
      data: response.data,
    }
  } catch (error) {
    // The api instance already handles 401/403 redirects
    // Handle other errors here
    if (error.response) {
      // Server responded with error status
      console.error('Server Error:', error.response.status)
      return {
        success: false,
        error: error.response.data.message || 'Server error',
      }
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.request)
      return {
        success: false,
        error: 'Network error. Please check your connection.',
      }
    } else {
      // Something else went wrong
      console.error('Error:', error.message)
      return {
        success: false,
        error: 'An unexpected error occurred.',
      }
    }
  }
}

// ============================================
// Example 5: File Upload
// ============================================

export const uploadImage = async (file) => {
  const formData = new FormData()
  formData.append('image', file)

  const response = await api.post('/uploads', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return response.data
}

// ============================================
// Example 6: Custom Headers
// ============================================

export const customHeaderRequest = async () => {
  const response = await api.get('/endpoint', {
    headers: {
      'X-Custom-Header': 'custom-value',
    },
  })

  return response.data
}

// ============================================
// Example 7: Query Parameters
// ============================================

export const searchItems = async (query, filters) => {
  const response = await api.get('/items', {
    params: {
      q: query,
      category: filters.category,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    },
  })

  return response.data
}

// ============================================
// Example 8: Abort Requests (Cancellation)
// ============================================

export const cancelableRequest = () => {
  const controller = new AbortController()

  const makeRequest = async () => {
    try {
      const response = await api.get('/slow-endpoint', {
        signal: controller.signal,
      })
      return response.data
    } catch (error) {
      if (error.code === 'ERR_CANCELED') {
        console.log('Request canceled')
      }
      throw error
    }
  }

  return {
    promise: makeRequest(),
    cancel: () => controller.abort(),
  }
}

// Usage in component:
// const { promise, cancel } = cancelableRequest()
// useEffect(() => {
//   return () => cancel() // Cleanup on unmount
// }, [])

// ============================================
// Example 9: Accessing Base URL (if needed)
// ============================================

import { API_BASE_URL } from '@/config/api'

export const getFullUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`
}

// Example usage:
console.log(getFullUrl('/api/menu'))
// Development: http://localhost:5000/api/menu
// Production (direct API, if not using same-origin proxy): https://quick-bites-pink.vercel.app/api/menu

// ============================================
// Example 10: Image URL Helper
// ============================================

import { getImageUrl } from '@/utils/helpers'

// All these work automatically:
const url1 = getImageUrl('burger.jpg')
// => http://localhost:5000/api/uploads/burger.jpg

const url2 = getImageUrl('/uploads/burger.jpg')
// => http://localhost:5000/api/uploads/burger.jpg

const url3 = getImageUrl('/api/uploads/burger.jpg')
// => http://localhost:5000/api/uploads/burger.jpg

const url4 = getImageUrl('https://cdn.example.com/image.jpg')
// => https://cdn.example.com/image.jpg (unchanged)

const url5 = getImageUrl('')
// => https://via.placeholder.com/500x400?text=No+Image

// ============================================
// ✅ DO's
// ============================================

// ✅ Always use the centralized api instance
import api from '@/services/api'

// ✅ Use getImageUrl for images
import { getImageUrl } from '@/utils/helpers'

// ✅ Use API_ENDPOINTS constants
import { API_ENDPOINTS } from '@/config/api'

// ✅ Handle errors properly
try {
  const data = await api.get('/endpoint')
} catch (error) {
  console.error(error)
}

// ============================================
// ❌ DON'Ts
// ============================================

// ❌ Don't use fetch directly
// const response = await fetch('http://localhost:5000/api/menu')

// ❌ Don't hardcode URLs
// const url = 'http://localhost:5000/api/uploads/image.jpg'

// ❌ Don't create new axios instances
// const customAxios = axios.create({ baseURL: 'http://...' })

// ❌ Don't skip the api instance
// const response = await axios.get('http://localhost:5000/api/menu')

/**
 * Summary:
 * 
 * 1. Always import and use: api from '@/services/api'
 * 2. For images: use getImageUrl() from '@/utils/helpers'
 * 3. Never hardcode URLs or create custom axios instances
 * 4. The system automatically handles:
 *    - Environment switching (dev/prod)
 *    - Authentication tokens
 *    - Rate limiting & retries
 *    - Error handling & redirects
 */
