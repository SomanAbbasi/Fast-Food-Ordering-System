import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { User, Mail, Lock, Eye, EyeOff, Phone } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import GoogleSignInButton from '@components/auth/GoogleSignInButton'
import toast from 'react-hot-toast'

const Register = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState(null)
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    const result = await registerUser({
      name: data.name,
      email: data.email,
      password: data.password,
      phone: data.phone,
    })

    if (result.success) {
      setRegisteredEmail(data.email)
    }
  }

  if (registeredEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center page-y px-4 sm:px-6 bg-[var(--bg)]">
        <div className="w-full max-w-md mx-auto text-center">
          <div className="card p-8 shadow-lg dark:shadow-none dark:ring-1 dark:ring-[color:var(--border)]">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Check Your Email</h2>
            <p className="text-[var(--muted)] mb-2">
              We sent a confirmation link to
            </p>
            <p className="font-semibold text-[var(--text)] mb-6">{registeredEmail}</p>
            <p className="text-sm text-[var(--muted)] mb-6">
              Click the link in the email to confirm your account, then sign in.
            </p>
            <Button className="w-full" onClick={() => navigate('/')}>
              Continue to Home
            </Button>
            <p className="text-sm text-[var(--muted)] mt-4">
              You can browse the site — please confirm your email when you can.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center page-y px-4 sm:px-6 bg-[var(--bg)]">
      <div className="w-full max-w-md mx-auto space-y-6 sm:space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold font-display text-[var(--text)]">Create Account</h2>
          <p className="mt-2 text-[var(--muted)]">
            Join us and enjoy delicious food delivered to your door
          </p>
        </div>

        <div className="card p-8 shadow-lg dark:shadow-none dark:ring-1 dark:ring-[color:var(--border)]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate autoComplete="on">
            <div>
              <Input
                type="text"
                label="Full Name"
                placeholder="Enter your full name"
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                  maxLength: {
                    value: 50,
                    message: 'Name cannot exceed 50 characters',
                  },
                })}
                error={errors.name?.message}
              />
            </div>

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
              <Input
                type="tel"
                label="Phone Number"
                placeholder="Enter your phone number"
                autoComplete="tel"
                inputMode="tel"
                {...register('phone', {
                  pattern: {
                    value: /^\+?[\d\s-()]+$/,
                    message: 'Please enter a valid phone number',
                  },
                })}
                error={errors.phone?.message}
              />
            </div>

            <div>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  placeholder="Create a password"
                  autoComplete="new-password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters',
                    },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Password must contain at least one lowercase letter, one uppercase letter, and one number',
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

            <div>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (val) => {
                      if (watch('password') != val) {
                        return 'Your passwords do not match'
                      }
                    },
                  })}
                  error={errors.confirmPassword?.message}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-9 text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={isSubmitting}
            >
              Create Account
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
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-[var(--accent)] hover:opacity-80 transition-opacity"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register