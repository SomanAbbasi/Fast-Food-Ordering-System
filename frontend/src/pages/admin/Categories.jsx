import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useOutletContext } from 'react-router-dom'
import { adminService } from '@services/adminService'
import { menuService } from '@services/menuService'
import { Plus, Edit, Trash2, Folder, Search } from 'lucide-react'
import { getImageUrl } from '@utils/helpers'
import Button from '@components/ui/Button'
import Modal from '@components/ui/Modal'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminCategories = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const { globalSearch } = useOutletContext() || {}
  const [formValues, setFormValues] = useState({
    name: '',
    description: '',
    sortOrder: 0,
    isActive: true,
  })
  const [imageFile, setImageFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Fetch categories
  const { data: categories, isLoading, error, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
  })

  const filteredCategories = (Array.isArray(categories) ? categories : categories?.data || [])
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .filter(category => {
    const search = (globalSearch || '').toLowerCase()
    return (
      category.name.toLowerCase().includes(search) ||
      (category.description && category.description.toLowerCase().includes(search))
    )
  })

  const openForEdit = (category) => {
    setEditingCategory(category)
    setFormValues({
      name: category.name || '',
      description: category.description || '',
      sortOrder: category.sortOrder || 0,
      isActive: category.isActive !== false,
    })
    setImageFile(null)
    setUploadProgress(0)
    setIsModalOpen(true)
  }

  const openForCreate = () => {
    setEditingCategory(null)
    setFormValues({ name: '', description: '', sortOrder: 0, isActive: true })
    setImageFile(null)
    setUploadProgress(0)
    setIsModalOpen(true)
  }

  const handleDelete = async (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await adminService.deleteCategory(categoryId)
        toast.success('Category deleted successfully')
        refetch()
        // Invalidate public categories query
        queryClient.invalidateQueries(['categories'])
      } catch (error) {
        toast.error('Failed to delete category')
      }
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    setImageFile(file || null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formValues.name) {
      toast.error('Category name is required')
      return
    }

    setIsSubmitting(true)
    setUploadProgress(0)
    
    try {
      const formData = new FormData()
      formData.append('name', formValues.name)
      if (formValues.description) formData.append('description', formValues.description)
      if (formValues.sortOrder !== undefined && formValues.sortOrder !== null) {
        formData.append('sortOrder', formValues.sortOrder)
      }
      formData.append('isActive', formValues.isActive)
      
      if (imageFile) {
        formData.append('image', imageFile)
      }

      const config = {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(percentCompleted)
        },
        headers: {
          'Content-Type': undefined
        }
      }

      if (editingCategory) {
        await adminService.updateCategory(editingCategory._id, formData, config)
        toast.success('Category updated successfully')
      } else {
        await adminService.createCategory(formData, config)
        toast.success('Category created successfully')
      }
      
      // Close modal and refresh data
      setIsModalOpen(false)
      refetch()
      // Invalidate public categories query
      queryClient.invalidateQueries(['categories'])
    } catch (error) {
      console.error('Category save error:', error)
      toast.error(error.response?.data?.message || 'Failed to save category')
    } finally {
      setIsSubmitting(false)
      setUploadProgress(0)
    }
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold mb-2 text-slate-200">Error Loading Categories</h3>
        <p className="text-slate-400">
          {error.response?.data?.message || 'Failed to load categories'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Manage Categories</h2>
        <Button onClick={openForCreate} className="bg-primary-600 hover:bg-primary-500 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories?.map((category) => (
          <div 
            key={category._id} 
            className="group bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800/60 rounded-xl p-6 backdrop-blur-sm hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-all duration-300 shadow-sm dark:shadow-none"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gray-100 dark:bg-slate-800/80 rounded-lg flex items-center justify-center border border-gray-200 dark:border-slate-700/50 group-hover:border-primary-500/30 group-hover:bg-primary-500/10 transition-colors overflow-hidden">
                {category.image ? (
                  <img 
                    src={getImageUrl(category.image)} 
                    alt={category.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'block'
                    }}
                  />
                ) : null}
                <Folder className={`w-6 h-6 text-gray-400 dark:text-slate-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors ${category.image ? 'hidden' : ''}`} />
              </div>
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openForEdit(category)}
                  className="p-2 text-gray-400 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(category._id)}
                  className="p-2 text-gray-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-slate-200">{category.name}</h3>
            <p className="text-gray-500 dark:text-slate-400 text-sm mb-4 line-clamp-2 h-10">
              {category.description || 'No description available'}
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-slate-800/60">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                  category.isActive
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    : 'bg-gray-100 dark:bg-slate-700/30 text-gray-500 dark:text-slate-400 border-gray-200 dark:border-slate-600/30'
                }`}
              >
                {category.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className="text-xs text-gray-500 dark:text-slate-500 font-medium">
                Order: {category.sortOrder || 0}
              </span>
            </div>
          </div>
        ))}
        
        {filteredCategories?.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white dark:bg-slate-900/30 rounded-xl border border-gray-200 dark:border-slate-800/50 border-dashed">
            <Folder className="w-12 h-12 text-gray-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-slate-300">No categories found</h3>
            <p className="text-gray-500 dark:text-slate-500 text-sm">
              {globalSearch ? `No results for "${globalSearch}"` : 'Get started by creating a new category'}
            </p>
          </div>
        )}
      </div>

      {/* Add/Edit Category Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="max-w-md">
        <div className="p-6 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-200">
          <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-slate-100">
            {editingCategory ? 'Edit Category' : 'Add New Category'}
          </h3>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400 mb-1">Name</label>
              <input
                type="text"
                name="name"
                placeholder="Category Name"
                value={formValues.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400 mb-1">Description</label>
              <textarea
                name="description"
                placeholder="Description (optional)"
                value={formValues.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 min-h-[100px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-400 mb-1">Sort Order</label>
                <input
                  type="number"
                  name="sortOrder"
                  placeholder="0"
                  value={formValues.sortOrder}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50"
                />
              </div>
              <div className="flex items-center pt-6">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formValues.isActive}
                    onChange={handleInputChange}
                    className="w-5 h-5 rounded border-gray-300 dark:border-slate-600 text-primary-600 focus:ring-primary-500 bg-white dark:bg-slate-800"
                  />
                  <span className="text-gray-700 dark:text-slate-300">Active Status</span>
                </label>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-400 mb-1">Cover Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full text-sm text-gray-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/10 file:text-primary-600 dark:file:text-primary-400 hover:file:bg-primary-500/20"
              />
            </div>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mt-4">
                <div
                  className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
                <p className="text-xs text-center mt-1 text-gray-500 dark:text-gray-400">
                  Uploading: {uploadProgress}%
                </p>
              </div>
            )}

            <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-200 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-primary-600 hover:bg-primary-500 text-white"
              >
                {isSubmitting ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  )
}

export default AdminCategories