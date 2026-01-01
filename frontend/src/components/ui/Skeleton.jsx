import React from 'react'

const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-200 dark:bg-[var(--surface)] ${className}`}
      {...props}
    />
  )
}

export { Skeleton }
