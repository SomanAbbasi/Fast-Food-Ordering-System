import api from './api'

class AuthService {
  // Set auth token for axios
  setAuthToken(token) {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      delete api.defaults.headers.common['Authorization']
    }
  }

  // Register user
  async register(userData) {
    const response = await api.post('/auth/register', userData)
    return response.data
  }

  // Login user
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  }

  // Get current user
  async getMe() {
    const response = await api.get('/auth/me')
    return response.data
  }

  // Update user profile
  async updateProfile(profileData) {
    const response = await api.put('/auth/update-profile', profileData)
    return response.data
  }

  // Change password
  async changePassword(passwordData) {
    const response = await api.put('/auth/change-password', passwordData)
    return response.data
  }

  // Forgot password
  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  }

  // Reset password
  async resetPassword(token, password) {
    const response = await api.put(`/auth/reset-password/${token}`, { password })
    return response.data
  }

  // Get favorites
  async getFavorites() {
    const response = await api.get('/auth/favorites')
    return response.data
  }

  // Toggle favorite
  async toggleFavorite(foodId) {
    const response = await api.post(`/auth/favorites/${foodId}`)
    return response.data
  }

  // Logout
  async logout() {
    const response = await api.post('/auth/logout')
    return response.data
  }
}

export const authService = new AuthService()