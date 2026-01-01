import { forwardRef } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const Input = forwardRef(({ 
  className, 
  error,
  label,
  required = false,
  ...props 
}, ref) => {
  const inputClasses = twMerge(
    'w-full px-4 py-3 rounded-xl border bg-white dark:bg-[var(--card)] text-gray-900 dark:text-[var(--text)] placeholder-gray-400 dark:placeholder-[var(--muted)] focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200',
    error 
      ? 'border-red-500 focus:ring-red-500' 
      : 'border-gray-200 dark:border-[color:var(--border)] focus:ring-primary-500 focus:border-primary-500 hover:border-primary-300',
    className
  )

  return (
    <div className="space-y-2">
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