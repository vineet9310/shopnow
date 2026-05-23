import { createSlice, createSelector } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  itemsCount: 0,
  subtotal: 0,
  shippingFee: 0,
  tax: 0,
  grandTotal: 0
};

// Pricing helper to calculate totals matching server logic
const calculateTotals = (items) => {
  let subtotal = 0;
  let itemsCount = 0;

  items.forEach((item) => {
    // Check if product is populated or just an object, and if it's on sale
    let price = 0;
    if (item.product) {
      price = (item.product.isOnSale && item.product.salePrice > 0)
        ? Number(item.product.salePrice)
        : Number(item.product.price || 0);
    }
    subtotal += price * item.qty;
    itemsCount += item.qty;
  });

  const tax = Math.round(subtotal * 0.18); // 18% standard GST
  const shippingFee = subtotal > 1500 || subtotal === 0 ? 0 : 99; // Free shipping above 1500
  const grandTotal = subtotal + tax + shippingFee;

  return {
    subtotal,
    itemsCount,
    shippingFee,
    tax,
    grandTotal
  };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action) => {
      const items = action.payload || [];
      state.items = items;
      
      // Calculate totals
      const totals = calculateTotals(items);
      state.itemsCount = totals.itemsCount;
      state.subtotal = totals.subtotal;
      state.shippingFee = totals.shippingFee;
      state.tax = totals.tax;
      state.grandTotal = totals.grandTotal;
    },
    clearCart: (state) => {
      state.items = [];
      state.itemsCount = 0;
      state.subtotal = 0;
      state.shippingFee = 0;
      state.tax = 0;
      state.grandTotal = 0;
    }
  }
});

export const { setCart, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
export const selectCartItems = (state) => state.cart.items;

const selectCartState = (state) => state.cart;

export const selectCartTotals = createSelector(
  selectCartState,
  (cart) => ({
    itemsCount: cart.itemsCount,
    subtotal: cart.subtotal,
    shippingFee: cart.shippingFee,
    tax: cart.tax,
    grandTotal: cart.grandTotal
  })
);
