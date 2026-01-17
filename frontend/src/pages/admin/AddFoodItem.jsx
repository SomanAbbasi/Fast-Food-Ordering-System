import { useState, useEffect } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form' // Added Controller
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@services/adminService'
import { menuService } from '@services/menuService'
import { getImageUrl } from '@utils/helpers'
import { Upload, X, Loader2, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react' // Added Icons
import Button from '@components/ui/Button'
import Input from '@components/ui/Input'
import toast from 'react-hot-toast'

const AddFoodItem = ({ onClose, initialData = null }) => {
  const queryClient = useQueryClient()

  const isEditing = !!initialData

  const [imagePreview, setImagePreview] = useState(
    initialData?.image
      ? getImageUrl(initialData.image)
      : (initialData?.images?.[0] ? getImageUrl(initialData.images[0]) : null)
  )
  const [selectedFile, setSelectedFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isImageRemoved, setIsImageRemoved] = useState(false)
  const [activeSection, setActiveSection] = useState('sizes')

    // Fetch categories using React Query
    const {
        data: categories = [],
        isLoading: isLoadingCategories,
        isFetching: isFetchingCategories,
        isError: isCategoriesError,
        error: categoriesError,
    } = useQuery({
        queryKey: ['categories'],
        queryFn: () => menuService.getCategories(),
        // IMPORTANT: placeholderData does NOT mark the query as "fresh".
        // Combined with refetchOnMount: 'always', this fixes the case where
        // an earlier cached empty array (with long staleTime) blocks fetching.
        placeholderData: [],
        refetchOnMount: 'always',
    })

    useEffect(() => {
        if (!isCategoriesError) return
        console.error('Failed to load categories', categoriesError)
        toast.error('Failed to load categories')
    }, [isCategoriesError, categoriesError])

  // Form setup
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
      basePrice: (initialData?.basePrice ?? initialData?.price ?? ''),
      category: initialData?.category?._id || initialData?.category || '',
      prepTime: initialData?.prepTime ?? 15,
      options: {
        sizes: initialData?.options?.sizes || [],
        flavors: initialData?.options?.flavors || [],
        radioGroups: initialData?.options?.radioGroups || [],
        addons: initialData?.options?.addons || [],
        drinks: initialData?.options?.drinks || []
      }
    }
  })

  // IMPORTANT: when editing, reset the form when `initialData` changes.
  // Without this, the modal can open with blank fields because RHF keeps the previous defaultValues.
  useEffect(() => {
    if (!initialData) return

    reset({
      name: initialData?.name || '',
      description: initialData?.description || '',
      basePrice: (initialData?.basePrice ?? initialData?.price ?? ''),
      category: initialData?.category?._id || initialData?.category || '',
      prepTime: initialData?.prepTime ?? 15,
      options: {
        sizes: initialData?.options?.sizes || [],
        flavors: initialData?.options?.flavors || [],
        radioGroups: initialData?.options?.radioGroups || [],
        addons: initialData?.options?.addons || [],
        drinks: initialData?.options?.drinks || []
      }
    })

    // restore existing image preview (unless user removed it)
    if (!isImageRemoved) {
      const existingImg =
        initialData?.image
          ? getImageUrl(initialData.image)
          : (initialData?.images?.[0] ? getImageUrl(initialData.images[0]) : null)
      setImagePreview(existingImg)
    }

    // clear any newly selected file when switching items
    setSelectedFile(null)
    setIsImageRemoved(false)
  }, [initialData, reset])

  // Field Arrays for Dynamic Sections
  const { fields: sizeFields, append: appendSize, remove: removeSize } = useFieldArray({
    control,
    name: "options.sizes"
  });

  const { fields: flavorFields, append: appendFlavor, remove: removeFlavor } = useFieldArray({
    control,
    name: "options.flavors"
  });

  const { fields: radioGroupFields, append: appendRadioGroup, remove: removeRadioGroup } = useFieldArray({
    control,
    name: "options.radioGroups"
  });

  const { fields: addonFields, append: appendAddon, remove: removeAddon } = useFieldArray({
    control,
    name: "options.addons"
  });

  const { fields: drinkFields, append: appendDrink, remove: removeDrink } = useFieldArray({
    control,
    name: "options.drinks"
  });

  // Image handling
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const removeImage = (e) => {
    e.stopPropagation();
    setImagePreview(null);
    setSelectedFile(null);
    setIsImageRemoved(true); // Track removal if needed for backend handling
  }

  const onSubmit = async (data) => {
      setIsSubmitting(true)
      setUploadProgress(0)
      
      try {
        // Create FormData for file upload + JSON data
        const formData = new FormData();
        
        // Append all text fields
        formData.append('name', data.name);
        formData.append('description', data.description);
        formData.append('basePrice', data.basePrice);
        formData.append('category', data.category); // Changed from categoryId to category
        formData.append('prepTime', data.prepTime);
        
        // Serialize nested objects (options)
        formData.append('options', JSON.stringify(data.options));

        // Append image if selected
        if (selectedFile) {
          formData.append('images', selectedFile); 
          // Note: Backend expects 'images' (plural) from multer array config but saves to 'image' (singular)
        }

        let response;
        const config = {
           headers: { 'Content-Type': 'multipart/form-data' },
           onUploadProgress: (progressEvent) => {
             const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
             setUploadProgress(progress);
           }
        };

        if (isEditing) {
          response = await adminService.updateFoodItem(initialData._id, formData, config);
          toast.success("Food Item updated successfully!");
        } else {
          response = await adminService.createFoodItem(formData, config);
          toast.success("Food Item added successfully!");
        }

        // Invalidate queries to refresh data
        queryClient.invalidateQueries(['menu'])
        queryClient.invalidateQueries(['foodItems'])
        
        if(onClose) onClose();
        
      } catch (error) {
        console.error("Submission Error:", error);
        toast.error(error.response?.data?.message || "Failed to save food item");
      } finally {
        setIsSubmitting(false);
        setUploadProgress(0);
      }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col relative">
        
        {/* Fixed Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Food Item' : 'Add New Food Item'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5" style={{ scrollbarWidth: 'thin' }}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Basic Info Section - Compact Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Left Column - Text Inputs */}
              <div className="lg:col-span-2 space-y-3.5">
                <Input
                  label="Item Name"
                  {...register('name', { required: 'Name is required' })}
                  error={errors.name?.message}
                />
                
                <div>
                  <div className='flex justify-between items-center mb-1.5'>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Category
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <select
                      {...register('category', { required: 'Category is required' })}
                      className="flex-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="">{(isLoadingCategories || isFetchingCategories) ? "Loading..." : "Select Category"}</option>
                      {!isLoadingCategories && Array.isArray(categories) && categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => queryClient.invalidateQueries(['categories'])}
                      title="Refresh Categories"
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                    >
                      <ArrowUp className="w-4 h-4 rotate-45" /> 
                    </button>
                  </div>
                  {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <Input
                    label="Base Price (Rs)"
                    type="number"
                    step="0.01"
                    {...register('basePrice', { required: 'Price is required', min: 0 })}
                    error={errors.basePrice?.message}
                  />
                  <Input
                    label="Prep Time (mins)"
                    type="number"
                    {...register('prepTime', { required: 'Time is required', min: 0 })}
                    error={errors.prepTime?.message}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    {...register('description')}
                    rows={3}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                    placeholder="Brief description of the item..."
                  />
                </div>
              </div>

              {/* Right Column - Image Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Item Image
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 transition-colors relative overflow-hidden aspect-square">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {imagePreview ? (
                    <div className="relative w-full h-full">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 shadow-lg z-20"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                      <Upload className="w-10 h-10 mb-2" />
                      <p className="text-xs text-center px-2">Click or drag image</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <hr className="border-gray-200 dark:border-gray-700 my-4" />

            {/* Dynamic Sections Builder */}
            <div>
              <h3 className="text-base font-semibold mb-3 text-gray-800 dark:text-white">Customization Options</h3>
              
              {/* Tabs */}
              <div className="flex space-x-2 mb-3 overflow-x-auto pb-1" style={{ scrollbarWidth: 'thin' }}>
                {['sizes', 'flavors', 'radioGroups', 'addons', 'drinks'].map((section) => (
                  <button
                    key={section}
                    type="button"
                    onClick={() => setActiveSection(section)}
                    className={`px-3.5 py-1.5 rounded-md text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                      activeSection === section
                        ? 'bg-accent text-white shadow-sm'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {section.replace(/([A-Z])/g, ' $1').trim()}
                  </button>
                ))}
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg border border-gray-200 dark:border-gray-700 max-h-[280px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                    
                    {/* Sizes Section */}
                    {activeSection === 'sizes' && (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-medium">Size Variants</h4>
                                <Button size="sm" type="button" onClick={() => appendSize({ name: '', price: 0 })}>
                                    <Plus size={16} className="mr-1" /> Add Size
                                </Button>
                            </div>
                            {sizeFields.map((field, index) => (
                                <div key={field.id} className="flex gap-2 items-start">
                                    <Input
                                        placeholder="Size Name (e.g. Small)"
                                        {...register(`options.sizes.${index}.name`, { required: true })}
                                        containerClassName="flex-1"
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Price (Rs)"
                                        {...register(`options.sizes.${index}.price`, { required: true })}
                                        containerClassName="w-24"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeSize(index)}
                                        className="mt-1 p-2 text-red-500 hover:bg-red-50 rounded-md"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                            {sizeFields.length === 0 && <p className="text-sm text-gray-500 italic text-center py-4">No sizes added yet.</p>}
                        </div>
                    )}

                    {/* Flavors Section */}
                    {activeSection === 'flavors' && (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-medium">Flavors (Dropdown)</h4>
                                <Button size="sm" type="button" onClick={() => appendFlavor({ name: '' })}>
                                    <Plus size={16} className="mr-1" /> Add Flavor
                                </Button>
                            </div>
                            {flavorFields.map((field, index) => (
                                <div key={field.id} className="flex gap-2 items-start">
                                    <Input
                                        placeholder="Flavor Name (e.g. Chicken Tikka)"
                                        {...register(`options.flavors.${index}.name`, { required: true })}
                                        containerClassName="flex-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeFlavor(index)}
                                        className="mt-1 p-2 text-red-500 hover:bg-red-50 rounded-md"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                            {flavorFields.length === 0 && <p className="text-sm text-gray-500 italic text-center py-4">No flavors added yet.</p>}
                        </div>
                    )}

                    {/* Radio Groups Section */}
                    {activeSection === 'radioGroups' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-medium">Radio Groups (e.g. Crust)</h4>
                                <Button size="sm" type="button" onClick={() => appendRadioGroup({ name: '', choices: [{ name: '', price: 0 }] })}>
                                    <Plus size={16} className="mr-1" /> Add Group
                                </Button>
                            </div>
                            
                            {radioGroupFields.map((field, index) => (
                                <div key={field.id} className="border border-gray-200 dark:border-gray-600 rounded-md p-3 bg-white dark:bg-gray-800">
                                    <div className="flex justify-between items-start mb-2">
                                        <Input
                                            placeholder="Group Name (e.g. Choose Crust)"
                                            {...register(`options.radioGroups.${index}.name`, { required: true })}
                                            containerClassName="flex-1 mr-2"
                                            className="font-semibold"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeRadioGroup(index)}
                                            className="text-red-500 p-1 hover:bg-red-50 rounded"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    
                                    {/* Nested Choices for Radio Group */}
                                    <RadioChoices 
                                        control={control} 
                                        nestIndex={index} 
                                        register={register} 
                                    />
                                </div>
                            ))}
                            {radioGroupFields.length === 0 && <p className="text-sm text-gray-500 italic text-center py-4">No radio groups added yet.</p>}
                        </div>
                    )}

                    {/* Addons Section */}
                    {activeSection === 'addons' && (
                        <div className="space-y-3">
                             <div className="flex justify-between items-center mb-2">
                                <h4 className="font-medium">Addons (Multi-select)</h4>
                                <Button size="sm" type="button" onClick={() => appendAddon({ name: '', price: 0 })}>
                                    <Plus size={16} className="mr-1" /> Add Addon
                                </Button>
                            </div>
                            {addonFields.map((field, index) => (
                                <div key={field.id} className="flex gap-2 items-start">
                                    <Input
                                        placeholder="Addon Name (e.g. Extra Cheese)"
                                        {...register(`options.addons.${index}.name`, { required: true })}
                                        containerClassName="flex-1"
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Price (Rs)"
                                        {...register(`options.addons.${index}.price`, { required: true })}
                                        containerClassName="w-24"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeAddon(index)}
                                        className="mt-1 p-2 text-red-500 hover:bg-red-50 rounded-md"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                             {addonFields.length === 0 && <p className="text-sm text-gray-500 italic text-center py-4">No addons added yet.</p>}
                        </div>
                    )}

                    {/* Drinks Section */}
                    {activeSection === 'drinks' && (
                        <div className="space-y-3">
                             <div className="flex justify-between items-center mb-2">
                                <h4 className="font-medium">Pairing Drinks</h4>
                                <Button size="sm" type="button" onClick={() => appendDrink({ name: '', price: 0 })}>
                                    <Plus size={16} className="mr-1" /> Add Drink
                                </Button>
                            </div>
                            {drinkFields.map((field, index) => (
                                <div key={field.id} className="flex gap-2 items-start">
                                    <Input
                                        placeholder="Drink Name (e.g. Coke)"
                                        {...register(`options.drinks.${index}.name`, { required: true })}
                                        containerClassName="flex-1"
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Price (Rs)"
                                        {...register(`options.drinks.${index}.price`, { required: true })}
                                        containerClassName="w-24"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeDrink(index)}
                                        className="mt-1 p-2 text-red-500 hover:bg-red-50 rounded-md"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                            {drinkFields.length === 0 && <p className="text-sm text-gray-500 italic text-center py-4">No drinks added yet.</p>}
                        </div>
                    )}
                </div>
            </div>
          </form>
        </div>

        {/* Fixed Footer */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
              {isEditing ? 'Update Food Item' : 'Create Food Item'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper component for nested radio group choices
const RadioChoices = ({ control, nestIndex, register }) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name: `options.radioGroups.${nestIndex}.choices`
    });

    return (
        <div className="ml-4 pl-4 border-l-2 border-gray-100 dark:border-gray-700 space-y-2 mt-2">
            <p className="text-xs text-gray-500 uppercase font-semibold">Choices</p>
            {fields.map((choice, k) => (
                <div key={choice.id} className="flex gap-2 items-center">
                    <Input
                        placeholder="Choice Name"
                        {...register(`options.radioGroups.${nestIndex}.choices.${k}.name`, { required: true })}
                        containerClassName="flex-1"
                        inputClassName="py-1 text-sm bg-gray-50"
                    />
                    <Input
                        type="number"
                        placeholder="Price (Rs)"
                        {...register(`options.radioGroups.${nestIndex}.choices.${k}.price`, { required: true })}
                        containerClassName="w-20"
                        inputClassName="py-1 text-sm bg-gray-50"
                    />
                     <button
                        type="button"
                        onClick={() => remove(k)}
                        className="text-gray-400 hover:text-red-500"
                    >
                        <X size={14} />
                    </button>
                </div>
            ))}
            <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-xs h-8"
                onClick={() => append({ name: '', price: 0 })}
            >
                <Plus size={12} className="mr-1" /> Add Choice
            </Button>
        </div>
    )
}

export default AddFoodItem
