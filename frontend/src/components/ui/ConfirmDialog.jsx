import Modal from '@components/ui/Modal'
import Button from '@components/ui/Button'
import { AlertTriangle } from 'lucide-react'

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  const handleConfirm = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (loading || !onConfirm) return
    await onConfirm()
  }

  return (
    <Modal isOpen={isOpen} onClose={loading ? undefined : onClose} className="max-w-md" hideCloseButton={loading}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div
            className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center ${
              variant === 'danger'
                ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                : 'bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-[var(--text)]">{title}</h3>
            {message && (
              <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{message}</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto">
            {cancelLabel}
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            loading={loading}
            variant={variant === 'danger' ? 'danger' : 'primary'}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
