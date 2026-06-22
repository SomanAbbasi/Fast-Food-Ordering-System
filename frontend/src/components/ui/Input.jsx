import { forwardRef } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const Input = forwardRef(({
  className,
  containerClassName,
  inputClassName,
  error,
  label,
  required = false,
  ...props
}, ref) => {
  const inputClasses = twMerge(
    'input-field w-full px-4 py-3 rounded-xl border bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] transition-all duration-200 disabled:opacity-80 disabled:cursor-not-allowed',
    error
      ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
      : 'border-[color:var(--border)] hover:border-[color:rgba(225,29,72,0.35)]',
    className,
    inputClassName
  )

  return (
    <div className={clsx('space-y-2', containerClassName)}>
      {label && (
        <label className="block text-sm font-medium text-[var(--text)]">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        className={inputClasses}
        {...props}
      />
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input