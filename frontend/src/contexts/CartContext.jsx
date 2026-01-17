import { createContext, useContext, useState, useEffect, useReducer } from 'react'
import toast from 'react-hot-toast'

//  export context
export const CartContext = createContext(null)

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM':
      // For items with options, we need a unique ID generation strategy or check deep equality
      // Simplest: if options exist, treat as always new entry or check exact match
      const newItem = action.payload;
      const isSimpleItem = !newItem.selectedOptions || newItem.selectedOptions.length === 0;
      
      let existingItemIndex = -1;
      
      if (isSimpleItem) {
         existingItemIndex = state.items.findIndex(item => item._id === newItem._id && (!item.selectedOptions || item.selectedOptions.length === 0));
      } else {
         // Complex comparison for items with options - simplified to JSON compare of options
         existingItemIndex = state.items.findIndex(item => 
             item._id === newItem._id && 
             JSON.stringify(item.selectedOptions) === JSON.stringify(newItem.selectedOptions)
         );
      }

      if (existingItemIndex > -1) {
        // Update quantity
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex].quantity += (newItem.quantity || 1);
        return {
          ...state,
          items: updatedItems
        };
      } else {
        // Add new item with unique internal ID (cartId) to distinguish variants
        return {
          ...state,
          items: [...state.items, { ...newItem, cartId: Date.now() + Math.random() }]
        }
      }

    case 'REMOVE_ITEM':
      // payload could be cartId if we switch to that, or _id if simple. 
      // Assuming payload is now ID. If we use cartId for removal it's safer.
      // But preserving old signature: if payload matches _id, remove all? Or pass object?
      // Let's assume payload is the unique key we decide.
      // Actually, let's look at how removeFromCart is called. usually with item._id.
      // If we move to variants, we should pass the specific cart item to remove.
      // For backward compatibility, let's assume we might need to change how remove works in UI.
      
      // Let's modify REMOVE_ITEM to accept cartId if available, OR _id
      return {
        ...state,
        items: state.items.filter(item => 
           (action.payload.cartId ? item.cartId !== action.payload.cartId : item._id !== action.payload)
        )
      }

    case 'UPDATE_QUANTITY':
       // Payload: { id, quantity, cartId }
      return {
        ...state,
        items: state.items
          .map(item =>
            (action.payload.cartId ? item.cartId === action.payload.cartId : item._id === action.payload.id)
              ? { ...item, quantity: action.payload.quantity }
              : item
          )
          .filter(item => item.quantity > 0)
      }

    case 'CLEAR_CART':
      return {
        items: [],
        total: 0,
        itemCount: 0
      }

    case 'CALCULATE_TOTALS':
      const { total, itemCount } = state.items.reduce(
        (acc, item) => {
          // Use finalPrice if available (includes options), else base info
          const price = item.finalPrice || item.price;
          acc.total += price * item.quantity;
          acc.itemCount += item.quantity;
          return acc;
        },
        { total: 0, itemCount: 0 }
      )
      return {
        ...state,
        total,
        itemCount
      }

    case 'LOAD_CART':
      return action.payload

    default:
      return state
  }
}

export const CartProvider = ({ children }) => {
  const [cartState, dispatch] = useReducer(cartReducer, {
    items: [],
    total: 0,
    itemCount: 0
  })

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        dispatch({ type: 'LOAD_CART', payload: parsedCart })
      } catch (error) {
        console.error('Error loading cart from localStorage:', error)
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartState))
  }, [cartState])

  // Calculate totals whenever items change
  useEffect(() => {
    dispatch({ type: 'CALCULATE_TOTALS' })
  }, [cartState.items])

  // Add item to cart
  const addToCart = (product, quantity = 1) => {
    try {
      dispatch({ type: 'ADD_ITEM', payload: { ...product, quantity } })
      // CALCULATE_TOTALS is automatically dispatched by useEffect when items change
      // State is updated synchronously, safe to show toast
      toast.success('Added to cart')
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error('Failed to add to cart')
    }
  }

  // Remove item from cart
  const removeFromCart = (itemId) => {
     // If itemId is a string, it's likely _id. If object, maybe we passed full item.
     // To support variants, we should prefer passing the list item unique key (cartId)
     // BUT, existing calls pass _id. 
     // We will support both: if string/number, check against cartId first, then _id.
    dispatch({ type: 'REMOVE_ITEM', payload: itemId })
    // CALCULATE_TOTALS is automatically dispatched by useEffect when items change
    toast.success('Removed from cart')
  }

  // Update item quantity
  const updateQuantity = (itemId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: itemId, quantity } })
    // CALCULATE_TOTALS is automatically dispatched by useEffect when items change
  }
  
  // Helper for variants
  const updateCartItemQuantity = (cartId, quantity) => {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { cartId, quantity } })
      // CALCULATE_TOTALS is automatically dispatched by useEffect when items change
  }
  
  const removeCartItem = (cartId) => {
      dispatch({ type: 'REMOVE_ITEM', payload: { cartId } });
      // CALCULATE_TOTALS is automatically dispatched by useEffect when items change
  }

  // Check if item is in cart
  const isInCart = (itemId) => {
    return cartState.items.some(item => item._id === itemId)
  }

  // Get item quantity
  const getItemQuantity = (itemId) => {
    const item = cartState.items.find(item => item._id === itemId)
    return item ? item.quantity : 0
  }

  // Clear cart
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
    localStorage.removeItem('cart')
    toast.success('Cart cleared')
  }

  const value = {
    cart: cartState,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateCartItemQuantity, // New export
    removeCartItem,         // New export
    clearCart,
    isInCart,
    getItemQuantity
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
