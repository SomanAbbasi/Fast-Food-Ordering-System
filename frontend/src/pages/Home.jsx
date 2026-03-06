import { Link } from 'react-router-dom'
import { ChevronRight, Star, Clock, MapPin, ArrowRight, ShoppingBag, Heart, Smartphone, CheckCircle, ChevronLeft } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { menuService } from '@services/menuService'
import { reviewService } from '@services/reviewService'
import { dealService } from '@services/dealService'
import { getImageUrl } from '@utils/helpers'
import Hero from '@components/home/Hero'
import FoodCard from '@components/menu/FoodCard'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import { Skeleton } from '@components/ui/Skeleton'
import Button from '@components/ui/Button'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useCart } from '@contexts/CartContext'

const Home = () => {
  const { addToCart } = useCart()
  const dealsScrollRef = useRef(null)
  const categoriesScrollRef = useRef(null)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(false)
  const [showCategoriesLeftArrow, setShowCategoriesLeftArrow] = useState(false)
  const [showCategoriesRightArrow, setShowCategoriesRightArrow] = useState(false)

  const handleAddToCart = (deal) => {
    addToCart({
      _id: deal._id,
      name: deal.title,
      price: deal.discountedPrice,
      image: deal.image,
      isDeal: true
    })
  }

  const scrollDeals = (direction) => {
    const container = dealsScrollRef.current
    if (!container) return
    const scrollAmount = container.offsetWidth * 0.8
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    })
  }

  const updateDealsArrows = () => {
    const container = dealsScrollRef.current
    if (!container) return
    setShowLeftArrow(container.scrollLeft > 10)
    setShowRightArrow(container.scrollLeft < container.scrollWidth - container.clientWidth - 10)
  }

  const scrollCategories = (direction) => {
    const container = categoriesScrollRef.current
    if (!container) return
    const scrollAmount = 300 // Scroll by 300px to show 2-3 categories
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    })
  }

  const updateCategoriesArrows = () => {
    const container = categoriesScrollRef.current
    if (!container) return
    setShowCategoriesLeftArrow(container.scrollLeft > 10)
    setShowCategoriesRightArrow(container.scrollLeft < container.scrollWidth - container.clientWidth - 10)
  }

  // Helper to safely extract items from various API response structures
  const getItems = (data) => {
    const raw = data?.data || data || {};
    return Array.isArray(raw) ? raw : raw.items || [];
  };

  // Fetch categories
  const { data: categories, isLoading: loadingCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
  })

  // Fetch deals
  const { data: dealsData, isLoading: loadingDeals } = useQuery({
    queryKey: ['deals'],
    queryFn: () => dealService.getDeals(),
  })

  const deals = dealsData?.data || []

  useEffect(() => {
    const container = dealsScrollRef.current
    if (!container) return
    
    updateDealsArrows()
    container.addEventListener('scroll', updateDealsArrows)
    window.addEventListener('resize', updateDealsArrows)
    
    return () => {
      container.removeEventListener('scroll', updateDealsArrows)
      window.removeEventListener('resize', updateDealsArrows)
    }
  }, [deals])

  // Fetch approved reviews for homepage
  const { data: approvedReviewsData, isLoading: loadingApprovedReviews } = useQuery({
    queryKey: ['approved-reviews', { limit: 3 }],
    queryFn: () => reviewService.getApprovedReviews({ page: 1, limit: 3 }),
    staleTime: 60_000,
  })

  const approvedReviews = approvedReviewsData?.data?.reviews || []

  const categoriesList = useMemo(() => (Array.isArray(categories) ? categories : categories?.data || []), [categories])

  // Use Effect for categories scroll after categoriesList is defined
  useEffect(() => {
    const container = categoriesScrollRef.current
    if (!container) return
    
    updateCategoriesArrows()
    container.addEventListener('scroll', updateCategoriesArrows)
    window.addEventListener('resize', updateCategoriesArrows)
    
    return () => {
      container.removeEventListener('scroll', updateCategoriesArrows)
      window.removeEventListener('resize', updateCategoriesArrows)
    }
  }, [categoriesList])

  // Use backend-provided counts from /api/menu/categories (itemCount)
  const categoryCounts = useMemo(() => {
    const counts = {}
    for (const c of categoriesList) {
      if (!c?._id) continue
      if (typeof c.itemCount === 'number') counts[c._id] = c.itemCount
    }
    return counts
  }, [categoriesList])

  // Fade-in observer for the category grid
  const categoriesRef = useRef(null)
  const [categoriesInView, setCategoriesInView] = useState(false)
  useEffect(() => {
    const el = categoriesRef.current
    if (!el) return

    // If already loaded (e.g. navigating back), show immediately
    if (!loadingCategories && categoriesList.length > 0) {
       // Small timeout to ensure ref is attached and layout is ready
       setTimeout(() => setCategoriesInView(true), 100)
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCategoriesInView(true)
          obs.disconnect()
        }
      },
      { threshold: 0.1 } // Lower threshold for easier triggering
    )

    obs.observe(el)
    return () => obs.disconnect()
  }, [loadingCategories, categoriesList.length]) // Add dependencies to re-run when data loads

  return (
    <div className="overflow-hidden">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Deals & Combos Section */}
      <section className="section py-20 bg-warm-50 dark:bg-[var(--surface)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/food.png')] opacity-5"></div>
        <div className="container relative z-10">
          <div className="text-center mb-12">
            <span className="text-brandYellow-600 dark:text-brandYellow-500 font-bold tracking-wider uppercase text-sm mb-2 block">Super Savers</span>
            <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900 dark:text-[var(--text)]">
              Exclusive <span className="text-primary-500">Deals</span>
            </h2>
          </div>

          {loadingDeals ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : deals.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-[var(--muted)] py-12">
              No active deals at the moment. Check back later!
            </div>
          ) : (
            <div className="relative">
              {/* Left Arrow */}
              {showLeftArrow && (
                <button
                  onClick={() => scrollDeals('left')}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-[var(--card)] p-3 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-[var(--surface)] transition-all hover:scale-110 border border-gray-200 dark:border-[var(--border)]"
                  aria-label="Scroll deals left"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-900 dark:text-[var(--text)]" />
                </button>
              )}

              {/* Right Arrow */}
              {showRightArrow && (
                <button
                  onClick={() => scrollDeals('right')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-[var(--card)] p-3 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-[var(--surface)] transition-all hover:scale-110 border border-gray-200 dark:border-[var(--border)]"
                  aria-label="Scroll deals right"
                >
                  <ChevronRight className="w-6 h-6 text-gray-900 dark:text-[var(--text)]" />
                </button>
              )}

              {/* Deals Container */}
              <div 
                ref={dealsScrollRef}
                className="flex gap-8 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {deals.map((deal) => (
                  <div 
                    key={deal._id} 
                    className="relative overflow-hidden rounded-3xl bg-white dark:bg-[var(--card)] shadow-xl group cursor-pointer h-[300px] flex-shrink-0 snap-start"
                    style={{ width: 'calc(50% - 1rem)', minWidth: '450px' }}
                  >
                    <div className="absolute inset-0 flex">
                      <div className="w-1/2 p-8 flex flex-col justify-center z-10">
                        <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-bold mb-4 w-fit">Limited Time</span>
                        <h3 className="text-2xl font-bold font-display mb-2 text-gray-900 dark:text-[var(--text)] line-clamp-2">{deal.title}</h3>
                        <p className="text-gray-500 dark:text-[var(--muted)] text-sm mb-6 line-clamp-2">{deal.description}</p>
                        <div className="flex items-baseline gap-3">
                          <span className="text-2xl font-bold text-primary-600">Rs. {deal.discountedPrice}</span>
                          <span className="text-gray-400 line-through text-sm">Rs. {deal.originalPrice}</span>
                        </div>
                        <button 
                          onClick={() => handleAddToCart(deal)}
                          className="mt-6 w-fit px-6 py-2 bg-gray-900 dark:bg-[var(--text)] text-white dark:text-[var(--bg)] rounded-full font-bold text-sm hover:scale-105 transition-transform shadow-lg flex items-center gap-2"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          Add to Cart
                        </button>
                      </div>
                      <div className="w-1/2 relative">
                        <div className={`absolute inset-0 bg-primary-500 opacity-10 skew-x-12 scale-150 translate-x-10`}></div>
                        <img 
                          src={getImageUrl(deal.image, {
                            width: 800,
                            height: 600,
                            crop: 'fill',
                            gravity: 'auto',
                            quality: 'auto:eco',
                            flags: ['progressive'],
                          })}
                          alt={deal.title}
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                          sizes="(min-width: 1024px) 480px, 90vw"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          onError={(e) => {
                            e.target.onerror = null
                            // Use a data URL instead of external placeholder
                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23ddd" width="400" height="400"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="30" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EDeal%3C/text%3E%3C/svg%3E'
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-white dark:from-[var(--card)] via-transparent to-transparent"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
            </div>
          )}
        </div>
      </section>

      {/* 4. Categories Grid */}
      <section className="section py-20 bg-white dark:bg-[var(--bg)]">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-gray-900 dark:text-[var(--text)] mb-4">
              Explore by <span className="text-primary-500">Category</span>
            </h2>
            <p className="text-gray-600 dark:text-[var(--muted)] max-w-2xl mx-auto">
              Browse menus by category and see what customers are ordering most.
            </p>
          </div>

          {loadingCategories ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 md:gap-8" aria-label="Loading categories">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center text-center">
                  <div className="relative w-[88px] h-[88px] sm:w-[100px] sm:h-[100px] rounded-full bg-gray-50 dark:bg-[var(--surface)] border border-gray-100 dark:border-[var(--border)] shadow-soft overflow-hidden">
                    <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 dark:from-[var(--card)] dark:via-[var(--surface)] dark:to-[var(--card)]" />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'conic-gradient(from 180deg, rgba(239,68,68,0.0), rgba(239,68,68,0.35), rgba(249,115,22,0.25), rgba(239,68,68,0.0))',
                        maskImage: 'radial-gradient(circle at center, transparent 56%, black 58%)',
                        WebkitMaskImage: 'radial-gradient(circle at center, transparent 56%, black 58%)',
                        animation: 'categorySpin 1.2s linear infinite',
                        opacity: 0.75,
                      }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4 w-20 h-3 rounded bg-gray-100 dark:bg-[var(--surface)] animate-pulse" />
                  <div className="mt-2 w-16 h-3 rounded bg-gray-100 dark:bg-[var(--surface)] animate-pulse" />
                </div>
              ))}

              <style>{`
                @keyframes categorySpin {
                  to { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          ) : (
            <div className="relative">
              {/* Left Arrow */}
              {showCategoriesLeftArrow && (
                <button
                  onClick={() => scrollCategories('left')}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-[var(--card)] p-3 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-[var(--surface)] transition-all hover:scale-110 border border-gray-200 dark:border-[var(--border)]"
                  aria-label="Scroll categories left"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-900 dark:text-[var(--text)]" />
                </button>
              )}

              {/* Right Arrow */}
              {showCategoriesRightArrow && (
                <button
                  onClick={() => scrollCategories('right')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-[var(--card)] p-3 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-[var(--surface)] transition-all hover:scale-110 border border-gray-200 dark:border-[var(--border)]"
                  aria-label="Scroll categories right"
                >
                  <ChevronRight className="w-6 h-6 text-gray-900 dark:text-[var(--text)]" />
                </button>
              )}

              {/* Categories Container */}
              <div
                ref={categoriesScrollRef}
                className="flex gap-8 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {categoriesList.map((category) => {
                  const imgSrc = category?.image
                    ? getImageUrl(category.image, {
                        width: 240,
                        height: 240,
                        crop: 'fill',
                        gravity: 'auto',
                        quality: 'auto:good',
                        flags: ['progressive'],
                      })
                    : null
                  const count = categoryCounts?.[category._id]

                  return (
                    <Link
                      key={category._id}
                      to={`/menu?category=${category._id}`}
                      className="group flex flex-col items-center text-center flex-shrink-0 snap-start"
                      aria-label={`Open ${category.name} category`}
                    >
                      <div
                        className="relative w-[120px] h-[120px] rounded-full bg-gray-50 dark:bg-[var(--surface)] border border-gray-100 dark:border-[var(--border)] shadow-soft flex items-center justify-center overflow-hidden transition-all duration-300 will-change-transform hover:scale-110 hover:shadow-lg"
                        style={{
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={category.name}
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                            sizes="(min-width: 1024px) 120px, 30vw"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.08]"
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              // Use a data URL instead of external placeholder
                              e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ECategory%3C/text%3E%3C/svg%3E'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-[var(--card)] text-gray-500 dark:text-[var(--muted)] text-lg font-semibold">
                            {category?.name?.slice(0, 1) || 'C'}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 transition-transform duration-300 group-hover:-translate-y-0.5">
                        <div className="text-base font-bold text-gray-900 dark:text-[var(--text)] font-display whitespace-nowrap">
                          {category.name}
                        </div>
                        <div className="mt-1 text-sm text-gray-500 dark:text-[var(--muted)]">
                          {typeof count === 'number' ? `${count} items` : 'Browse items'}
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>

              <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
            </div>
          )}
        </div>
      </section>

      {/* 5. Testimonials Section */}
      <section className="section py-20 bg-gray-50 dark:bg-[var(--surface)]">
        <div className="container">
          <div className="text-center mb-12">
            <span className="text-primary-500 font-bold tracking-wider uppercase text-sm mb-2 block">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900 dark:text-[var(--text)]">
              Customer <span className="text-primary-500">Reviews</span>
            </h2>
            <p className="text-gray-600 dark:text-[var(--muted)] max-w-2xl mx-auto mt-3">
              What customers say about their delivered orders.
            </p>
          </div>

          {loadingApprovedReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="rounded-3xl border border-gray-100 dark:border-[var(--border)] p-6">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-20 mt-2" />
                    </div>
                  </div>
                  <Skeleton className="h-20 w-full mt-6" />
                </div>
              ))}
            </div>
          ) : approvedReviews.length === 0 ? (
            <div className="rounded-3xl border border-gray-100 dark:border-[var(--border)] bg-gray-50 dark:bg-[var(--card)] p-10 text-center">
              <div className="text-lg font-semibold text-gray-900 dark:text-[var(--text)]">No reviews yet</div>
              <div className="mt-2 text-sm text-gray-600 dark:text-[var(--muted)]">
                Reviews appear here after customers receive their order and the review is approved.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {approvedReviews.map((r) => (
                <div key={r._id} className="rounded-3xl bg-white dark:bg-[var(--card)] border border-gray-100 dark:border-[var(--border)] p-7 shadow-lg">
                  <div className="flex items-center gap-4">
                    {r.user?.avatar ? (
                      <img
                        src={getImageUrl(r.user.avatar, {
                          width: 120,
                          height: 120,
                          crop: 'fill',
                          gravity: 'face',
                          quality: 'auto:best',
                          flags: ['progressive'],
                        })}
                        alt={r.user?.name || 'Customer'}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        className="w-12 h-12 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-[var(--surface)]" />
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 dark:text-[var(--text)] truncate">{r.user?.name || 'Customer'}</div>
                      <div className="flex items-center gap-2">
                        <div className="text-xs text-gray-500 dark:text-[var(--muted)]">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}
                        </div>
                        <span className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 border border-green-200 dark:border-green-800">
                          <CheckCircle size={10} /> Verified
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-1">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className={`w-4 h-4 ${s <= (r.rating || 0) ? 'text-amber-400 fill-current' : 'text-gray-200 dark:text-gray-700'}`} />
                    ))}
                  </div>

                  <p className="mt-4 text-gray-600 dark:text-[var(--muted)] leading-relaxed line-clamp-5">
                    {r.reviewText}
                  </p>

                  {r.foodItem?.name && (
                    <div className="mt-5 text-xs text-gray-500 dark:text-[var(--muted)]">
                      Item: <span className="font-semibold text-gray-700 dark:text-[var(--text)]">{r.foodItem.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. App Download Banner */}
      <section className="py-20">
        <div className="container">
          <div className="bg-primary-600 rounded-[3rem] p-12 md:p-20 relative overflow-hidden shadow-2xl">
            {/* Background Patterns */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white opacity-5 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brandYellow-500 opacity-10 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3"></div>
            
            <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
              <div className="text-white space-y-6">
                <span className="inline-block px-4 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-bold border border-white/30">
                  Download App
                </span>
                <h2 className="text-4xl md:text-5xl font-bold font-display leading-tight">
                  Order Faster <br/> With Our App
                </h2>
                <p className="text-primary-100 text-lg max-w-md">
                  Get exclusive deals, real-time tracking, and seamless checkout experience.
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <button className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-900 transition-colors shadow-lg hover:-translate-y-1 duration-300">
                    <Smartphone size={24} />
                    <div className="text-left">
                      <div className="text-[10px] uppercase tracking-wider">Download on the</div>
                      <div className="text-sm font-bold leading-none">App Store</div>
                    </div>
                  </button>
                  <button className="flex items-center gap-3 bg-white text-black px-6 py-3 rounded-xl hover:bg-gray-100 transition-colors shadow-lg hover:-translate-y-1 duration-300">
                    <div className="text-2xl">▶</div>
                    <div className="text-left">
                      <div className="text-[10px] uppercase tracking-wider">Get it on</div>
                      <div className="text-sm font-bold leading-none">Google Play</div>
                    </div>
                  </button>
                </div>
              </div>
              
              <div className="relative hidden md:block h-[400px]">
                {/* Phone Mockup Placeholder */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[550px] bg-gray-900 rounded-[3rem] border-8 border-gray-800 shadow-2xl rotate-12 hover:rotate-0 transition-transform duration-500">
                  <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden relative">
                    <div className="absolute top-0 inset-x-0 h-6 bg-gray-100 z-20 flex justify-center">
                      <div className="w-32 h-4 bg-black rounded-b-xl"></div>
                    </div>
                    <div className="p-4 pt-12 space-y-4">
                      <div className="h-32 bg-primary-100 rounded-xl animate-pulse"></div>
                      <div className="flex gap-2">
                        <div className="h-24 w-24 bg-gray-100 rounded-xl animate-pulse"></div>
                        <div className="h-24 w-24 bg-gray-100 rounded-xl animate-pulse"></div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-100 rounded w-3/4 animate-pulse"></div>
                        <div className="h-4 bg-gray-100 rounded w-1/2 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home