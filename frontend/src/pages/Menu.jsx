import React, { useRef, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { menuService } from '@services/menuService'
import { authService } from '@services/authService'
import { useCart } from '@hooks/useCart'
import { useAuth } from '@hooks/useAuth'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import OptimizedImage from '@components/ui/OptimizedImage'
import { formatPrice, getImageUrl } from '@utils/helpers'
import { Star, X, ChevronLeft, ChevronRight } from 'lucide-react'
import FoodReviewsModal from '@components/menu/FoodReviewsModal'
import FoodCard from '@components/menu/FoodCard'

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('')
  const [favourites, setFavourites] = useState([])
  const { addToCart, isInCart } = useCart()
  const { user } = useAuth()
  const [activeSlide, setActiveSlide] = useState(0)
  const [reviewsModal, setReviewsModal] = useState({ isOpen: false, foodItem: null })
  const [viewingItem, setViewingItem] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)

  const parsePrice = (value) => {
    const numeric = Number(value)
    return Number.isFinite(numeric) ? numeric : 0
  }

  const getDefaultItemPrice = (item) => {
    if (!item) return 0

    const sizePrice = item?.options?.sizes?.find((size) => size && typeof size.price !== 'undefined')
    if (sizePrice) {
      return parsePrice(sizePrice.price)
    }

    if (typeof item?.basePrice !== 'undefined') {
      return parsePrice(item.basePrice)
    }

    if (typeof item?.price !== 'undefined') {
      return parsePrice(item.price)
    }

    return 0
  }

  const handleFeaturedAddToCart = (item) => {
    if (!item) return
    const resolvedPrice = getDefaultItemPrice(item)

    // Ensure we create a clean copy of the item with the correct price structure
    const cartItem = {
      ...item,
      price: resolvedPrice,
      // If basePrice is missing or invalid, assume resolvedPrice is the base
      basePrice: (typeof item.basePrice !== 'undefined' && parsePrice(item.basePrice) > 0) 
        ? parsePrice(item.basePrice) 
        : resolvedPrice,
      // Priority: use valid finalPrice if exists, otherwise resolvedPrice
      finalPrice: (typeof item.finalPrice !== 'undefined' && parsePrice(item.finalPrice) > 0)
        ? parsePrice(item.finalPrice)
        : resolvedPrice,
    }

    addToCart(cartItem)
  }

  // Fetch featured items for slider
  const {
    data: featuredData,
    error: featuredError,
    refetch: refetchFeatured,
  } = useQuery({
    queryKey: ['featured-items'],
    queryFn: () => menuService.getFeaturedItems()
  })

  // Fetch user favorites from backend
  const { data: favoritesData } = useQuery({
    queryKey: ['user-favorites'],
    queryFn: () => authService.getFavorites(),
    enabled: !!user,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
    onError: (error) => {
      console.error('Failed to fetch favorites:', error)
    }
  })

  // Update local favorites when backend data changes
  useEffect(() => {
    if (favoritesData) {
      // Handle different response structures
      const favorites = favoritesData?.data?.favorites || favoritesData?.favorites || favoritesData?.data || []
      setFavourites(Array.isArray(favorites) ? favorites : [])
      console.log('Favorites loaded:', favorites)
    } else if (!user) {
      setFavourites([])
    }
  }, [favoritesData, user])

  const featuredItems = Array.isArray(featuredData) ? featuredData : featuredData?.data || []
  // Debounce search to avoid refetching on every keystroke (feels like a reload)
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim())
    }, 1200)
    return () => clearTimeout(t)
  }, [searchQuery])

  // Fetch categories and items from backend
  const {
    data: categoriesData,
    isLoading: loadingCategories,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
  })

  const {
    data: menuData,
    isLoading: loadingItems,
    error: itemsError,
    refetch: refetchItems,
  } = useQuery({
    queryKey: ['menu-items', selectedCategory, debouncedSearchQuery],
    queryFn: () =>
      menuService.getFoodItems({
        category: (selectedCategory === 'all' || selectedCategory === 'deals' || selectedCategory === 'favourites') ? undefined : selectedCategory,
        isDeal: selectedCategory === 'deals' ? true : undefined,
        search: debouncedSearchQuery || undefined,
        // Request all items without pagination when showing all categories
        limit: selectedCategory === 'all' ? 1000 : undefined,
        sortBy: 'name',
        sortOrder: 'asc'
      }),
  })

  // Normalized arrays for easier handling
  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.data || []
  // Harden items extraction to handle both `{ data: items }` and `{ data: { items } }` shapes
  const rawItems = menuData?.data || menuData || {}
  const items = Array.isArray(rawItems) ? rawItems : rawItems.items || []

  // Sort categories based on the backend response order
  const sortedCategories = React.useMemo(() => {
    if (!Array.isArray(categories)) return []
    return categories
  }, [categories])

  // Build map from categoryId to items
  const itemsByCategory = React.useMemo(() => {
    const map = {}
    if (Array.isArray(items)) {
      items.forEach(item => {
        // Handle both populated category object and raw ID string
        const catId = item.category?._id || item.category || 'uncategorized'
        if (!map[catId]) map[catId] = []
        map[catId].push(item)
      })
    }
    return map
  }, [items])

  const deals = React.useMemo(() => {
    if (Array.isArray(items)) {
      return items.filter(i => i.isDeal)
    }
    return []
  }, [items])

  // Category refs depend on real categories + favourites
  const dealsCategory = deals.length > 0 ? [{ _id: 'deals', name: 'Deals' }] : []
  const favouriteCategories = favourites.length > 0 ? [{ _id: 'favourites', name: 'Favourites' }] : []
  const allCategory = [{ _id: 'all', name: 'All' }]
  const baseCategories = sortedCategories.length > 0 ? sortedCategories : []
  const allCategories = [...allCategory, ...dealsCategory, ...favouriteCategories, ...baseCategories]

  const categoryRefs = useRef([])
  useEffect(() => {
    categoryRefs.current = allCategories.map((_, i) => categoryRefs.current[i] || React.createRef())
  }, [allCategories.length])

  useEffect(() => {
    if (featuredItems.length > 0) {
      const timer = setInterval(() => {
        setActiveSlide(prev => (prev + 1) % featuredItems.length)
      }, 8000)
      return () => clearInterval(timer)
    }
  }, [featuredItems.length])

  const goToSlide = index => {
    setActiveSlide(index)
  }

  const nextSlide = () => {
    setActiveSlide(prev => (prev + 1) % featuredItems.length)
  }

  const prevSlide = () => {
    setActiveSlide(prev => (prev - 1 + featuredItems.length) % featuredItems.length)
  }

  const handleCategoryPillClick = (cat, idx) => {
    if (cat._id === 'favourites') {
      setSelectedCategory('favourites')
      // Don't change URL param for favourites as it's a client-side view
      categoryRefs.current[idx]?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    if (cat._id === 'all') {
      setSelectedCategory('all')
      setSearchParams({})
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (cat._id === 'deals') {
      setSelectedCategory('deals')
      setSearchParams({ category: 'deals' })
      categoryRefs.current[idx]?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    setSelectedCategory(cat._id)
    setSearchParams({ category: cat._id })
    categoryRefs.current[idx]?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSearch = (e) => {
    // Keep this as a no-op submit handler: search is client-side and should never reload.
    e.preventDefault()
  }

  const getItemsForCategory = cat => {
    if (cat._id === 'favourites') {
      return favourites
    }

    if (cat._id === 'all') {
      // Return all items when 'All' is selected
      let allItems = Array.isArray(items) ? items : []
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        allItems = allItems.filter(item => item.name?.toLowerCase().includes(q))
      }
      return allItems
    }

    if (cat._id === 'deals') {
      return deals
    }

    const catId = cat._id
    let list = itemsByCategory[catId] || []

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      list = list.filter(item => item.name?.toLowerCase().includes(q))
    }

    return list
  }

  const handleFavourite = item => {
    setFavourites(prev => {
      if (prev.find(fav => fav._id === item._id)) {
        return prev.filter(fav => fav._id !== item._id)
      }
      return [...prev, item]
    })
  }

  const isLoading = loadingCategories || loadingItems
  const error = featuredError || categoriesError || itemsError

  const isTemporaryServiceError = (queryError) => {
    const status = queryError?.response?.status
    const code = queryError?.code
    const message = String(queryError?.message || '').toLowerCase()

    if ([502, 503, 504].includes(status)) return true
    if (code === 'ERR_NETWORK' || code === 'ECONNABORTED') return true
    return message.includes('network error') || message.includes('timeout')
  }

  const temporaryOutage = isTemporaryServiceError(error)

  const handleRetry = () => {
    refetchFeatured()
    refetchCategories()
    refetchItems()
  }

  if (isLoading && !items?.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">
            {temporaryOutage ? 'Service Temporarily Unavailable' : 'Error Loading Menu'}
          </h2>
          <p className="text-gray-600 dark:text-[var(--muted)] mb-5">
            {temporaryOutage
              ? 'The server is restarting or reconnecting to the database. Please try again in a few seconds.'
              : (error.response?.data?.message || 'Failed to load menu items')}
          </p>
          <Button onClick={handleRetry}>Try Again</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-warm-50 dark:bg-[var(--bg)] font-sans transition-colors duration-300">
      {/* Top category pills */}
      <nav className="sticky top-20 z-40 py-4 bg-white/80 dark:bg-[#1a1a1a]/95 backdrop-blur-md border-b border-gray-200 dark:border-[color:var(--border)] transition-all duration-300">
        <div className="container flex flex-nowrap gap-3 overflow-x-auto scrollbar-hide justify-start md:justify-center px-4">
          {allCategories.map((cat, idx) => (
            <button
              key={cat._id}
              onClick={() => handleCategoryPillClick(cat, idx)}
              className={`pill-category whitespace-nowrap ${
                (selectedCategory === cat._id || (idx === 0 && cat._id === 'favourites'))
                  ? 'pill-category-active'
                  : 'bg-white dark:bg-[var(--surface)] text-gray-900 dark:text-gray-200 border-gray-200 dark:border-[color:var(--border)] hover:border-primary-200 dark:hover:border-[var(--accent)] hover:text-gray-950 dark:hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </nav>

      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 dark:from-[var(--bg)] dark:via-[#0a0a0a] dark:to-[var(--surface)] relative overflow-hidden transition-colors duration-300">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 dark:opacity-5 bg-[url('https://www.transparenttextures.com/patterns/food.png')]"></div>
        
        <div className="container py-8 md:py-12 relative z-10">
          {featuredItems.length > 0 ? (
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl bg-white/5 dark:bg-black/20 backdrop-blur-sm border border-white/20 dark:border-[color:var(--border)]">
              <div className="relative h-[280px] md:h-[420px] lg:h-[500px]">
                {featuredItems.map((item, index) => {
                  const defaultPrice = getDefaultItemPrice(item)
                  return (
                    <div
                      key={item._id}
                      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                        index === activeSlide ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <img
                        src={getImageUrl(item.image || item.images?.[0], {
                          width: 1600,
                          height: 900,
                          crop: 'fill',
                          gravity: 'auto',
                          quality: 'auto:eco',
                          flags: ['progressive'],
                        })}
                        alt={item.featuredTitle || item.name}
                        width={1600}
                        height={900}
                        loading={index === activeSlide ? 'eager' : 'lazy'}
                        decoding="async"
                        fetchpriority={index === activeSlide ? 'high' : 'low'}
                        sizes="100vw"
                        className="w-full h-full object-cover object-center"
                        style={{ objectPosition: 'center' }}
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600"%3E%3Crect fill="%23ddd" width="800" height="600"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="40" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
                        }}
                      />

                      <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/70 to-transparent dark:from-black/98 dark:via-black/85" />

                      <div className="absolute inset-y-0 left-0 flex items-center justify-center md:justify-start w-full text-center md:text-left">
                        <div className="px-6 md:px-12 lg:px-16 max-w-3xl space-y-3 md:space-y-5">
                          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight text-white drop-shadow-2xl">
                            {item.featuredTitle || item.name}
                          </h1>
                          <p className="text-base md:text-lg lg:text-xl text-gray-100 dark:text-gray-200 font-normal leading-relaxed max-w-xl mx-auto md:mx-0">
                            {item.featuredSubtitle || item.description}
                          </p>
                          {item.featuredAccent && (
                            <div className="flex items-center justify-center md:justify-start gap-2 text-xs md:text-sm">
                              <div className="w-1 h-8 bg-gradient-to-b from-[var(--accent)] to-[var(--accent2)] rounded-full"></div>
                              <p className="font-semibold tracking-wide text-gray-200 dark:text-gray-300 uppercase">
                                {item.featuredAccent}
                              </p>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 md:gap-4 pt-2">
                            <button 
                              onClick={() => handleFeaturedAddToCart(item)}
                              className="group relative px-6 md:px-8 py-3 md:py-3.5 rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] text-white font-bold text-sm md:text-base shadow-xl shadow-[var(--accent-glow)] hover:shadow-2xl hover:shadow-[var(--accent-glow)] hover:scale-105 transition-all duration-300 border border-white/20"
                            >
                              <span className="flex items-center gap-2">
                                Order Now
                                <span className="text-white/90">•</span>
                                {formatPrice(defaultPrice)}
                              </span>
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation()
                                setViewingItem(item)
                                setShowViewModal(true)
                              }}
                              className="px-6 md:px-8 py-3 md:py-3.5 rounded-xl bg-white/10 dark:bg-white/5 backdrop-blur-md text-white font-semibold text-sm md:text-base border-2 border-white/30 dark:border-white/20 hover:bg-white/20 dark:hover:bg-white/10 hover:border-white/50 dark:hover:border-white/30 transition-all duration-300"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
                
                {/* Navigation Arrows */}
                {featuredItems.length > 1 && (
                  <>
                    <button
                      onClick={prevSlide}
                      className="absolute right-16 md:right-20 top-6 md:top-8 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/10 dark:bg-white/5 backdrop-blur-md border-2 border-white/30 dark:border-white/20 flex items-center justify-center text-white hover:bg-white/20 dark:hover:bg-white/10 hover:border-white/50 dark:hover:border-white/30 hover:scale-110 transition-all duration-300 group shadow-xl"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <button
                      onClick={nextSlide}
                      className="absolute right-4 md:right-6 top-6 md:top-8 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/10 dark:bg-white/5 backdrop-blur-md border-2 border-white/30 dark:border-white/20 flex items-center justify-center text-white hover:bg-white/20 dark:hover:bg-white/10 hover:border-white/50 dark:hover:border-white/30 hover:scale-110 transition-all duration-300 group shadow-xl"
                      aria-label="Next slide"
                    >
                      <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </>
                )}

                <div className="absolute bottom-6 md:bottom-8 inset-x-0 flex justify-center gap-2">
                  {featuredItems.map((item, index) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => goToSlide(index)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        index === activeSlide
                          ? 'bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] w-10 shadow-lg shadow-[var(--accent-glow)]'
                          : 'bg-white/40 dark:bg-white/20 w-4 hover:bg-white/60 dark:hover:bg-white/30 hover:w-6'
                      }`}
                      aria-label={item.featuredTitle || item.name}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white/5 dark:bg-black/20 backdrop-blur-sm rounded-[2rem] border border-white/20 dark:border-[color:var(--border)]">
              <h2 className="text-3xl font-bold text-white mb-4">Welcome to Our Menu</h2>
              <p className="text-gray-200 dark:text-gray-300 text-lg">Browse our delicious selection below</p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white dark:bg-[var(--bg)] border-b border-gray-100 dark:border-[color:var(--border)] sticky top-[136px] z-30 shadow-sm">
        <div className="container py-4 flex justify-center px-4">
          <form onSubmit={handleSearch} className="w-full max-w-3xl">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-[var(--muted)] text-lg group-focus-within:text-[var(--accent)] transition-colors">
                  🔍
                </span>
              </div>
              <input
                type="text"
                placeholder="Search for your favorite food..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-12 py-4 bg-gray-50 dark:bg-[var(--bg)] border-2 border-gray-200 dark:border-[color:var(--border)] rounded-full text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent-glow)] transition-all duration-300 shadow-sm hover:shadow-md"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                >
                  <span className="bg-gray-200 dark:bg-[var(--surface)] rounded-full p-1 w-6 h-6 flex items-center justify-center text-xs">✕</span>
                </button>
              )}
            </div>
            {debouncedSearchQuery && (
              <div className="mt-2 text-xs text-[var(--muted)] px-4 animate-fade-in">
                Showing results for: <span className="text-[var(--accent)] font-medium">{debouncedSearchQuery}</span>
              </div>
            )}
          </form>
        </div>
      </section>

      <main className="container py-16">
        {selectedCategory === 'favourites' && favourites.length > 0 && (
          <section ref={categoryRefs.current[allCategories.findIndex(c => c._id === 'favourites')]} className="mb-20 scroll-mt-40">
            <div className="flex flex-col gap-3 mb-10 border-l-4 border-primary-500 pl-6">
              <h2 className="text-4xl font-bold text-gray-900 dark:text-[var(--text)] font-display tracking-tight">
                Favourites
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 lg:gap-10">
              {favourites.map(item => (
                <FoodCard key={item._id} item={item} />
              ))}
            </div>
          </section>
        )}

        {selectedCategory === 'all' ? (
          // Show all categories with their items when 'All' is selected
          <>
            {/* Show Deals first if they exist */}
            {deals.length > 0 && (
              <section className="mb-20 scroll-mt-40">
                <div className="flex flex-col gap-3 mb-10 border-l-4 border-primary-500 pl-6">
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-[var(--text)] font-display tracking-tight">
                    Deals
                  </h2>
                  <p className="text-gray-500 dark:text-[var(--muted)] text-lg max-w-2xl">
                    Special deals and offers
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 lg:gap-10">
                  {deals.map(item => (
                    <FoodCard key={item._id} item={item} />
                  ))}
                </div>
              </section>
            )}
            
            {/* Show all other categories in order */}
            {sortedCategories.map((cat, idx) => {
              const catItems = itemsByCategory[cat._id] || []
              // Skip categories with no items
              if (catItems.length === 0) return null
              
              return (
                <section key={cat._id} className="mb-20 scroll-mt-40">
                  <div className="flex flex-col gap-3 mb-10 border-l-4 border-primary-500 pl-6">
                    <h2 className="text-4xl font-bold text-gray-900 dark:text-[var(--text)] font-display tracking-tight">
                      {cat.name}
                    </h2>
                    {cat.description && (
                      <p className="text-gray-500 dark:text-[var(--muted)] text-lg max-w-2xl">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 lg:gap-10">
                    {catItems.map(item => (
                      <FoodCard key={item._id} item={item} />
                    ))}
                  </div>
                </section>
              )
            })}
          </>
        ) : (
          allCategories.map((cat, idx) => {
            if (cat._id === 'all') return null
            if (selectedCategory !== 'all' && selectedCategory !== 'favourites' && selectedCategory !== 'deals' && cat._id !== selectedCategory) return null
            if (selectedCategory === 'favourites' && cat._id !== 'favourites') return null
            if (selectedCategory === 'deals' && cat._id !== 'deals') return null

            const catItems = getItemsForCategory(cat) || []
            if (!catItems.length) return null

            return (
              <section key={cat._id} ref={categoryRefs.current[idx]} className="mb-20 scroll-mt-40">
                <div className="flex flex-col gap-3 mb-10 border-l-4 border-primary-500 pl-6">
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-[var(--text)] font-display tracking-tight">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-gray-500 dark:text-[var(--muted)] text-lg max-w-2xl">
                      {cat.description}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 lg:gap-10">
                  {catItems.map(item => (
                    <FoodCard key={item._id} item={item} />
                  ))}
                </div>
              </section>
            )
          })
        )}

        {!isLoading && Array.isArray(items) && items.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg font-medium">No menu items available yet.</p>
            <p className="text-sm mt-2">Please check back later or contact the administrator.</p>
          </div>
        )}
      </main>

      <FoodReviewsModal 
        isOpen={reviewsModal.isOpen} 
        onClose={() => setReviewsModal({ isOpen: false, foodItem: null })} 
        foodItem={reviewsModal.foodItem} 
      />

      {/* View Details Modal */}
      {showViewModal && viewingItem && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
            onClick={() => setShowViewModal(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-4 pointer-events-none">
            <div className="bg-[var(--card)] dark:bg-[#1a1a1a] rounded-2xl border border-[color:var(--border)] p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto pointer-events-auto relative">
              <button
                onClick={() => setShowViewModal(false)}
                className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--text)] transition-colors z-10 bg-[var(--surface)] hover:bg-[var(--border)] rounded-full p-2"
              >
                <X size={20} />
              </button>

              <div className="pr-10">
                <h3 className="text-xl font-bold text-[var(--text)] mb-4">
                  Item Details
                </h3>
              </div>
              
              <div className="space-y-4">
                {/* Image */}
                <div className="w-full h-64 rounded-xl overflow-hidden bg-[var(--surface)]">
                  <OptimizedImage
                    src={getImageUrl(viewingItem.image || viewingItem.images?.[0], {
                      width: 800,
                      height: 600,
                      crop: 'fill',
                      gravity: 'auto',
                      quality: 'auto:good',
                    })}
                    alt={viewingItem.name}
                    width={800}
                    height={600}
                    sizes="(min-width: 768px) 500px, 90vw"
                    className="w-full h-full"
                    containerClassName="w-full h-full"
                    objectFit="cover"
                    fallback="Food"
                  />
                </div>

                {/* Name & Description */}
                <div>
                  <h4 className="text-lg font-bold text-[var(--text)] mb-2">{viewingItem.name}</h4>
                  <p className="text-sm text-[var(--muted)]">{viewingItem.description}</p>
                </div>

                {/* Price & Category */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[color:var(--border)]">
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Price</p>
                    <p className="font-semibold text-[var(--text)] text-lg">
                      {(() => {
                        let displayPrice = viewingItem.basePrice ?? viewingItem.price ?? 0;
                        if (viewingItem.options?.sizes?.length > 0) {
                            const firstSize = viewingItem.options.sizes[0];
                            if (firstSize && typeof firstSize.price === 'number') {
                                displayPrice = firstSize.price;
                            }
                        }
                        return formatPrice(displayPrice);
                      })()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Category</p>
                    <p className="font-semibold text-[var(--text)] capitalize">{viewingItem.category?.name || viewingItem.category}</p>
                  </div>
                  {viewingItem.prepTime && (
                    <div>
                      <p className="text-xs text-[var(--muted)] mb-1">Prep Time</p>
                      <p className="font-semibold text-[var(--text)]">{viewingItem.prepTime} mins</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Status</p>
                    <p className="font-semibold text-[var(--text)]">
                      {viewingItem.isAvailable !== false ? (
                        <span className="text-green-500">Available</span>
                      ) : (
                        <span className="text-red-500">Unavailable</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Customizations */}
                {viewingItem.customizations && viewingItem.customizations.length > 0 && (
                  <div className="border-t border-[color:var(--border)] pt-4">
                    <p className="text-sm font-semibold text-[var(--text)] mb-3">Available Customizations</p>
                    <div className="space-y-2">
                      {viewingItem.customizations.map((custom, idx) => (
                        <div key={idx} className="bg-[var(--surface)] rounded-lg p-3">
                          <p className="text-sm font-semibold text-[var(--text)] mb-2">{custom.name}</p>
                          {custom.options && custom.options.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {custom.options.map((opt, optIdx) => (
                                <span key={optIdx} className="text-xs bg-[var(--bg)] px-3 py-1.5 rounded-full text-[var(--muted)] border border-[color:var(--border)]">
                                  {opt.label} {opt.price > 0 && `(+${formatPrice(opt.price)})`}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-[color:var(--border)]">
                <Button 
                  onClick={() => setShowViewModal(false)} 
                  variant="outline"
                  className="flex-1"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    addToCart(viewingItem)
                    setShowViewModal(false)
                  }}
                  className="flex-1"
                >
                  Add to Cart • {formatPrice(viewingItem.basePrice || viewingItem.price)}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Menu