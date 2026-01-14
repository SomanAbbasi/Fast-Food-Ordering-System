import { useState, useEffect } from 'react'
import { X, Minus, Plus, Heart, Star, ShoppingBag, Clock } from 'lucide-react'
import { useCart } from '@hooks/useCart'
import { useAuth } from '@hooks/useAuth'
import { getImageUrl, formatPrice } from '@utils/helpers'
import Button from '@components/ui/Button'
import { authService } from '@services/authService'
import toast from 'react-hot-toast'
import { useQueryClient, useQuery } from '@tanstack/react-query'

const FoodItemModal = ({ isOpen, onClose, foodItem = null }) => { // Default null if not provided
  // Mock data if foodItem is not provided (for standalone testing or failed prop pass)
  const mockItem = {
      name: "Ultimate Cheese Burger",
      description: "Juicy beef patty topped with melted cheddar cheese, fresh lettuce, tomatoes, and our secret sauce on a toasted brioche bun.",
      basePrice: 12.99,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=60",
      rating: 4.8,
      reviewsCount: 124,
      prepTime: 20,
      options: {
          sizes: [
              { name: "Regular", price: 0 },
              { name: "Large", price: 2.50 },
              { name: "Double Patty", price: 4.00 }
          ],
          radioGroups: [
               {
                  name: "Bun Type",
                  choices: [
                      { name: "Brioche", price: 0 },
                      { name: "Sesame", price: 0 },
                      { name: "Whole Wheat", price: 0.50 }
                  ]
               }
          ],
          addons: [
              { name: "Extra Cheese", price: 1.50 },
              { name: "Bacon", price: 2.00 },
              { name: "Fried Egg", price: 1.25 }
          ],
          drinks: [
              { name: "Coke", price: 1.99 },
              { name: "Sprite", price: 1.99 },
              { name: "Milkshake", price: 3.99 }
          ]
      }
  };

  const item = foodItem || mockItem;

  const { addToCart } = useCart()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  // Fetch user favorites
  const { data: favoritesData } = useQuery({
    queryKey: ['user-favorites'],
    queryFn: () => authService.getFavorites(),
    enabled: !!user && isOpen,
    staleTime: 1000 * 60 * 5
  })
  
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedRadio, setSelectedRadio] = useState({})
  const [selectedAddons, setSelectedAddons] = useState([])
  const [selectedDrinks, setSelectedDrinks] = useState({}) // { "Coke": 2 }
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const [totalPrice, setTotalPrice] = useState(item.basePrice)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
     if (item && isOpen) {
         setQuantity(1)
         setSelectedSize(item.options?.sizes?.[0] || null) // Default to first size
         
         // Default radio selections
         const defaultRadios = {};
         item.options?.radioGroups?.forEach(group => {
             if(group.choices?.length > 0) defaultRadios[group.name] = group.choices[0];
         });
         setSelectedRadio(defaultRadios);
         
         setSelectedAddons([]);
         setSelectedDrinks({});
         setTotalPrice(item.basePrice);
         
         // Check if item is in user's favorites from the fetched data
         if (favoritesData) {
             const favorites = favoritesData?.data?.favorites || favoritesData?.favorites || favoritesData?.data || [];
             const favoriteIds = Array.isArray(favorites) 
                 ? favorites.map(fav => typeof fav === 'string' ? fav : fav._id)
                 : [];
             setIsFavorite(favoriteIds.includes(item._id));
         } else {
             setIsFavorite(false);
         }
     }
  }, [item, isOpen, favoritesData]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY
      
      // Lock body scroll
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.overflow = 'hidden'
      
      return () => {
        // Restore body scroll
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.width = ''
        document.body.style.overflow = ''
        
        // Restore scroll position
        window.scrollTo(0, scrollY)
      }
    }
  }, [isOpen])

  // Calculate Total Price
  useEffect(() => {
      let total = item.basePrice;
      
      // Size Price
      if(selectedSize) total += selectedSize.price;

      // Radio Groups
      Object.values(selectedRadio).forEach(choice => {
          if(choice) total += choice.price;
      })

      // Addons
      selectedAddons.forEach(addon => {
          total += addon.price;
      })

      // Drinks
      Object.entries(selectedDrinks).forEach(([name, qty]) => {
          const drink = item.options?.drinks?.find(d => d.name === name);
          if(drink) total += (drink.price * qty);
      })

      setTotalPrice(total * quantity);

  }, [quantity, selectedSize, selectedRadio, selectedAddons, selectedDrinks, item]);


  const handleAddonToggle = (addon) => {
      if (selectedAddons.find(a => a.name === addon.name)) {
          setSelectedAddons(selectedAddons.filter(a => a.name !== addon.name));
      } else {
          setSelectedAddons([...selectedAddons, addon]);
      }
  }

  const handleDrinkChange = (drink, change) => {
      const currentQty = selectedDrinks[drink.name] || 0;
      const newQty = Math.max(0, currentQty + change);
      
      if (newQty === 0) {
          const newDrinks = {...selectedDrinks};
          delete newDrinks[drink.name];
          setSelectedDrinks(newDrinks);
      } else {
          setSelectedDrinks({
              ...selectedDrinks,
              [drink.name]: newQty
          });
      }
  }

  const handleAddToCart = () => {
    // Validate required fields
    const errors = [];
    item.optionGroups?.forEach(group => {
        if (group.required) {
            const val = selectedOptions[group.name];
            if (group.type === 'single' && !val) errors.push(`${group.name} is required`);
            if (group.type === 'multiple' && (!val || val.length === 0)) errors.push(`Select at least one ${group.name}`);
            if (group.type === 'multiple' && group.minSelect && val.length < group.minSelect) errors.push(`Select at least ${group.minSelect} ${group.name}`);
        }
        if (group.type === 'multiple' && group.maxSelect && selectedOptions[group.name]?.length > group.maxSelect) {
             errors.push(`Select max ${group.maxSelect} ${group.name}`);
        }
    });

    if (errors.length > 0) {
        toast.error(errors[0]);
        return;
    }

    // Capture snapshot of selected options for the cart
    const finalOptions = [];
    item.optionGroups?.forEach(group => {
        const val = selectedOptions[group.name];
        if (val) {
             if (group.type === 'single') {
                 const opt = group.options.find(o => o.name === val);
                 if (opt) finalOptions.push({ groupName: group.name, optionName: opt.name, price: opt.price, quantity: 1 });
             } else if (group.type === 'multiple') {
                 val.forEach(v => {
                     const opt = group.options.find(o => o.name === v);
                     if (opt) finalOptions.push({ groupName: group.name, optionName: opt.name, price: opt.price, quantity: 1 });
                 });
             } else if (group.type === 'quantity') {
                 Object.entries(val).forEach(([optName, qty]) => {
                     if (qty > 0) {
                         const opt = group.options.find(o => o.name === optName);
                         if (opt) finalOptions.push({ groupName: group.name, optionName: opt.name, price: opt.price, quantity: qty });
                     }
                 });
             }
        }
    });

    addToCart({
        ...item,
        selectedOptions: finalOptions,
        instructions: specialInstructions,
        finalPrice: totalPrice / quantity // Unit price with options
    }, quantity);
    
    toast.success('Added to cart');
    onClose();
  };

  const toggleFavorite = async () => {
      if (!user) {
          toast.error('Please login to manage favorites');
          return;
      }
      try {
          const response = await authService.toggleFavorite(item._id);
          console.log('Toggle favorite response:', response);
          setIsFavorite(!isFavorite);
          queryClient.invalidateQueries(['user']); // Refresh user data
          queryClient.invalidateQueries(['user-favorites']); // Refresh favorites list
          toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
      } catch (err) {
          toast.error('Failed to update favorites');
      }
  };

  if (!isOpen) return null;

  // Resolve image url (support both `image` and legacy `images[0]`)
  const resolvedImage = (() => {
    if (item?.images && Array.isArray(item.images) && item.images.length > 0) {
      return getImageUrl(item.images[0])
    }
    if (!item?.image) return null

    // If it's already a full URL, use it as-is; otherwise build the uploaded URL.
    const isAbsolute = /^https?:\/\//i.test(item.image)
    return isAbsolute ? item.image : getImageUrl(item.image)
  })()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 overflow-hidden">
      {/* Full screen fixed backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative bg-white dark:bg-gray-800 rounded-none sm:rounded-2xl w-full max-w-full sm:max-w-5xl h-full sm:h-[85vh] shadow-2xl flex flex-col md:flex-row overflow-hidden animate-in fade-in zoom-in-95 duration-300">
         
         {/* Close Button */}
         <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-white/80 dark:bg-black/50 rounded-full hover:bg-white dark:hover:bg-black transition-colors"
         >
             <X className="w-6 h-6 text-gray-800 dark:text-white" />
         </button>

         {/* Left Side - Image */}
         <div className="w-full md:w-1/2 h-64 md:h-full relative bg-gray-100 dark:bg-gray-900 flex-shrink-0">
             {resolvedImage ? (
               <img 
                  src={resolvedImage}
                  alt={item.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
               />
             ) : (
               <div className="w-full h-full flex items-center justify-center text-gray-400">
                 No Image
               </div>
             )}
             <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-24 text-white md:hidden">
                 <h2 className="text-2xl font-bold">{item.name}</h2>
             </div>
         </div>

         {/* Right Side - Content */}
         <div className="w-full md:w-1/2 flex flex-col h-full bg-white dark:bg-gray-800 overflow-hidden">
             
             {/* Scrollable Content Area */}
             <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pt-16">
                 
                 <div className="hidden md:block mb-4">
                     <div className="flex justify-between items-start gap-4">
                         <h2 className="text-3xl font-bold text-gray-800 dark:text-white leading-tight pr-2">{item.name}</h2>
                         <button onClick={toggleFavorite} className="flex-shrink-0 transition-transform hover:scale-110">
                             <Heart className={`w-7 h-7 transition-colors ${isFavorite ? 'fill-accent text-accent' : 'text-gray-400 hover:text-accent'}`} />
                         </button>
                     </div>
                     <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                         <div className="flex items-center gap-1">
                             <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                             <span className="font-medium text-gray-900 dark:text-white">{item.rating}</span>
                             <span>({item.reviewsCount} reviews)</span>
                         </div>
                         <div className="flex items-center gap-1">
                             <Clock className="w-4 h-4" />
                             <span>{item.prepTime} mins</span>
                         </div>
                     </div>
                 </div>

                 <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                     {item.description}
                 </p>

                 {/* Options Sections */}
                 <div className="space-y-8">
                     
                     {/* Sizes */}
                     {item.options?.sizes?.length > 0 && (
                         <div className="space-y-3">
                             <h3 className="font-semibold text-gray-900 dark:text-white flex justify-between items-center">
                                 Select Size 
                                 <span className="text-xs font-normal text-white bg-accent px-2 py-0.5 rounded-full">Required</span>
                             </h3>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                 {item.options.sizes.map((size) => (
                                     <button
                                         key={size.name}
                                         onClick={() => setSelectedSize(size)}
                                         className={`flex justify-between items-center p-3 rounded-lg border-2 transition-all ${
                                             selectedSize?.name === size.name 
                                             ? 'border-accent bg-accent/5 dark:bg-accent/10' 
                                             : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                         }`}
                                     >
                                         <span className="font-medium text-gray-800 dark:text-gray-200">{size.name}</span>
                                         <span className="text-gray-600 dark:text-gray-400">
                                             {size.price > 0 ? `+${formatPrice(size.price)}` : 'Free'}
                                         </span>
                                     </button>
                                 ))}
                             </div>
                         </div>
                     )}

                     {/* Radio Groups */}
                     {item.options?.radioGroups?.map((group) => (
                         <div key={group.name} className="space-y-3">
                             <h3 className="font-semibold text-gray-900 dark:text-white flex justify-between items-center">
                                 {group.name}
                                 <span className="text-xs font-normal text-white bg-accent px-2 py-0.5 rounded-full">Required</span>
                             </h3>
                             <div className="space-y-2">
                                 {group.choices.map((choice) => (
                                     <label 
                                        key={choice.name} 
                                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors`}
                                     >
                                         <div className="flex items-center gap-3">
                                             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedRadio[group.name]?.name === choice.name ? 'border-accent' : 'border-gray-400'}`}>
                                                 {selectedRadio[group.name]?.name === choice.name && <div className="w-2.5 h-2.5 rounded-full bg-accent" />}
                                             </div>
                                             <span className="text-gray-700 dark:text-gray-200">{choice.name}</span>
                                         </div>
                                         <span className="text-gray-500 text-sm">
                                             {choice.price > 0 ? `+${formatPrice(choice.price)}` : ''}
                                         </span>
                                         <input 
                                            type="radio" 
                                            name={group.name} 
                                            className="hidden" 
                                            checked={selectedRadio[group.name]?.name === choice.name}
                                            onChange={() => setSelectedRadio({ ...selectedRadio, [group.name]: choice })}
                                         />
                                     </label>
                                 ))}
                             </div>
                         </div>
                     ))}

                     {/* Addons */}
                     {item.options?.addons?.length > 0 && (
                         <div className="space-y-3">
                             <h3 className="font-semibold text-gray-900 dark:text-white">Add Extras</h3>
                             <div className="space-y-2">
                                 {item.options.addons.map((addon) => {
                                     const isSelected = selectedAddons.find(a => a.name === addon.name);
                                     return (
                                         <label 
                                            key={addon.name} 
                                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                                                isSelected 
                                                ? 'border-accent bg-accent/5 dark:bg-accent/10' 
                                                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                            }`}
                                         >
                                             <div className="flex items-center gap-3">
                                                 <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${isSelected ? 'bg-accent border-accent text-white' : 'border-gray-400'}`}>
                                                     {isSelected && <Star size={12} fill="white" strokeWidth={3} />}
                                                 </div>
                                                 <span className="text-gray-700 dark:text-gray-200">{addon.name}</span>
                                             </div>
                                             <span className="text-gray-500 text-sm">
                                                 +{formatPrice(addon.price)}
                                             </span>
                                             <input 
                                                type="checkbox" 
                                                className="hidden" 
                                                checked={!!isSelected}
                                                onChange={() => handleAddonToggle(addon)}
                                             />
                                         </label>
                                     )
                                 })}
                             </div>
                         </div>
                     )}

                     {/* Drinks */}
                     {item.options?.drinks?.length > 0 && (
                         <div className="space-y-3">
                             <h3 className="font-semibold text-gray-900 dark:text-white">Pair with a Drink</h3>
                             <div className="grid grid-cols-1 gap-3">
                                 {item.options.drinks.map((drink) => {
                                     const qty = selectedDrinks[drink.name] || 0;
                                     return (
                                         <div key={drink.name} className="flex items-center justify-between p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                             <div className="flex flex-col pl-2">
                                                 <span className="font-medium text-gray-800 dark:text-gray-200">{drink.name}</span>
                                                 <span className="text-sm text-gray-500">+{formatPrice(drink.price)}</span>
                                             </div>
                                             
                                             <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 rounded-lg p-1">
                                                 <button 
                                                    onClick={() => handleDrinkChange(drink, -1)}
                                                    className={`p-1 rounded-md transition-colors ${qty > 0 ? 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300' : 'text-gray-300 cursor-not-allowed'}`}
                                                    disabled={qty === 0}
                                                 >
                                                     <Minus size={16} />
                                                 </button>
                                                 <span className={`w-6 text-center font-medium ${qty > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                                                     {qty}
                                                 </span>
                                                 <button 
                                                    onClick={() => handleDrinkChange(drink, 1)}
                                                    className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                                                 >
                                                     <Plus size={16} />
                                                 </button>
                                             </div>
                                         </div>
                                     )
                                 })}
                             </div>
                         </div>
                     )}
                 </div>
             </div>

             {/* Bottom Sticky Bar */}
             <div className="flex-none p-4 sm:p-6 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
                 <div className="flex flex-col sm:flex-row items-center gap-4">
                     
                     <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                         <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                             <button 
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-all shadow-sm"
                             >
                                 <Minus size={18} />
                             </button>
                             <span className="w-12 text-center text-lg font-bold text-gray-900 dark:text-white">{quantity}</span>
                             <button 
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-all shadow-sm"
                             >
                                 <Plus size={18} />
                             </button>
                         </div>
                         <div className="sm:hidden text-xl font-bold text-gray-900 dark:text-white">
                             {formatPrice(totalPrice)}
                         </div>
                     </div>

                     <Button 
                        className="w-full flex-1 h-12 text-lg flex justify-between items-center px-6"
                        onClick={async () => {
                            try {
                                setIsAddingToCart(true)
                                
                                // Build cart item with selected options
                                const cartItem = {
                                    ...item,
                                    selectedSize,
                                    selectedRadio,
                                    selectedAddons,
                                    selectedDrinks,
                                    unitPrice: totalPrice / quantity,
                                    finalPrice: totalPrice / quantity
                                }
                                
                                // Add to cart
                                addToCart(cartItem, quantity)
                                
                                // Show success message
                                toast.success(`Added ${quantity} ${item.name} to cart!`)
                                
                                // Close modal
                                onClose()
                            } catch (error) {
                                console.error('Error adding to cart:', error)
                                toast.error('Failed to add to cart')
                            } finally {
                                setIsAddingToCart(false)
                            }
                        }}
                        disabled={isAddingToCart}
                        loading={isAddingToCart}
                     >
                         <span>Add to Cart</span>
                         <span className="bg-black/20 px-2 py-1 rounded text-base">
                             {formatPrice(totalPrice)}
                         </span>
                     </Button>
                 </div>
             </div>
             
         </div>
      </div>
    </div>
  )
}

export default FoodItemModal
