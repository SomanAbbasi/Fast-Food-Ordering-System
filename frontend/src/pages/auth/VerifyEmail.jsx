import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Mail, CheckCircle, XCircle } from 'lucide-react'
import { authService } from '@services/authService'
import Button from '@components/ui/Button'

const VerifyEmail = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Invalid verification link.')
      return
    }

    const verify = async () => {
      try {
        const response = await authService.verifyEmail(token)

        if (response.success) {
          setStatus('success')
          setMessage(response.message || 'Email verified successfully!')
        } else {
          setStatus('error')
          setMessage(response.message || 'Verification failed.')
        }
      } catch (error) {
        setStatus('error')
        setMessage(error?.response?.data?.message || 'Invalid or expired verification link.')
      }
    }

    verify()
  }, [token])

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center">
        <div className="card p-8">
          {status === 'loading' && (
            <>
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Mail className="w-8 h-8 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Verifying your email…</h2>
              <p className="text-gray-600 dark:text-gray-400">Please wait a moment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Email Confirmed!</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
              <Button className="w-full" onClick={() => navigate('/login')}>
                Sign In
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Verification Failed</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
              <div className="space-y-3">
                <Link to="/login">
                  <Button className="w-full">Back to Sign In</Button>
                </Link>
                <Link to="/register" className="block text-sm text-primary-500 hover:text-primary-600">
                  Create a new account
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail
