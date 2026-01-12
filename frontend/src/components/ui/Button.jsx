import { forwardRef } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const Button = forwardRef(({
  className,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  // Support older callers using `isLoading` (don’t forward it to DOM)
  isLoading,
  children,
  ...props
}, ref) => {
  const resolvedLoading = Boolean(loading ?? isLoading)

  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'

  const variantClasses = {
    primary: 'bg-[var(--accent)] text-white hover:opacity-90 focus:ring-[var(--accent)] shadow-sm hover:shadow-md', /* Removed neon glow */
    secondary: 'bg-gray-100 dark:bg-[var(--surface)] text-gray-900 dark:text-[var(--text)] hover:bg-gray-200 dark:hover:bg-[var(--surface)]/80 focus:ring-gray-500 border border-transparent dark:border-[color:var(--border)]', /* Better secondary */
    accent: 'bg-[var(--accent2)] text-white hover:opacity-90 focus:ring-[var(--accent2)] shadow-sm hover:shadow-md',
    outline: 'border border-[var(--accent)] text-[var(--accent)] bg-transparent hover:bg-[var(--accent)] hover:text-white focus:ring-[var(--accent)]',
    ghost: 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)] focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-600 shadow-sm hover:shadow-md', /* Standard red */
  }

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  const classes = twMerge(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    className
  )

  return (
    <button
      ref={ref}
      className={classes}
      disabled={disabled || resolvedLoading}
      {...props}
    >
      {resolvedLoading && (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
      )}
      {children}
    </button>
  )
})

Button.displayName = 'Button'

export default Button