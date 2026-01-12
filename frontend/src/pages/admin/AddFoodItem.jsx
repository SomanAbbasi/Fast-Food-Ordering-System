import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { menuService } from '@services/menuService'
import { getImageUrl } from '@utils/helpers'
import { Upload, X, Loader2, CheckCircle, AlertCircle, Plus, Trash2 } from 'lucide-react'
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import toast from 'react-hot-toast'

const AddFoodItem = ({ onClose, initialData = null }) => {
  const queryClient = useQueryClient()
  const [imagePreview, setImagePreview] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isImageRemoved, setIsImageRemoved] = useState(false)
  const isEditing = !!initialData

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm({
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      price: initialData?.price || '',
      category: initialData?.category?._id || initialData?.category || '',
      preparationTime: initialData?.preparationTime || 15,
      isAvailable: initialData?.isAvailable ?? true,
      isVegetarian: initialData?.isVegetarian || false,
      isSpicy: initialData?.isSpicy || false,
      isDeal: initialData?.isDeal || false,
      isNewArrival: initialData?.isNewArrival || false,
      optionGroups: initialData?.optionGroups || []
    }
  })

  const { fields: groupFields, append: appendGroup, remove: removeGroup } = useFieldArray({
    control,
    name: "optionGroups"
  });

  useEffect(() => {
    register('image')
  }, [register])

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        description: initialData.description || '',
        price: initialData.price || '',
        category: initialData.category?._id || initialData.category || '',
        preparationTime: initialData.preparationTime || 15,
        isAvailable: initialData.isAvailable ?? true,
        isVegetarian: initialData.isVegetarian || false,
        isSpicy: initialData.isSpicy || false,
        isDeal: initialData.isDeal || false,
        isNewArrival: initialData.isNewArrival || false,
        optionGroups: initialData.optionGroups || []
      })
      
      if (initialData.images && initialData.images.length > 0) {
        setImagePreview(getImageUrl(initialData.images[0]))
        setIsImageRemoved(false)
      }
    }
  }, [initialData, reset])

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => menuService.getCategories(),
  })

  const categories = Array.isArray(categoriesData) ? categoriesData : categoriesData?.data || []

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB')
        return
      }
      setSelectedFile(file)
      setValue('image', file, { shouldValidate: true })
      setIsImageRemoved(false)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setSelectedFile(null)
    setValue('image', null, { shouldValidate: true })
    setImagePreview(null)
    setIsImageRemoved(true)
  }

  const handleSubmitForm = async (data) => {
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('name', data.name)
      formData.append('description', data.description)
      formData.append('price', data.price)
      formData.append('category', data.category)
      formData.append('preparationTime', data.preparationTime)
      formData.append('isAvailable', data.isAvailable)
      formData.append('isVegetarian', data.isVegetarian)
      formData.append('isSpicy', data.isSpicy)
      formData.append('isDeal', data.isDeal)
      formData.append('isNewArrival', data.isNewArrival)
      
      if (data.optionGroups && data.optionGroups.length > 0) {
        formData.append('optionGroups', JSON.stringify(data.optionGroups))
      }

      if (selectedFile) {
        formData.append('images', selectedFile)
      }

      const config = {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(percentCompleted)
        }
      }

      if (isEditing) {
        await adminService.updateFoodItem(initialData._id, formData, config)
        toast.success('Food item updated successfully')
      } else {
        await adminService.createFoodItem(formData, config)
        toast.success('Food item created successfully')
      }
      
      queryClient.invalidateQueries(['admin-food-items'])
      if (onClose) onClose()
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Failed to save food item')
    } finally {
      setIsSubmitting(false)
      setUploadProgress(0)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Food Item' : 'Add New Food Item'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {isEditing ? 'Update the details of your menu item' : 'Create a new delicious item for your menu'}
          </p>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit(handleSubmitForm)} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Input
              label="Item Name"
              placeholder="e.g. Classic Cheese Burger"
              error={errors.name?.message}
              {...register('name', { 
                required: 'Name is required',
                minLength: { value: 3, message: 'Name must be at least 3 characters' }
              })}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.category ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                } bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200`}
                {...register('category', { required: 'Category is required' })}
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price"
                type="number"
                step="0.01"
                placeholder="0.00"
                error={errors.price?.message}
                {...register('price', { 
                  required: 'Price is required',
                  min: { value: 0, message: 'Price cannot be negative' }
                })}
              />
              <Input
                label="Prep Time (mins)"
                type="number"
                placeholder="15"
                error={errors.preparationTime?.message}
                {...register('preparationTime', { 
                  required: 'Prep time is required',
                  min: { value: 1, message: 'Must be at least 1 min' }
                })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                rows={4}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                } bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none`}
                placeholder="Describe the ingredients and taste..."
                {...register('description', { 
                  required: 'Description is required',
                  maxLength: { value: 500, message: 'Max 500 characters' }
                })}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Item Image
              </label>
              <div className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
                imagePreview ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}>
                {imagePreview ? (
                  <div className="relative group">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-48 object-cover rounded-lg shadow-sm"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = 'https://placehold.co/600x400?text=Image+Error'
                        toast.error('Failed to load image')
                      }}
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="py-8">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
                      <Upload size={24} />
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Click to upload image
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PNG, JPG up to 5MB
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={handleImageChange}
                    />
                  </div>
                )}
              </div>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                    <div 
                      className="bg-primary-600 h-2.5 rounded-full transition-all duration-300" 
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 text-center">Uploading: {uploadProgress}%</p>
                </div>
              )}
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-4 border border-gray-200 dark:border-gray-700">
              <h3 className="font-medium text-gray-900 dark:text-white text-sm">Settings & Tags</h3>
              
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary-600 transition-colors">Available for Order</span>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" {...register('isAvailable')} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                </div>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-green-600 transition-colors">Vegetarian</span>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" {...register('isVegetarian')} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-500"></div>
                </div>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-red-600 transition-colors">Spicy</span>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" {...register('isSpicy')} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 dark:peer-focus:ring-red-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-red-500"></div>
                </div>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-yellow-600 transition-colors">Is Deal</span>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" {...register('isDeal')} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-300 dark:peer-focus:ring-yellow-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-yellow-500"></div>
                </div>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors">New Arrival</span>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" {...register('isNewArrival')} />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-500"></div>
                </div>
              </label>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium text-gray-900 dark:text-white">Option Groups</h3>
                <Button 
                  type="button" 
                  size="sm" 
                  variant="outline"
                  onClick={() => appendGroup({ 
                    name: 'New Group', 
                    type: 'single', 
                    required: false, 
                    options: [] 
                  })}
                >
                  <Plus size={16} className="mr-1" /> Add Group
                </Button>
              </div>

              <div className="space-y-4">
                {groupFields.map((field, index) => (
                  <OptionGroupItem 
                    key={field.id}
                    control={control}
                    register={register}
                    index={index}
                    remove={removeGroup}
                    errors={errors}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="min-w-[140px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                {isEditing ? 'Update Item' : 'Create Item'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

const OptionGroupItem = ({ control, register, index, remove, errors }) => {
  const { fields, append, remove: removeOption } = useFieldArray({
    control,
    name: `optionGroups.${index}.options`
  });

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 grid grid-cols-2 gap-3 mr-4">
          <Input 
            label="Group Name" 
            placeholder="e.g. Size, Toppings" 
            {...register(`optionGroups.${index}.name`, { required: true })}
            error={errors?.optionGroups?.[index]?.name?.message}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
            <select
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
              {...register(`optionGroups.${index}.type`)}
            >
              <option value="single">Single Choice (Radio)</option>
              <option value="multiple">Multiple Choice (Checkbox)</option>
              <option value="quantity">Quantity (Counter)</option>
            </select>
          </div>
        </div>
        <button 
          type="button" 
          onClick={() => remove(index)}
          className="text-red-500 hover:text-red-700 p-1"
        >
          <X size={20} />
        </button>
      </div>
      
      <div className="flex gap-4 mb-4 text-sm">
        <label className="flex items-center space-x-2">
          <input type="checkbox" {...register(`optionGroups.${index}.required`)} className="rounded border-gray-300" />
          <span>Required</span>
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center mb-2">
           <span className="text-xs font-semibold uppercase text-gray-500">Options</span>
           <button 
             type="button" 
             onClick={() => append({ name: '', price: 0 })}
             className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center"
           >
             <Plus size={12} className="mr-1" /> Add Option
           </button>
        </div>
        {fields.map((optField, optIndex) => (
          <div key={optField.id} className="flex gap-2 items-center">
            <input 
              {...register(`optionGroups.${index}.options.${optIndex}.name`, { required: true })}
              placeholder="Option Name"
              className="flex-1 px-3 py-1.5 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
            />
            <div className="relative w-24">
              <span className="absolute left-2 top-1.5 text-gray-500 text-sm">$</span>
              <input 
                type="number" 
                step="0.01"
                {...register(`optionGroups.${index}.options.${optIndex}.price`)}
                placeholder="0.00"
                className="w-full pl-5 px-3 py-1.5 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <button 
              type="button" 
              onClick={() => removeOption(optIndex)}
              className="text-gray-400 hover:text-red-500"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AddFoodItem
