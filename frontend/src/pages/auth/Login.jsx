import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import GoogleSignInButton from '@components/auth/GoogleSignInButton'
import toast from 'react-hot-toast'

const Login = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    const googleError = searchParams.get('google_error')
    if (!googleError) return

    const messages = {
      denied: 'Google sign-in was cancelled.',
      config: 'Google sign-in is unavailable right now. Please use email and password.',
      failed: 'Google sign-in failed. Please try again or use email and password.',
    }

    toast.error(messages[googleError] || 'Google sign-in failed.')
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data) => {
    setLoginError('')
    const result = await login(data.email, data.password)
    if (result?.success) {
      navigate('/')
      return
    }
    setLoginError(result?.message || 'Invalid email or password')
  }

  return (
    <div className="min-h-screen flex items-center justify-center page-y px-4 sm:px-6 bg-[var(--bg)]">
      <div className="w-full max-w-md mx-auto space-y-6 sm:space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold font-display text-[var(--text)]">Welcome Back</h2>
          <p className="mt-2 text-[var(--muted)]">
            Sign in to your account to continue
          </p>
        </div>

        <div className="card p-8 shadow-lg dark:shadow-none dark:ring-1 dark:ring-[color:var(--border)]">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              return handleSubmit(onSubmit)(e)
            }}
            className="space-y-6"
            noValidate
            autoComplete="on"
          >
            {loginError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                {loginError}
              </div>
            )}

            <div>
              <Input
                type="email"
                label="Email Address"
                placeholder="Enter your email"
                autoComplete="email"
                inputMode="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email',
                  },
                })}
                error={errors.email?.message}
              />
            </div>

            <div>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters',
                    },
                  })}
                  error={errors.password?.message}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Link
                to="/forgot-password"
                className="text-sm text-[var(--accent)] hover:opacity-80 transition-opacity"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={isSubmitting}
            >
              Sign In
            </Button>
          </form>

          {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-[var(--card)] text-[var(--muted)]">or</span>
                </div>
              </div>
              <GoogleSignInButton />
            </>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--muted)]">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-medium text-[var(--accent)] hover:opacity-80 transition-opacity"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login