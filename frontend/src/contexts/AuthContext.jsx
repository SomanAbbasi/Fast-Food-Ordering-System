import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { authService } from '@services/authService'
import toast from 'react-hot-toast'

// Context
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
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const hasCheckedAuthRef = useRef(false)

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

  const checkAuth = useCallback(async (force = false) => {
    if (hasCheckedAuthRef.current && !force) return
    if (force) {
      hasCheckedAuthRef.current = false
    }
    hasCheckedAuthRef.current = true

    try {
      const response = await authService.getMe()

      if (response.success) {
        const userData = response.data
        setUser(userData)
        setIsAuthenticated(true)
        localStorage.setItem('user', JSON.stringify(userData))
        window.__didAuthRedirect = false
      } else {
        throw new Error('Auth failed')
      }
    } catch (error) {
      const status = error?.response?.status

      // network fallback
      if (isTransientError(error) || status === 429) {
        const cached = localStorage.getItem('user')

        if (cached) {
          try {
            const parsed = JSON.parse(cached)
            setUser(parsed)
            setIsAuthenticated(true)
          } catch {}
        }
      } else {
        setUser(null)
        setIsAuthenticated(false)
        localStorage.removeItem('user')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // After Google OAuth redirect callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('google') !== 'success') return

    checkAuth(true)
    toast.success('Signed in with Google!')
    params.delete('google')
    const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`
    window.history.replaceState({}, '', next)
  }, [checkAuth])

  // LOGIN
  const login = async (email, password) => {
    try {
      setLoading(true)
      const response = await authService.login(email, password)

      if (response.success) {
        const { user: userData } = response.data

        setUser(userData)
        setIsAuthenticated(true)
        localStorage.setItem('user', JSON.stringify(userData))
        window.__didAuthRedirect = false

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
        error?.response?.data?.message ||
        error.message ||
        'Login failed'

      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  // REGISTER
  const register = async (userData) => {
    try {
      setLoading(true)
      const response = await authService.register(userData)

      if (response.success) {
        const { user: newUser } = response.data

        setUser(newUser)
        setIsAuthenticated(true)
        localStorage.setItem('user', JSON.stringify(newUser))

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
        error?.response?.data?.message ||
        error.message ||
        'Registration failed'

      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  // LOGOUT
  const logout = async () => {
    try {
      await authService.logout()
    } catch {}

    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('user')

    toast.success('Logged out successfully!')
  }

  // UPDATE PROFILE
  const updateProfile = async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData)

      if (response.success) {
        setUser(response.data)
        localStorage.setItem(
          'user',
          JSON.stringify(response.data)
        )

        toast.success('Profile updated successfully!')
        return { success: true }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error.message ||
        'Profile update failed'

      toast.error(message)
      return { success: false, message }
    }
  }

  // CHANGE PASSWORD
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
        error?.response?.data?.message ||
        error.message ||
        'Password change failed'

      toast.error(message)
      return { success: false, message }
    }
  }

  // GOOGLE LOGIN
  const googleLogin = async (credential) => {
    try {
      setLoading(true)
      const response = await authService.googleLogin(credential)

      if (response.success) {
        const { user: userData } = response.data

        setUser(userData)
        setIsAuthenticated(true)
        localStorage.setItem('user', JSON.stringify(userData))
        window.__didAuthRedirect = false

        toast.success('Signed in with Google!')
        return { success: true }
      }

      throw new Error(response.message)
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error.message ||
        'Google sign-in failed'

      toast.error(message)
      return { success: false, message }
    } finally {
      setLoading(false)
    }
  }

  // RESEND VERIFICATION
  const resendVerification = async () => {
    try {
      const response = await authService.resendVerification()

      if (response.success) {
        if (response.alreadyVerified) {
          setUser((prev) => {
            if (!prev) return prev
            const updated = { ...prev, isVerified: true }
            localStorage.setItem('user', JSON.stringify(updated))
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

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}