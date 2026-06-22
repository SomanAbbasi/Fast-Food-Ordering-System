import { useState } from 'react'
import { Mail } from 'lucide-react'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/ui/Button'

const EmailVerificationBanner = () => {
  const { user, isAuthenticated, resendVerification } = useAuth()
  const [sending, setSending] = useState(false)

  if (!isAuthenticated || !user || user.isVerified) {
    return null
  }

  const handleResend = async () => {
    setSending(true)
    try {
      await resendVerification()
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2 text-sm text-amber-900 dark:text-amber-100">
          <Mail className="w-4 h-4 mt-0.5 sm:mt-0 shrink-0" />
          <span>
            Please confirm your email address ({user.email}). Check your inbox for the confirmation link.
          </span>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          loading={sending}
          onClick={handleResend}
          className="shrink-0 border-amber-300 dark:border-amber-700"
        >
          Resend email
        </Button>
      </div>
    </div>
  )
}

export default EmailVerificationBanner
