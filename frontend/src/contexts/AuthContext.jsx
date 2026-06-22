import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { authService } from '@services/authService'
import { readCachedUser, writeCachedUser } from '@utils/sessionStorage'
import toast from 'react-hot-toast'

export const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

const isTransientError = (error) => {
  const code = error?.code
  const msg = String(error?.message || '').toLowerCase()

  return (
    code === 'ERR_NETWORK' ||
    code === 'ECONNABORTED' ||
    code === 'ETIMEDOUT' ||
    msg.includes('network error') ||
    msg.includes('timeout')
  )
}

export const AuthProvider = ({ children }) => {
  const cachedOnMount = readCachedUser()
  const [user, setUser] = useState(cachedOnMount)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(!!cachedOnMount)

  const hasCheckedAuthRef = useRef(false)

  const applyUser = useCallback((userData) => {
    setUser(userData)
    setIsAuthenticated(true)
    writeCachedUser(userData)
    window.__didAuthRedirect = false
  }, [])

  const clearUser = useCallback(() => {
    setUser(null)
    setIsAuthenticated(false)
    writeCachedUser(null)
  }, [])

  const checkAuth = useCallback(
    async (force = false) => {
      if (hasCheckedAuthRef.current && !force) return
      if (force) {
        hasCheckedAuthRef.current = false
      }
      hasCheckedAuthRef.current = true

      try {
        const response = await authService.getMe()

        if (response.success) {
          applyUser(response.data)
        } else {
          throw new Error('Auth failed')
        }
      } catch (error) {
        const status = error?.response?.status

        if (status === 401) {
          clearUser()
        } else {
          const cached = readCachedUser()
          if (cached) {
            setUser(cached)
            setIsAuthenticated(true)
          } else if (!isTransientError(error) && status !== 429) {
            clearUser()
          }
        }
      } finally {
        setLoading(false)
      }
    },
    [applyUser, clearUser]
  )

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('google') !== 'success') return

    checkAuth(true)
    toast.success('Signed in with Google!')
    params.delete('google')
    const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`
    window.history.replaceState({}, '', next)
  }, [checkAuth])

  const login = async (email, password) => {
    try {
      setLoading(true)
      const response = await authService.login(email, password)

      if (response.success) {
        const { user: userData } = response.data
        applyUser(userData)

        toast.success(response.message || 'Login successful!')

        if (response.verificationEmailSent || (userData && !userData.isVerified)) {
          toast('Please check your email and confirm your address.', {
            icon: '📧',
            duration: 6000,
          })
        }

        return { success: true, verificationEmailSent: response.verificationEmailSent }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message || error.message || 'Login failed'

      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData) => {
    try {
      setLoading(true)
      const response = await authService.register(userData)

      if (response.success) {
        const { user: newUser } = response.data
        applyUser(newUser)

        toast.success(response.message || 'Registration successful!')

        return {
          success: true,
          verificationEmailSent: response.verificationEmailSent,
          message: response.message,
        }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message || error.message || 'Registration failed'

      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch {
      // still clear local session
    }

    clearUser()
    toast.success('Logged out successfully!')
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData)

      if (response.success) {
        applyUser(response.data)
        toast.success('Profile updated successfully!')
        return { success: true }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message || error.message || 'Profile update failed'

      toast.error(message)
      return { success: false, message }
    }
  }

  const changePassword = async (passwordData) => {
    try {
      const response = await authService.changePassword(passwordData)

      if (response.success) {
        toast.success('Password changed successfully!')
        return { success: true }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message || error.message || 'Password change failed'

      toast.error(message)
      return { success: false, message }
    }
  }

  const googleLogin = async (credential) => {
    try {
      setLoading(true)
      const response = await authService.googleLogin(credential)

      if (response.success) {
        const { user: userData } = response.data
        applyUser(userData)
        toast.success('Signed in with Google!')
        return { success: true }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message || error.message || 'Google sign-in failed'

      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  const resendVerification = async () => {
    try {
      const response = await authService.resendVerification()

      if (response.success) {
        if (response.alreadyVerified) {
          setUser((prev) => {
            if (!prev) return prev
            const updated = { ...prev, isVerified: true }
            writeCachedUser(updated)
            return updated
          })
        }
        toast.success(response.message)
        return { success: true }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error.message ||
        'Failed to resend confirmation email'

      toast.error(message)
      return { success: false, message }
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    googleLogin,
    resendVerification,
    checkAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
