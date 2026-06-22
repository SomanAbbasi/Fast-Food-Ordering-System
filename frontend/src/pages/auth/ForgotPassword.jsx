import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Mail } from 'lucide-react'
import { authService } from '@services/authService'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import toast from 'react-hot-toast'

const ForgotPassword = () => {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    try {
      const response = await authService.forgotPassword(data.email)

      if (response.success) {
        setIsSubmitted(true)
        toast.success(response.message || 'Password reset email sent! Please check your inbox.')

        if (response.resetToken && import.meta.env.DEV) {
          console.info('Dev reset token:', response.resetToken)
        }
      } else {
        toast.error(response.message || 'Failed to send reset email')
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to send reset email')
    }
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[var(--bg)]">
        <div className="max-w-md w-full text-center">
          <div className="card p-8 shadow-lg dark:shadow-none dark:ring-1 dark:ring-[color:var(--border)]">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-4 text-[var(--text)]">Check Your Email</h2>
            <p className="text-[var(--muted)] mb-6">
              If an account exists with that email, we sent a password reset link. Please check your inbox and follow the instructions.
            </p>
            <Link to="/login">
              <Button className="w-full">Back to Login</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[var(--bg)]">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2 text-[var(--text)]">Reset Your Password</h2>
          <p className="text-[var(--muted)]">
            Enter your email address and we'll send you a reset link
          </p>
        </div>

        <div className="card p-8 shadow-lg dark:shadow-none dark:ring-1 dark:ring-[color:var(--border)]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Input
                type="email"
                label="Email Address"
                placeholder="Enter your email"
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

            <Button
              type="submit"
              className="w-full"
              loading={isSubmitting}
            >
              Send Reset Link
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--muted)]">
              Remember your password?{' '}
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

export default ForgotPassword
