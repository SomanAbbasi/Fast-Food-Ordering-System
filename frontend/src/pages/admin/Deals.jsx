import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { dealService } from '@services/dealService'
import { Plus, Edit, Trash2, X, Check, Image as ImageIcon } from 'lucide-react'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import toast from 'react-hot-toast'
import { getImageUrl, handleImageError } from '@utils/helpers'

const Deals = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDeal, setEditingDeal] = useState(null)
  const queryClient = useQueryClient()

  const { data: dealsData, isLoading } = useQuery({
    queryKey: ['admin-deals'],
    queryFn: () => dealService.getAllDeals(),
  })

  const deals = dealsData?.data || []

  const createMutation = useMutation({
    mutationFn: (data) => dealService.createDeal(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-deals'])
      setIsModalOpen(false)
      toast.success('Deal created successfully')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create deal')
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => dealService.updateDeal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-deals'])
      setIsModalOpen(false)
      setEditingDeal(null)
      toast.success('Deal updated successfully')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update deal')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => dealService.deleteDeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-deals'])
      toast.success('Deal deleted successfully')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete deal')
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    // Handle checkbox manually for FormData
    if (!formData.has('isActive')) {
      formData.append('isActive', 'false')
    } else {
      formData.set('isActive', formData.get('isActive') === 'on' ? 'true' : 'false')
    }

    if (editingDeal) {
      updateMutation.mutate({ id: editingDeal._id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const openModal = (deal = null) => {
    setEditingDeal(deal)
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Exclusive Deals</h1>
        <Button onClick={() => openModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add New Deal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {deals.map((deal) => (
          <div key={deal._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="relative h-48">
              <img 
                src={getImageUrl(deal.image, { width: 480, quality: 'auto:good' })} 
                alt={deal.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover bg-gray-100 dark:bg-gray-800"
                onError={handleImageError}
              />
              <div className="absolute top-2 right-2 flex gap-2">
                <button 
                  onClick={() => openModal(deal)}
                  className="p-2 bg-white/90 dark:bg-gray-800/90 rounded-full shadow-sm hover:bg-white dark:hover:bg-gray-700 transition-colors"
                >
                  <Edit className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>
                <button 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this deal?')) {
                      deleteMutation.mutate(deal._id)
                    }
                  }}
                  className="p-2 bg-white/90 dark:bg-gray-800/90 rounded-full shadow-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
              {!deal.isActive && (
                <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
                  <span className="px-3 py-1 bg-gray-800 text-white text-xs font-bold rounded-full">Inactive</span>
                </div>
              )}
            </div>
            
            <div className="p-4">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{deal.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{deal.description}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500">Price</span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-primary-600">Rs. {deal.discountedPrice}</span>
                    <span className="text-xs text-gray-400 line-through">Rs. {deal.originalPrice}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs text-gray-500">Priority</span>
                  <span className="font-medium text-gray-900 dark:text-white">{deal.priority}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingDeal ? 'Edit Deal' : 'Create New Deal'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <Input
                label="Title"
                name="title"
                defaultValue={editingDeal?.title}
                required
                placeholder="e.g. Family Feast Bundle"
              />
              
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <textarea
                  name="description"
                  defaultValue={editingDeal?.description}
                  rows="3"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Deal details..."
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image</label>
                <div className="flex flex-col gap-2">
                  {editingDeal?.image && (
                    <div className="w-20 h-20 rounded overflow-hidden border border-gray-200">
                      <img src={getImageUrl(editingDeal.image)} alt="Current" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="relative">
                    <input 
                      type="file" 
                      name="image"
                      accept="image/*"
                      required={!editingDeal}
                      className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-primary-50 file:text-primary-700
                        hover:file:bg-primary-100
                      "
                    />
                  </div>
                  <p className="text-xs text-gray-500">Upload a new image to replace the current one.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Original Price"
                  name="originalPrice"
                  type="number"
                  defaultValue={editingDeal?.originalPrice}
                  required
                  min="0"
                />
                <Input
                  label="Discounted Price"
                  name="discountedPrice"
                  type="number"
                  defaultValue={editingDeal?.discountedPrice}
                  required
                  min="0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Priority"
                  name="priority"
                  type="number"
                  defaultValue={editingDeal?.priority || 0}
                  min="0"
                />
                <div className="flex items-center h-full pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isActive"
                      defaultChecked={editingDeal?.isActive ?? true}
                      className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Deal</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingDeal ? 'Update Deal' : 'Create Deal'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Deals
