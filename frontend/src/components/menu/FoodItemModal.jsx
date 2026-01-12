import { useState, useEffect } from 'react'
import { X, Minus, Plus, Heart, Star } from 'lucide-react'
import { useCart } from '@hooks/useCart'
import { useAuth } from '@hooks/useAuth'
import { getImageUrl, formatPrice } from '@utils/helpers'
import Button from '@components/ui/Button'
import { authService } from '@services/authService'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

const FoodItemModal = ({ isOpen, onClose, foodItem }) => {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const [quantity, setQuantity] = useState(1)
  const [selectedOptions, setSelectedOptions] = useState({})
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [totalPrice, setTotalPrice] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)

  // Initialize state when foodItem changes
  useEffect(() => {
    if (foodItem) {
      setQuantity(1)
      setSelectedOptions({})
      setSpecialInstructions('')
      
      // Initialize defaults
      const defaults = {};
      foodItem.optionGroups?.forEach(group => {
         if (group.type === 'quantity') {
             // For quantity groups, we track counts of each option
             defaults[group.name] = {};
             group.options.forEach(opt => {
                 defaults[group.name][opt.name] = 0;
             });
         } else if (group.type === 'multiple') {
             defaults[group.name] = [];
         } else if (group.type === 'single') {
             // Find default or first
             const defaultOpt = group.options.find(o => o.isDefault) || (group.required ? group.options[0] : null);
             if (defaultOpt) {
                 defaults[group.name] = defaultOpt.name;
             }
         }
      });
      setSelectedOptions(defaults);
      
      // Check favorite status if user is logged in
      if (user && user.favorites) {
        setIsFavorite(user.favorites.includes(foodItem._id));
      }
    }
  }, [foodItem, user])

  // Calculate Total Price
  useEffect(() => {
    if (!foodItem) return;

    let total = foodItem.price;

    // Add options
    foodItem.optionGroups?.forEach(group => {
      const selection = selectedOptions[group.name];
      
      if (!selection) return;

      if (group.type === 'single') {
         const opt = group.options.find(o => o.name === selection);
         if (opt) total += opt.price;
      } else if (group.type === 'multiple') {
         // selection is array of option names
         if (Array.isArray(selection)) {
             selection.forEach(selName => {
                 const opt = group.options.find(o => o.name === selName);
                 if (opt) total += opt.price;
             });
         }
      } else if (group.type === 'quantity') {
          // selection is object { OptionName: qty }
          Object.entries(selection).forEach(([optName, qty]) => {
              const opt = group.options.find(o => o.name === optName);
              if (opt) total += (opt.price * qty);
          });
      }
    });

    setTotalPrice(total * quantity);
  }, [quantity, selectedOptions, foodItem]);

  const handleOptionChange = (groupName, type, value, isChecked) => {
      setSelectedOptions(prev => {
          const newState = { ...prev };
          
          if (type === 'single') {
              newState[groupName] = value;
          } else if (type === 'multiple') {
              const current = newState[groupName] || [];
              if (isChecked) {
                  newState[groupName] = [...current, value];
              } else {
                  newState[groupName] = current.filter(item => item !== value);
              }
          }
          return newState;
      });
  };
  
  const handleQuantityOptionChange = (groupName, optionName, delta, maxQty) => {
      setSelectedOptions(prev => {
          const groupState = { ...prev[groupName] } || {};
          const currentQty = groupState[optionName] || 0;
          const newQty = currentQty + delta;
          
          if (newQty < 0) return prev;
          if (maxQty && newQty > maxQty) return prev;

          return {
              ...prev,
              [groupName]: {
                  ...groupState,
                  [optionName]: newQty
              }
          };
      });
  };

  const handleAddToCart = () => {
    // Validate required fields
    const errors = [];
    foodItem.optionGroups?.forEach(group => {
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
    foodItem.optionGroups?.forEach(group => {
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
        ...foodItem,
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
          await authService.toggleFavorite(foodItem._id);
          setIsFavorite(!isFavorite);
          queryClient.invalidateQueries(['user']); // Refresh user data
          toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
      } catch (err) {
          toast.error('Failed to update favorites');
      }
  };

  if (!isOpen || !foodItem) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-0 md:p-4 text-center sm:p-0">
        <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={onClose} />
        
        <div className="relative transform overflow-hidden bg-white dark:bg-gray-900 text-left shadow-xl transition-all sm:my-8 w-full md:max-w-4xl md:rounded-2xl h-[100vh] md:h-auto md:max-h-[90vh] flex flex-col md:flex-row">
            
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 bg-white/80 dark:bg-black/50 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
                <X size={20} className="text-gray-900 dark:text-white" />
            </button>

            {/* Left Side: Image & Info */}
            <div className="w-full md:w-5/12 bg-gray-50 dark:bg-gray-800 flex flex-col md:h-[650px] overflow-y-auto">
                 <div className="h-64 md:h-80 shrink-0 w-full relative">
                      <img 
                        src={foodItem.images?.[0] ? getImageUrl(foodItem.images[0]) : (foodItem.image ? getImageUrl(foodItem.image) : 'https://placehold.co/600x400')} 
                        alt={foodItem.name}
                        className="w-full h-full object-cover"
                      />
                 </div>
                 <div className="p-6 space-y-4">
                     <div>
                        <div className="flex justify-between items-start">
                             <h2 className="text-2xl font-bold font-display text-gray-900 dark:text-white leading-tight">
                                 {foodItem.name}
                             </h2>
                        </div>
                        <div className="flex items-center mt-2 text-yellow-500">
                             <Star fill="currentColor" size={18} />
                             <span className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">4.5 (250+)</span>
                        </div>
                     </div>
                     
                     <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                         {foodItem.description}
                     </p>

                     <div>
                         <button onClick={toggleFavorite} className={`flex items-center space-x-2 text-sm font-medium ${isFavorite ? 'text-red-500' : 'text-gray-500'} hover:scale-105 transition-transform`}>
                             <Heart fill={isFavorite ? "currentColor" : "none"} size={20} />
                             <span>{isFavorite ? 'Favorited' : 'Add to Favorites'}</span>
                         </button>
                     </div>
                 </div>
            </div>

            {/* Right Side: Options */}
            <div className="w-full md:w-7/12 flex flex-col h-full bg-white dark:bg-gray-900 md:h-[650px]">
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    
                    {/* Dynamic Option Groups */}
                    {foodItem.optionGroups?.map((group) => (
                        <div key={group.name} className="space-y-3">
                            <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white">{group.name}</h3>
                                    {group.required ? (
                                        <span className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">Required</span>
                                    ) : (
                                        <span className="text-xs text-gray-500 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">Optional</span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="space-y-3 pl-2">
                                {group.type === 'single' && group.options.map(opt => (
                                    <label key={opt.name} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-xl hover:border-primary-100 cursor-pointer transition-colors">
                                        <div className="flex items-center space-x-3">
                                            <input 
                                                type="radio" 
                                                name={group.name}
                                                checked={selectedOptions[group.name] === opt.name}
                                                onChange={() => handleOptionChange(group.name, 'single', opt.name)}
                                                className="w-5 h-5 text-primary-600 border-gray-300 focus:ring-primary-500"
                                            />
                                            <span className="text-gray-700 dark:text-gray-200 font-medium">{opt.name}</span>
                                        </div>
                                        {opt.price > 0 && (
                                            <span className="text-gray-500 text-sm">+{formatPrice(opt.price)}</span>
                                        )}
                                    </label>
                                ))}

                                {group.type === 'multiple' && group.options.map(opt => (
                                    <label key={opt.name} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-xl hover:border-primary-100 cursor-pointer transition-colors">
                                        <div className="flex items-center space-x-3">
                                            <input 
                                                type="checkbox" 
                                                checked={selectedOptions[group.name]?.includes(opt.name)}
                                                onChange={(e) => handleOptionChange(group.name, 'multiple', opt.name, e.target.checked)}
                                                className="w-5 h-5 rounded text-primary-600 border-gray-300 focus:ring-primary-500"
                                            />
                                            <span className="text-gray-700 dark:text-gray-200 font-medium">{opt.name}</span>
                                        </div>
                                        {opt.price > 0 && (
                                            <span className="text-gray-500 text-sm">+{formatPrice(opt.price)}</span>
                                        )}
                                    </label>
                                ))}

                                {group.type === 'quantity' && group.options.map(opt => {
                                    const count = selectedOptions[group.name]?.[opt.name] || 0;
                                    return (
                                        <div key={opt.name} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-xl">
                                            <div className="flex-1">
                                                <div className="text-gray-700 dark:text-gray-200 font-medium">{opt.name}</div>
                                                <div className="text-gray-500 text-sm">{formatPrice(opt.price)}</div>
                                            </div>
                                            <div className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-800 rounded-lg p-1">
                                                <button 
                                                    className="p-2 rounded bg-white dark:bg-gray-700 shadow-sm disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                                                    onClick={() => handleQuantityOptionChange(group.name, opt.name, -1, opt.maxQty)}
                                                    disabled={count <= 0}
                                                >
                                                    <Minus size={16} />
                                                </button>
                                                <span className="font-bold w-8 text-center">{count}</span>
                                                <button 
                                                    className="p-2 rounded bg-primary-500 text-white shadow-sm disabled:opacity-50 hover:bg-primary-600 transition-colors"
                                                    onClick={() => handleQuantityOptionChange(group.name, opt.name, 1, opt.maxQty)}
                                                    disabled={opt.maxQty && count >= opt.maxQty}
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    
                    {/* Instructions */}
                    <div className="space-y-3">
                        <h3 className="font-bold text-gray-900 dark:text-white">Instructions</h3>
                        <textarea
                            className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                            rows="3"
                            placeholder="Any special requests? (e.g., No onions, extra sauce)"
                            value={specialInstructions}
                            onChange={(e) => setSpecialInstructions(e.target.value)}
                        ></textarea>
                    </div>
                </div>

                {/* Footer Sticky Bar */}
                <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                    <div className="flex flex-col gap-4">
                         <div className="flex justify-between items-center">
                             <div className="flex items-center space-x-4">
                                <span className="font-semibold text-gray-700 dark:text-gray-300">Quantity</span>
                                <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                                    <button 
                                        className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm hover:bg-gray-50 disabled:opacity-50"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={quantity <= 1}
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                                    <button 
                                        className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm hover:bg-gray-50"
                                        onClick={() => setQuantity(quantity + 1)}
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                             </div>
                             <div className="text-right">
                                 <div className="text-sm text-gray-500">Total Price</div>
                                 <div className="text-2xl font-bold text-primary-600">{formatPrice(totalPrice)}</div>
                             </div>
                         </div>
                         
                         <Button 
                             onClick={handleAddToCart}
                             className="w-full py-4 text-lg font-bold shadow-lg shadow-primary-500/30"
                         >
                             Add to Cart - {formatPrice(totalPrice)}
                         </Button>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default FoodItemModal
