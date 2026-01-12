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
    'w-full px-4 py-3 rounded-xl border bg-white dark:bg-[var(--surface)] text-gray-900 dark:text-[var(--text)] placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] transition-all duration-200',
    error 
      ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
      : 'border-gray-200 dark:border-[color:var(--border)] hover:border-gray-300 dark:hover:border-gray-600',
    className,
    inputClassName
  )

  return (
    <div className={clsx('space-y-2', containerClassName)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-[var(--text)]">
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