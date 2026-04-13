import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { authService } from '@services/authService'
import toast from 'react-hot-toast'

//  export context (this removes the Vite error)
export const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const hasCheckedAuthRef = useRef(false)
  const isCheckingRef = useRef(false)

  const isTransientAuthConnectivityError = (error) => {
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

  // Check authentication status on mount
  const checkAuth = useCallback(async () => {
    // React 18 StrictMode mounts effects twice in development; guard to avoid duplicate calls.
    if (hasCheckedAuthRef.current || isCheckingRef.current) return
    isCheckingRef.current = true
    hasCheckedAuthRef.current = true

    const savedToken = localStorage.getItem('token')

    if (savedToken) {
      try {
        // Set auth header for axios first
        authService.setAuthToken(savedToken)

        // Fetch fresh user data from API
        const response = await authService.getMe()

        if (response.success) {
          const userData = response.data
          setToken(savedToken)
          setUser(userData)
          setIsAuthenticated(true)
          // Update local storage with fresh data
          localStorage.setItem('user', JSON.stringify(userData))
        } else {
          throw new Error('Failed to fetch user data')
        }
      } catch (error) {
        // If backend rate-limits (429), don't spam requests; keep cached session if present.
        const status = error?.response?.status
        
        // Handle temporary connectivity issues (network/timeouts)
        if (isTransientAuthConnectivityError(error)) {
          console.warn('Auth check temporarily unavailable. Using cached session if available.')
          const savedUser = localStorage.getItem('user')
          if (savedUser) {
            try {
              const parsedUser = JSON.parse(savedUser)
              setUser(parsedUser)
              setToken(savedToken)
              setIsAuthenticated(true)
            } catch (e) {
              // ignore parsing error
            }
          }
          setLoading(false)
          isCheckingRef.current = false
          return
        }
        
        if (status === 429) {
          const savedUser = localStorage.getItem('user')
          if (savedUser) {
            try {
              const parsedUser = JSON.parse(savedUser)
              setUser(parsedUser)
              setToken(savedToken)
              setIsAuthenticated(true)
            } catch (e) {
              // ignore parsing error and fall through to logout below
            }
          }
          console.warn('Auth check rate-limited (429). Using cached session if available.')
          setLoading(false)
          isCheckingRef.current = false
          return
        }

        console.error('Error verifying auth:', error)
        // If token is invalid or expired, try to use cached user data as fallback
        // or logout if strict security is needed
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser)
            setUser(parsedUser)
            setToken(savedToken)
            setIsAuthenticated(true)
          } catch (e) {
            logout()
          }
        } else {
          logout()
        }
      }
    }
    setLoading(false)
    isCheckingRef.current = false
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true)
      const response = await authService.login(email, password)

      if (response.success) {
        const { user: userData, token: authToken } = response.data

        setUser(userData)
        setToken(authToken)
        setIsAuthenticated(true)

        // Save to localStorage
        localStorage.setItem('token', authToken)
        localStorage.setItem('user', JSON.stringify(userData))

        // Set auth header
        authService.setAuthToken(authToken)

        toast.success('Login successful!')
        return { success: true }
      } else {
        throw new Error(response.message)
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Login failed'
      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true)
      const response = await authService.register(userData)

      if (response.success) {
        const { user: newUser, token: authToken } = response.data

        setUser(newUser)
        setToken(authToken)
        setIsAuthenticated(true)

        // Save to localStorage
        localStorage.setItem('token', authToken)
        localStorage.setItem('user', JSON.stringify(newUser))

        // Set auth header
        authService.setAuthToken(authToken)

        toast.success('Registration successful!')
        return { success: true }
      } else {
        throw new Error(response.message)
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Registration failed'
      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  // Logout function
  const logout = () => {
    setUser(null)
    setToken(null)
    setIsAuthenticated(false)

    // Clear localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    // Clear auth header
    authService.setAuthToken(null)

    toast.success('Logged out successfully!')
  }

  // Update profile function
  const updateProfile = async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData)

      if (response.success) {
        const updatedUser = response.data
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
        toast.success('Profile updated successfully!')
        return { success: true }
      } else {
        throw new Error(response.message)
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Profile update failed'
      toast.error(message)
      return { success: false, message }
    }
  }

  // Change password function
  const changePassword = async (passwordData) => {
    try {
      const response = await authService.changePassword(passwordData)

      if (response.success) {
        toast.success('Password changed successfully!')
        return { success: true }
      } else {
        throw new Error(response.message)
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Password change failed'
      toast.error(message)
      return { success: false, message }
    }
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    checkAuth
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
