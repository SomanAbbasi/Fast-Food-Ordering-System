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
      const existingItem = state.items.find(
        item => item._id === action.payload._id
      )

      if (existingItem) {
        // Update quantity if item already exists
        return {
          ...state,
          items: state.items.map(item =>
            item._id === action.payload._id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          )
        }
      } else {
        // Add new item
        return {
          ...state,
          items: [...state.items, { ...action.payload }]
        }
      }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item._id !== action.payload)
      }

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items
          .map(item =>
            item._id === action.payload.id
              ? { ...item, quantity: action.payload.quantity }
              : item
          )
          .filter(item => item.quantity > 0) // Remove if quantity is 0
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
          acc.total += item.price * item.quantity
          acc.itemCount += item.quantity
          return acc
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
  const addToCart = (item, quantity = 1) => {
    const cartItem = {
      ...item,
      quantity
    }

    dispatch({ type: 'ADD_ITEM', payload: cartItem })
    toast.success(`${item.name} added to cart!`)
  }

  // Remove item from cart
  const removeFromCart = (itemId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: itemId })
    toast.success('Item removed from cart')
  }

  // Update item quantity
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId)
      return
    }

    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: { id: itemId, quantity }
    })
  }

  // Clear entire cart
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
    toast.success('Cart cleared')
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

  const value = {
    cart: cartState,
    addToCart,
    removeFromCart,
    updateQuantity,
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
