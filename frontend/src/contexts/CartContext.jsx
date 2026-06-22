import { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import toast from 'react-hot-toast'
import { readStoredCart, writeStoredCart, clearStoredCart } from '@utils/sessionStorage'
import { devError } from '@utils/logger'

export const CartContext = createContext(null)

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const newItem = action.payload
      const isSimpleItem = !newItem.selectedOptions || newItem.selectedOptions.length === 0

      let existingItemIndex = -1

      if (isSimpleItem) {
        existingItemIndex = state.items.findIndex(
          (item) => item._id === newItem._id && (!item.selectedOptions || item.selectedOptions.length === 0)
        )
      } else {
        existingItemIndex = state.items.findIndex(
          (item) =>
            item._id === newItem._id &&
            JSON.stringify(item.selectedOptions) === JSON.stringify(newItem.selectedOptions)
        )
      }

      if (existingItemIndex > -1) {
        const updatedItems = [...state.items]
        updatedItems[existingItemIndex].quantity += newItem.quantity || 1
        return { ...state, items: updatedItems }
      }

      return {
        ...state,
        items: [...state.items, { ...newItem, cartId: Date.now() + Math.random() }],
      }
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) =>
          action.payload.cartId ? item.cartId !== action.payload.cartId : item._id !== action.payload
        ),
      }

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items
          .map((item) =>
            action.payload.cartId
              ? item.cartId === action.payload.cartId
                ? { ...item, quantity: action.payload.quantity }
                : item
              : item._id === action.payload.id
                ? { ...item, quantity: action.payload.quantity }
                : item
          )
          .filter((item) => item.quantity > 0),
      }

    case 'CLEAR_CART':
      return { items: [], total: 0, itemCount: 0 }

    case 'CALCULATE_TOTALS': {
      const { total, itemCount } = state.items.reduce(
        (acc, item) => {
          const price = item.finalPrice || item.price
          acc.total += price * item.quantity
          acc.itemCount += item.quantity
          return acc
        },
        { total: 0, itemCount: 0 }
      )
      return { ...state, total, itemCount }
    }

    default:
      return state
  }
}

export const CartProvider = ({ children }) => {
  const [cartState, dispatch] = useReducer(cartReducer, null, readStoredCart)
  const hasPersistedRef = useRef(false)

  useEffect(() => {
    dispatch({ type: 'CALCULATE_TOTALS' })
  }, [cartState.items])

  useEffect(() => {
    if (!hasPersistedRef.current) {
      hasPersistedRef.current = true
      return
    }
    writeStoredCart(cartState)
  }, [cartState])

  const addToCart = (product, quantity = 1) => {
    try {
      dispatch({ type: 'ADD_ITEM', payload: { ...product, quantity } })
      toast.success('Added to cart')
    } catch (error) {
      devError('Error adding to cart:', error)
      toast.error('Failed to add to cart')
    }
  }

  const removeFromCart = (itemId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: itemId })
    toast.success('Removed from cart')
  }

  const updateQuantity = (itemId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: itemId, quantity } })
  }

  const updateCartItemQuantity = (cartId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { cartId, quantity } })
  }

  const removeCartItem = (cartId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { cartId } })
  }

  const isInCart = (itemId) => cartState.items.some((item) => item._id === itemId)

  const getItemQuantity = (itemId) => {
    const item = cartState.items.find((item) => item._id === itemId)
    return item ? item.quantity : 0
  }

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
    clearStoredCart()
    toast.success('Cart cleared')
  }

  const value = {
    cart: cartState,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateCartItemQuantity,
    removeCartItem,
    clearCart,
    isInCart,
    getItemQuantity,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
