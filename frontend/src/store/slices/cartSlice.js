import { createSlice } from '@reduxjs/toolkit';
import { calculateItemTotal } from '../../utils/helpers';

const initialState = {
  items: [],
  totalAmount: 0,
  totalQuantity: 0,
};

// Helper to generate a unique ID based on item options
const generateCartItemId = (item, options) => {
  return `${item._id}-${JSON.stringify(options)}`;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { foodItem, selectedOptions, quantity } = action.payload;
      
      // Construct a cleaner options object for the cart item
      // We store exactly what's needed for display and calculation
      const cartItemOptions = {
        selectedSize: selectedOptions.selectedSize,
        selectedRadioOptions: selectedOptions.selectedRadio,
        selectedAddons: selectedOptions.selectedAddons,
        selectedDrinks: selectedOptions.selectedDrinks,
        drinkOptions: foodItem.options?.drinks || [] // Needed for recalculation if price changes, though usually we snapshot price
      };

      const cartItemId = generateCartItemId(foodItem, cartItemOptions);
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);

      // Calculate price per unit with current options
      const unitPrice = calculateItemTotal({
        basePrice: foodItem.basePrice,
        selectedSize: cartItemOptions.selectedSize,
        selectedRadioOptions: cartItemOptions.selectedRadioOptions,
        selectedAddons: cartItemOptions.selectedAddons,
        selectedDrinks: cartItemOptions.selectedDrinks,
        drinkOptions: cartItemOptions.drinkOptions,
        quantity: 1 // Calculate unit price
      });

      if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.totalPrice = unitPrice * existingItem.quantity;
      } else {
        state.items.push({
          cartItemId,
          foodId: foodItem._id,
          name: foodItem.name,
          image: foodItem.image,
          basePrice: foodItem.basePrice,
          options: cartItemOptions,
          unitPrice,
          quantity: quantity,
          totalPrice: unitPrice * quantity,
        });
      }

      state.totalQuantity += quantity;
      state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
    },

    removeFromCart(state, action) {
      const cartItemId = action.payload;
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);

      if (existingItem) {
        state.items = state.items.filter(item => item.cartItemId !== cartItemId);
        state.totalQuantity -= existingItem.quantity;
        state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
      }
    },

    increaseQuantity(state, action) {
      const cartItemId = action.payload;
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);

      if (existingItem) {
        existingItem.quantity++;
        existingItem.totalPrice = existingItem.unitPrice * existingItem.quantity;
        state.totalQuantity++;
        state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
      }
    },

    decreaseQuantity(state, action) {
      const cartItemId = action.payload;
      const existingItem = state.items.find(item => item.cartItemId === cartItemId);

      if (existingItem) {
        if (existingItem.quantity === 1) {
          state.items = state.items.filter(item => item.cartItemId !== cartItemId);
        } else {
          existingItem.quantity--;
          existingItem.totalPrice = existingItem.unitPrice * existingItem.quantity;
        }
        state.totalQuantity--;
        state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
      }
    },

    clearCart(state) {
      state.items = [];
      state.totalAmount = 0;
      state.totalQuantity = 0;
    },
  },
});

export const { addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
