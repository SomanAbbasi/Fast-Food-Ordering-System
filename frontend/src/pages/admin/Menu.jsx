import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useOutletContext } from 'react-router-dom'
import { adminService } from '@services/adminService'
import { menuService } from '@services/menuService'
import { Plus, Edit, Trash2, Package, Search } from 'lucide-react'
import { formatPrice, getImageUrl } from '@utils/helpers'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import Button from '@components/ui/Button'
import Modal from '@components/ui/Modal'
import toast from 'react-hot-toast'
import AddFoodItem from './AddFoodItem'

const AdminMenu = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const { globalSearch } = useOutletContext() || {}
  const [selectedCategory, setSelectedCategory] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  // Sync local search with global search if available
  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearchQuery(globalSearch)
    }
  }, [globalSearch])

  // Reset page when search or category changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedCategory])

  // Fetch categories
  const { data: categories, isLoading: loadingCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
  })

  // Fetch menu items with pagination
  const { data: menuData, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-menu-items', searchQuery, selectedCategory, currentPage],
    queryFn: () => adminService.getAllFoodItems({
      search: searchQuery,
      // Only pass category if one is actually selected (not empty string)
      ...(selectedCategory && selectedCategory.trim() !== '' && { category: selectedCategory }),
      page: currentPage,
      limit: itemsPerPage
    }),
  })

  const handleAddItem = () => {
    setEditingItem(null)
    setIsModalOpen(true)
  }

  const handleEditItem = item => {
    setEditingItem(item)
    setIsModalOpen(true)
  }

  const handleDeleteItem = async id => {
    if (!window.confirm('Are you sure you want to delete this item?')) return

    try {
      await adminService.deleteFoodItem(id)
      toast.success('Item deleted successfully')
      refetch()
    } catch (err) {
      toast.error('Failed to delete item')
    }
  }

  if (isLoading || loadingCategories) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2 text-slate-200">Error Loading Menu</h3>
        <p className="text-slate-400">
          {error.response?.data?.message || 'Failed to load menu items'}
        </p>
      </div>
    )
  }

  const items = menuData?.data?.items || []
  const pagination = menuData?.data?.pagination || {}
  const categoriesList = Array.isArray(categories) ? categories : categories?.data || []

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Menu Management</h1>
        <Button onClick={handleAddItem} className="flex items-center gap-2">
          <Plus size={20} />
          Add New Item
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="" className="text-gray-900 dark:text-white bg-white dark:bg-gray-800">All Categories</option>
          {categoriesList.map(cat => (
            <option key={cat._id} value={cat._id} className="text-gray-900 dark:text-white bg-white dark:bg-gray-800">
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.length > 0 ? (
          items.map(item => (
          <div
            key={item._id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden group hover:shadow-md transition-shadow"
          >
            <div className="relative aspect-video bg-gray-100 dark:bg-gray-700">
              {(item.image || item.images?.[0]) ? (
                <img
                  src={getImageUrl(item.image || item.images[0])}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.style.display = 'none'
                    e.target.nextSibling.style.display = 'flex'
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 bg-gray-100 dark:bg-gray-700">
                  <Package size={32} />
                </div>
              )}
              <div className="hidden items-center justify-center h-full text-gray-400 bg-gray-100 dark:bg-gray-700 absolute inset-0">
                <Package size={32} />
              </div>
              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={() => handleEditItem(item)}
                  className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-sm hover:text-primary-500 transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDeleteItem(item._id)}
                  className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-sm hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {!item.isAvailable && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Unavailable
                  </span>
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
                  {item.name}
                </h3>
                <span className="font-bold text-primary-600">
                  {formatPrice(item.basePrice || item.price)}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                {item.description}
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs text-gray-600 dark:text-gray-300">
                  {item.category?.name || 'Uncategorized'}
                </span>
                {item.isVegetarian && (
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded text-xs">
                    Veg
                  </span>
                )}
                {item.isSpicy && (
                  <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded text-xs">
                    Spicy
                  </span>
                )}
                {item.isDeal && (
                  <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded text-xs">
                    Deal
                  </span>
                )}
              </div>
            </div>
          </div>
        ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Package size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No items found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, pagination.totalItems)} of {pagination.totalItems} items
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={!pagination.hasPrevPage}
              variant="outline"
              className="px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </Button>
            <div className="flex gap-1">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => {
                // Show first page, last page, current page, and pages around current
                if (
                  page === 1 ||
                  page === pagination.totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        page === currentPage
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {page}
                    </button>
                  )
                } else if (
                  page === currentPage - 2 ||
                  page === currentPage + 2
                ) {
                  return <span key={page} className="px-2 py-2 text-gray-400">...</span>
                }
                return null
              })}
            </div>
            <Button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={!pagination.hasNextPage}
              variant="outline"
              className="px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add/Edit Item Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title=""
        maxWidth="max-w-4xl"
      >
        <AddFoodItem 
          key={editingItem?._id || 'new'}
          initialData={editingItem}
          onClose={() => {
            setIsModalOpen(false)
            setEditingItem(null)
            refetch()
          }} 
        />
      </Modal>
    </div>
  )
}

export default AdminMenu