import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { menuService } from '@services/menuService'
import { Star, Sparkles, ArrowUp, ArrowDown, Edit2, X, Eye } from 'lucide-react'
import Button from '@components/ui/Button'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import { getImageUrl, formatPrice } from '@utils/helpers'

const FeaturedItems = () => {
  const queryClient = useQueryClient()
  const [editingItem, setEditingItem] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [viewingItem, setViewingItem] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)
  const [featuredDetails, setFeaturedDetails] = useState({
    featuredTitle: '',
    featuredSubtitle: '',
    featuredAccent: '',
    featuredOrder: 0
  })

  // Fetch all food items
  const { data: menuData, isLoading } = useQuery({
    queryKey: ['menu-items-all'],
    queryFn: () => menuService.getFoodItems({})
  })

  // Fetch featured items
  const { data: featuredData } = useQuery({
    queryKey: ['featured-items'],
    queryFn: () => menuService.getFeaturedItems()
  })

  const items = Array.isArray(menuData) ? menuData : menuData?.data?.items || menuData?.data || []
  const featuredItems = Array.isArray(featuredData) ? featuredData : featuredData?.data || []

  // Lock body scroll when modal is open
  useEffect(() => {
    if (showModal || showViewModal) {
      const scrollY = window.scrollY
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
      
      return () => {
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.width = ''
        document.body.style.overflow = ''
        window.scrollTo(0, scrollY)
      }
    }
  }, [showModal, showViewModal])

  // Toggle featured mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: ({ id, featuredDetails }) => menuService.toggleFeatured(id, featuredDetails),
    onSuccess: () => {
      queryClient.invalidateQueries(['menu-items-all'])
      queryClient.invalidateQueries(['featured-items'])
      toast.success('Featured status updated')
      setShowModal(false)
      setEditingItem(null)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update featured status')
    }
  })

  // Update featured details mutation
  const updateDetailsMutation = useMutation({
    mutationFn: ({ id, details }) => menuService.updateFeaturedDetails(id, details),
    onSuccess: () => {
      queryClient.invalidateQueries(['menu-items-all'])
      queryClient.invalidateQueries(['featured-items'])
      toast.success('Featured details updated')
      setShowModal(false)
      setEditingItem(null)
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update details')
    }
  })

  const handleToggleFeatured = (item) => {
    if (!item.isFeatured) {
      // If making featured, show modal for details
      setEditingItem(item)
      setFeaturedDetails({
        featuredTitle: item.featuredTitle || item.name,
        featuredSubtitle: item.featuredSubtitle || item.description,
        featuredAccent: item.featuredAccent || '',
        featuredOrder: item.featuredOrder || featuredItems.length
      })
      setShowModal(true)
    } else {
      // If unfeaturing, do it directly
      toggleFeaturedMutation.mutate({ 
        id: item._id, 
        featuredDetails: null 
      })
    }
  }

  const handleEditDetails = (item) => {
    setEditingItem(item)
    setFeaturedDetails({
      featuredTitle: item.featuredTitle || item.name,
      featuredSubtitle: item.featuredSubtitle || item.description,
      featuredAccent: item.featuredAccent || '',
      featuredOrder: item.featuredOrder || 0
    })
    setShowModal(true)
  }

  const handleViewDetails = (item) => {
    setViewingItem(item)
    setShowViewModal(true)
  }

  const handleSave = () => {
    if (!editingItem) return

    if (editingItem.isFeatured) {
      // Update existing featured item
      updateDetailsMutation.mutate({
        id: editingItem._id,
        details: featuredDetails
      })
    } else {
      // Make new item featured
      toggleFeaturedMutation.mutate({
        id: editingItem._id,
        featuredDetails
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text)] flex items-center gap-3">
            <Sparkles className="text-[var(--accent)]" />
            Featured Slider Items
          </h1>
          <p className="text-[var(--muted)] mt-2">
            Manage which items appear in the hero slider on the menu page
          </p>
        </div>
      </div>

      {/* Featured Items Section */}
      <div className="bg-[var(--card)] rounded-2xl border border-[color:var(--border)] p-6">
        <h2 className="text-xl font-bold text-[var(--text)] mb-4 flex items-center gap-2">
          <Star className="text-[var(--accent2)]" />
          Currently Featured ({featuredItems.length}/5)
        </h2>

        {featuredItems.length === 0 ? (
          <div className="text-center py-12 text-[var(--muted)]">
            <Sparkles size={48} className="mx-auto mb-4 opacity-50" />
            <p>No featured items yet. Select items below to add to the slider.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredItems.map((item) => (
              <div
                key={item._id}
                className="relative flex flex-col gap-3 bg-[var(--surface)] p-4 rounded-xl border border-[color:var(--border)] hover:border-[var(--accent)]/30 transition-all group"
              >
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <span className="text-xs font-semibold text-white bg-[var(--accent)] px-2 py-1 rounded-full">
                    #{item.featuredOrder}
                  </span>
                </div>
                <img
                  src={getImageUrl(item.image || item.images?.[0])}
                  alt={item.name}
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.src = 'https://via.placeholder.com/80?text=Food'
                  }}
                />
                <div className="flex-1">
                  <h3 className="font-bold text-[var(--text)] mb-1">{item.featuredTitle || item.name}</h3>
                  <p className="text-sm text-[var(--muted)] line-clamp-2">
                    {item.featuredSubtitle || item.description}
                  </p>
                  {item.featuredAccent && (
                    <p className="text-xs text-[var(--accent2)] mt-2 font-medium">{item.featuredAccent}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditDetails(item)}
                    className="flex-1"
                  >
                    <Edit2 size={14} className="mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleFeatured(item)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <X size={14} className="mr-1" />
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Items Section */}
      <div className="bg-[var(--card)] rounded-2xl border border-[color:var(--border)] p-6">
        <h2 className="text-xl font-bold text-[var(--text)] mb-4">All Menu Items</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item._id}
              className={`relative flex flex-col gap-3 p-4 rounded-xl border transition-all ${
                item.isFeatured
                  ? 'border-[var(--accent)]/50 bg-[var(--accent)]/5 shadow-sm'
                  : 'border-[color:var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/30'
              }`}
            >
              {item.isFeatured && (
                <div className="absolute top-2 right-2">
                  <Star size={16} className="text-[var(--accent)] fill-[var(--accent)]" />
                </div>
              )}
              <img
                src={getImageUrl(item.image || item.images?.[0])}
                alt={item.name}
                className="w-full h-32 object-cover rounded-lg"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = 'https://via.placeholder.com/64?text=Food'
                }}
              />
              <div className="flex-1">
                <h3 className="font-semibold text-[var(--text)] text-sm mb-1">{item.name}</h3>
                <p className="text-xs text-[var(--muted)] line-clamp-2">{item.description}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleViewDetails(item)}
                  className="flex-1"
                >
                  <Eye size={14} className="mr-1" />
                  View Details
                </Button>
                <Button
                  size="sm"
                  variant={item.isFeatured ? 'outline' : 'primary'}
                  onClick={() => handleToggleFeatured(item)}
                  disabled={!item.isFeatured && featuredItems.length >= 5}
                >
                  {item.isFeatured ? (
                    <X size={14} />
                  ) : (
                    <Star size={14} />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* View Details Modal */}
      {showViewModal && viewingItem && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowViewModal(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center p-0 sm:p-4">
            <div className="relative bg-[var(--card)] rounded-none sm:rounded-2xl border-0 sm:border border-[color:var(--border)] p-6 max-w-full sm:max-w-lg w-full shadow-2xl h-full sm:max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-[var(--text)]">
                  Item Details
                </h3>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                {/* Image */}
                <div className="w-full h-64 rounded-xl overflow-hidden bg-[var(--surface)]">
                  <img
                    src={getImageUrl(viewingItem.image || viewingItem.images?.[0])}
                    alt={viewingItem.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null
                      e.target.src = 'https://via.placeholder.com/400x300?text=Food'
                    }}
                  />
                </div>

                {/* Name & Description */}
                <div>
                  <h4 className="text-lg font-bold text-[var(--text)] mb-2">{viewingItem.name}</h4>
                  <p className="text-sm text-[var(--muted)]">{viewingItem.description}</p>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[color:var(--border)]">
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Price</p>
                    <p className="font-semibold text-[var(--text)]">{formatPrice(viewingItem.basePrice || viewingItem.price)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Category</p>
                    <p className="font-semibold text-[var(--text)] capitalize">
                      {typeof viewingItem.category === 'object' ? viewingItem.category.name : viewingItem.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Prep Time</p>
                    <p className="font-semibold text-[var(--text)]">{viewingItem.prepTime} mins</p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-1">Status</p>
                    <p className="font-semibold text-[var(--text)]">
                      {viewingItem.isAvailable ? (
                        <span className="text-green-500">Available</span>
                      ) : (
                        <span className="text-red-500">Unavailable</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Featured Status */}
                {viewingItem.isFeatured && (
                  <div className="bg-[var(--accent)]/10 border border-[var(--accent)]/30 rounded-lg p-3">
                    <p className="text-xs text-[var(--muted)] mb-2">Featured Item Details</p>
                    <div className="space-y-1">
                      <p className="text-sm text-[var(--text)]"><strong>Title:</strong> {viewingItem.featuredTitle || 'N/A'}</p>
                      <p className="text-sm text-[var(--text)]"><strong>Subtitle:</strong> {viewingItem.featuredSubtitle || 'N/A'}</p>
                      {viewingItem.featuredAccent && (
                        <p className="text-sm text-[var(--text)]"><strong>Accent:</strong> {viewingItem.featuredAccent}</p>
                      )}
                      <p className="text-sm text-[var(--text)]"><strong>Order:</strong> {viewingItem.featuredOrder}</p>
                    </div>
                  </div>
                )}

                {/* Customizations */}
                {viewingItem.customizations && viewingItem.customizations.length > 0 && (
                  <div>
                    <p className="text-xs text-[var(--muted)] mb-2">Customizations</p>
                    <div className="space-y-2">
                      {viewingItem.customizations.map((custom, idx) => (
                        <div key={idx} className="bg-[var(--surface)] rounded-lg p-2">
                          <p className="text-sm font-semibold text-[var(--text)]">{custom.name}</p>
                          {custom.options && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {custom.options.map((opt, optIdx) => (
                                <span key={optIdx} className="text-xs bg-[var(--bg)] px-2 py-1 rounded text-[var(--muted)]">
                                  {opt.label} {opt.price > 0 && `(+$${opt.price})`}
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

              <div className="mt-6">
                <Button onClick={() => setShowViewModal(false)} className="w-full">
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center p-0 sm:p-4">
            <div className="relative bg-[var(--card)] rounded-none sm:rounded-2xl border-0 sm:border border-[color:var(--border)] p-6 max-w-full sm:max-w-md w-full shadow-2xl h-full sm:h-auto overflow-y-auto custom-scrollbar">
              <h3 className="text-xl font-bold text-[var(--text)] mb-4">
                Edit Featured Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-2">
                    Slider Title
                  </label>
                  <input
                    type="text"
                    value={featuredDetails.featuredTitle}
                    onChange={(e) =>
                      setFeaturedDetails({ ...featuredDetails, featuredTitle: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-[var(--surface)] border border-[color:var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="e.g., Sandwiches That Strike"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-2">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={featuredDetails.featuredSubtitle}
                    onChange={(e) =>
                      setFeaturedDetails({ ...featuredDetails, featuredSubtitle: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-[var(--surface)] border border-[color:var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="e.g., Crispy chicken fillet and bold sauces"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-2">
                    Accent Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={featuredDetails.featuredAccent}
                    onChange={(e) =>
                      setFeaturedDetails({ ...featuredDetails, featuredAccent: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-[var(--surface)] border border-[color:var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="e.g., Grilled Chicken | Chicken Fillet"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text)] mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={featuredDetails.featuredOrder}
                    onChange={(e) =>
                      setFeaturedDetails({ ...featuredDetails, featuredOrder: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-4 py-2 bg-[var(--surface)] border border-[color:var(--border)] rounded-lg text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button onClick={handleSave} className="flex-1">
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FeaturedItems
