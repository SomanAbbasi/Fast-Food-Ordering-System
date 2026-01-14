import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const Modal = ({ isOpen, onClose, children, className = '', hideCloseButton = false }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      // Add a global flag to ensure backdrop/header/body backgrounds don't show through
      document.documentElement.classList.add('modal-open')
      document.body.classList.add('modal-open')
    } else {
      document.body.style.overflow = 'unset'
      document.documentElement.classList.remove('modal-open')
      document.body.classList.remove('modal-open')
    }

    return () => {
      document.body.style.overflow = 'unset'
      document.documentElement.classList.remove('modal-open')
      document.body.classList.remove('modal-open')
    }
  }, [isOpen])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[10000] overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="flex min-h-[100dvh] items-center justify-center p-4">
        <div
          className={`relative bg-[var(--card)] shadow-xl rounded-xl w-full border border-[color:var(--border)] ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          {!hideCloseButton && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--text)] transition-colors z-10"
            >
              <X size={20} />
            </button>
          )}

          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default Modal