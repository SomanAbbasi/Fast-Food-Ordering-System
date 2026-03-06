import { useState, useRef, useEffect, memo } from 'react'

/**
 * OptimizedImage – A performant, responsive image component.
 *
 * Features:
 * - Lazy loading via native `loading="lazy"` + IntersectionObserver
 * - Smooth fade-in animation when image loads
 * - Graceful error fallback (SVG placeholder)
 * - Proper width/height to prevent CLS (Cumulative Layout Shift)
 * - WebP format preference via `getImageUrl` query params
 * - Skeleton shimmer while loading
 *
 * @param {string}  src           – Image URL (already processed via getImageUrl)
 * @param {string}  alt           – Alt text
 * @param {number}  width         – Intrinsic width for aspect ratio (optional)
 * @param {number}  height        – Intrinsic height for aspect ratio (optional)
 * @param {string}  sizes         – Responsive sizes attribute
 * @param {string}  className     – Additional CSS classes for the <img>
 * @param {string}  containerClassName – Additional CSS classes for the wrapper
 * @param {string}  objectFit     – CSS object-fit value (default: 'cover')
 * @param {boolean} priority      – If true, loads eagerly with high fetchPriority
 * @param {string}  fallback      – Custom fallback text for error state
 * @param {Function} onLoad       – Callback when image loads
 * @param {Function} onError      – Callback when image fails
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
  const [isInView, setIsInView] = useState(priority) // Priority images are "in view" immediately
  const imgRef = useRef(null)
  const containerRef = useRef(null)

  // IntersectionObserver for true lazy loading (render image only when near viewport)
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
        rootMargin: '200px', // Start loading 200px before entering viewport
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
    setIsLoaded(true) // Stop showing skeleton
    onErrorProp?.(e)
  }

  // Fallback SVG (inline data URL – no network request)
  const fallbackSvg = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23374151' width='400' height='300'/%3E%3Ctext fill='%239CA3AF' font-family='sans-serif' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3E${encodeURIComponent(fallback)}%3C/text%3E%3C/svg%3E`

  const showSkeleton = !isLoaded && !hasError && isInView && src

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${containerClassName}`}
      style={{
        // Maintain aspect ratio if dimensions provided
        ...(width && height
          ? { aspectRatio: `${width} / ${height}` }
          : {}),
      }}
    >
      {/* Skeleton shimmer while loading */}
      {showSkeleton && (
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--surface)] via-[var(--card)] to-[var(--surface)] animate-pulse" />
      )}

      {/* Error fallback */}
      {(hasError || !src) ? (
        <div className="w-full h-full flex items-center justify-center bg-[var(--surface)] text-[var(--muted)] text-sm">
          <img
            src={fallbackSvg}
            alt={fallback}
            className={`w-full h-full object-${objectFit}`}
            aria-hidden="true"
          />
        </div>
      ) : isInView ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchpriority={priority ? 'high' : 'low'}
          onLoad={handleLoad}
          onError={handleError}
          className={`transition-opacity duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          style={{ objectFit }}
          {...rest}
        />
      ) : (
        // Placeholder before in viewport – maintains layout
        <div
          className="w-full h-full bg-[var(--surface)]"
          style={width && height ? { aspectRatio: `${width} / ${height}` } : { minHeight: '200px' }}
        />
      )}
    </div>
  )
})

OptimizedImage.displayName = 'OptimizedImage'

export default OptimizedImage
