import React, { useRef, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { menuService } from '@services/menuService'
import { useCart } from '@hooks/useCart'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import { formatPrice, getImageUrl } from '@utils/helpers'
import { Star } from 'lucide-react'
import FoodReviewsModal from '@components/menu/FoodReviewsModal'
import FoodCard from '@components/menu/FoodCard'

// Add hero slider data
const heroSlides = [
  {
    id: 'slide-1',
    title: 'Sandwiches That Strike',
    subtitle: 'Crispy chicken fillet, grilled favorites and bold sauces.',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=80',
    accent: 'Grilled Chicken | Chicken Fillet | Nashville Hot',
  },
  {
    id: 'slide-2',
    title: 'Loaded Fries Mania',
    subtitle: 'Golden fries stacked with cheese, chicken and jalapenos.',
    image:
      'https://images.unsplash.com/photo-1541599188778-6fd1c71b5f09?auto=format&fit=crop&w=1400&q=80',
    accent: 'Cheese Blast | BBQ Chicken | Jalapeno Fire',
  },
  {
    id: 'slide-3',
    title: 'Family Meals To Share',
    subtitle: 'Buckets, burgers and sides for every craving on the table.',
    image:
      'https://images.unsplash.com/photo-1608038509085-7bb9d5c0d52d?auto=format&fit=crop&w=1400&q=80',
    accent: 'Big Buckets | Sharing Platters | Party Packs',
  },
]

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('')
  const [favourites, setFavourites] = useState([])
  const { addToCart, isInCart } = useCart()
  const [activeSlide, setActiveSlide] = useState(0)
  const [reviewsModal, setReviewsModal] = useState({ isOpen: false, foodItem: null })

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
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
  })

  const {
    data: menuData,
    isLoading: loadingItems,
    error: itemsError,
  } = useQuery({
    queryKey: ['menu-items', selectedCategory, debouncedSearchQuery],
    queryFn: () =>
      menuService.getFoodItems({
        category: (selectedCategory === 'all' || selectedCategory === 'deals' || selectedCategory === 'favourites') ? undefined : selectedCategory,
        isDeal: selectedCategory === 'deals' ? true : undefined,
        search: debouncedSearchQuery || undefined,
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
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % heroSlides.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  const goToSlide = index => {
    setActiveSlide(index)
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
      return []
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
  const error = categoriesError || itemsError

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
          <h2 className="text-2xl font-bold mb-4">Error Loading Menu</h2>
          <p className="text-gray-600 dark:text-[var(--muted)]">
            {error.response?.data?.message || 'Failed to load menu items'}
          </p>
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
                  : 'bg-white dark:bg-[var(--surface)] text-gray-600 dark:text-[var(--muted)] border-gray-200 dark:border-[color:var(--border)] hover:border-primary-200 dark:hover:border-[var(--accent)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </nav>

      <section className="bg-primary-700 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/food.png')]"></div>
        
        <div className="container py-8 md:py-12 relative z-10">
          <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl bg-primary-800 border-4 border-white/10">
            <div className="relative h-[250px] md:h-[400px] lg:h-[480px]">
              {heroSlides.map((slide, index) => (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    index === activeSlide ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover transform scale-105 md:scale-100 md:translate-y-0"
                  />

                  <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />

                  <div className="absolute inset-y-0 left-0 flex items-center">
                    <div className="px-8 md:px-16 max-w-2xl space-y-4 md:space-y-6">
                      <span className="hero-chip bg-brandYellow-500 text-black font-bold shadow-lg border-none">Signature Favourites</span>
                      <h1 className="hero-heading font-display leading-tight text-white">{slide.title}</h1>
                      <p className="hero-subtitle text-lg text-gray-200 font-light">{slide.subtitle}</p>
                      <p className="text-xs md:text-sm font-bold tracking-widest text-brandYellow-400 uppercase border-l-4 border-brandYellow-500 pl-3">
                        {slide.accent}
                      </p>
                      <div className="hero-cta-group pt-2">
                        <button className="btn-brand bg-brandYellow-500 text-black hover:bg-white hover:text-primary-600 border-none font-bold px-8">Order Now</button>
                        <button className="btn-brand-outline text-white border-white hover:bg-white hover:text-black">
                          View All Deals
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div className="absolute bottom-6 inset-x-0 flex justify-center gap-3">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goToSlide(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === activeSlide ? 'bg-brandYellow-500 w-8' : 'bg-white/30 w-4 hover:bg-white/50'
                    }`}
                    aria-label={slide.title}
                  />
                ))}
              </div>
            </div>
          </div>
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

        {allCategories.map((cat, idx) => {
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
        })}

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
    </div>
  )
}

export default Menu