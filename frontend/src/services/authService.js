import api from './api'

const AUTH_ME_RETRY_DELAY_MS = 600

const isTransientAuthError = (error) => {
  const code = error?.code
  const message = String(error?.message || '').toLowerCase()

  return (
    code === 'ERR_NETWORK' ||
    code === 'ECONNABORTED' ||
    code === 'ETIMEDOUT' ||
    message.includes('network error') ||
    message.includes('timeout')
  )
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

class AuthService {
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

  // Get current user — refresh access token first when it has expired
  async getMe() {
    const fetchMe = () =>
      api.get('/auth/me', { __skipAuthRedirect: true }).then((response) => response.data)

    try {
      return await fetchMe()
    } catch (error) {
      const status = error?.response?.status

      if (status === 401) {
        try {
          await api.post('/auth/refresh', {}, { __skipAuthRedirect: true })
          return await fetchMe()
        } catch {
          throw error
        }
      }

      if (isTransientAuthError(error) || status === 429) {
        await wait(AUTH_ME_RETRY_DELAY_MS)
        return await fetchMe()
      }

      throw error
    }
  }

  // Update user profile (JSON or FormData for avatar upload)
  async updateProfile(profileData) {
    const response = await api.put('/auth/update-profile', profileData)
    return response.data
  }

  // Refresh access token using HttpOnly refresh cookie
  async refresh() {
    const response = await api.post('/auth/refresh', {}, { __skipAuthRedirect: true })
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

  // Google sign-in
  async googleLogin(credential) {
    const response = await api.post('/auth/google', { credential })
    return response.data
  }

  // Verify email
  async verifyEmail(token) {
    const response = await api.get(`/auth/verify-email/${token}`)
    return response.data
  }

  // Resend verification email
  async resendVerification() {
    const response = await api.post('/auth/resend-verification')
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