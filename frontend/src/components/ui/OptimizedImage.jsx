import { useState, useRef, useEffect, memo } from 'react'
import { FALLBACK_IMAGE_SVG } from '@utils/helpers'

/**
 * OptimizedImage – A performant, responsive image component.
 *
 * Features:
 * - Lazy loading via native `loading="lazy"` + IntersectionObserver
 * - Smooth fade-in animation when image loads
 * - Graceful error fallback (SVG placeholder)
 * - Proper width/height to prevent CLS (Cumulative Layout Shift)
 * - WebP format preference via `getImageUrl` query params when resized
 * - Skeleton shimmer while loading
 */
const OptimizedImage = memo(({
  src,
  alt = '',
  width,
  height,
  sizes = '(min-width: 1280px) 320px, (min-width: 768px) 45vw, 90vw',
  className = '',
  containerClassName = '',
  objectFit = 'cover',
  priority = false,
  fallback = 'No Image',
  onLoad: onLoadProp,
  onError: onErrorProp,
  ...rest
}) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [isInView, setIsInView] = useState(priority)
  const imgRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    setIsLoaded(false)
    setHasError(false)
  }, [src])

  useEffect(() => {
    if (priority || !containerRef.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      {
        rootMargin: '200px',
        threshold: 0,
      }
    )

    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [priority])

  const handleLoad = () => {
    setIsLoaded(true)
    onLoadProp?.()
  }

  const handleError = (e) => {
    setHasError(true)
    setIsLoaded(true)
    onErrorProp?.(e)
  }

  const fallbackSvg = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23e5e7eb' width='400' height='300'/%3E%3Ctext fill='%236b7280' font-family='sans-serif' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3E${encodeURIComponent(fallback)}%3C/text%3E%3C/svg%3E`

  const displaySrc = hasError || !src ? (src ? fallbackSvg : FALLBACK_IMAGE_SVG) : src
  const showSkeleton = !isLoaded && !hasError && isInView && src

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-gray-100 dark:bg-gray-800 ${containerClassName}`}
      style={{
        ...(width && height
          ? { aspectRatio: `${width} / ${height}` }
          : {}),
      }}
    >
      {showSkeleton && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 animate-pulse" />
      )}

      {isInView ? (
        <img
          ref={imgRef}
          src={displaySrc}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={handleLoad}
          onError={handleError}
          className={`transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-40'
          } ${className}`}
          style={{ objectFit }}
          {...rest}
        />
      ) : (
        <div
          className="w-full h-full bg-gray-100 dark:bg-gray-800"
          style={width && height ? { aspectRatio: `${width} / ${height}` } : { minHeight: '120px' }}
          aria-hidden="true"
        />
      )}
    </div>
  )
})

OptimizedImage.displayName = 'OptimizedImage'

export default OptimizedImage
