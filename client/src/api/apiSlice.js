import { createApi } from '@reduxjs/toolkit/query/react';
import axiosClient from '../utils/axios';

// Custom Axios-based base query wrapper for RTK Query
const axiosBaseQuery = () => async ({ url, method = 'GET', body, params }) => {
  try {
    const result = await axiosClient({
      url,
      method,
      data: body,
      params
    });
    return { data: result };
  } catch (axiosError) {
    return {
      error: {
        status: axiosError.status || 500,
        message: axiosError.message || 'REST API query execution failure'
      }
    };
  }
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Product', 'Category', 'Cart', 'Order', 'User', 'Admin', 'Coupon'],
  endpoints: (builder) => ({
    // --- PRODUCT ENDPOINTS ---
    getProducts: builder.query({
      query: (params) => ({ url: '/products', method: 'GET', params }),
      providesTags: ['Product']
    }),
    getProductBySlug: builder.query({
      query: (slug) => ({ url: `/products/${slug}`, method: 'GET' }),
      providesTags: (result, error, slug) => [{ type: 'Product', id: slug }]
    }),
    createProduct: builder.mutation({
      query: (productData) => ({ url: '/products', method: 'POST', body: productData }),
      invalidatesTags: ['Product', 'Admin']
    }),
    updateProduct: builder.mutation({
      query: ({ id, productData }) => ({ url: `/products/${id}`, method: 'PUT', body: productData }),
      invalidatesTags: (result, error, { id }) => ['Product', 'Admin', { type: 'Product', id }]
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Product', 'Admin']
    }),

    // --- CATEGORY ENDPOINTS ---
    getCategories: builder.query({
      query: () => ({ url: '/categories', method: 'GET' }),
      providesTags: ['Category']
    }),
    createCategory: builder.mutation({
      query: (catData) => ({ url: '/categories', method: 'POST', body: catData }),
      invalidatesTags: ['Category']
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category']
    }),

    // --- CART ENDPOINTS ---
    getCart: builder.query({
      query: () => ({ url: '/cart', method: 'GET' }),
      providesTags: ['Cart']
    }),
    updateCartItem: builder.mutation({
      query: (itemData) => ({ url: '/cart/item', method: 'POST', body: itemData }),
      invalidatesTags: ['Cart']
    }),
    removeCartItem: builder.mutation({
      query: (productId) => ({ url: `/cart/item/${productId}`, method: 'DELETE' }),
      invalidatesTags: ['Cart']
    }),

    // --- ORDER ENDPOINTS ---
    createOrder: builder.mutation({
      query: (orderData) => ({ url: '/orders', method: 'POST', body: orderData }),
      invalidatesTags: ['Cart', 'Order', 'Admin']
    }),
    verifyPayment: builder.mutation({
      query: (paymentData) => ({ url: '/orders/verify', method: 'POST', body: paymentData }),
      invalidatesTags: ['Cart', 'Order', 'Admin', 'Product']
    }),
    getMyOrders: builder.query({
      query: () => ({ url: '/orders/my', method: 'GET' }),
      providesTags: ['Order']
    }),
    getOrderById: builder.query({
      query: (id) => ({ url: `/orders/${id}`, method: 'GET' }),
      providesTags: (result, error, id) => [{ type: 'Order', id }]
    }),
    cancelOrder: builder.mutation({
      query: (id) => ({ url: `/orders/${id}/cancel`, method: 'POST' }),
      invalidatesTags: (result, error, id) => ['Order', 'Product', 'Admin', { type: 'Order', id }]
    }),

    // --- ADMIN SYSTEM ENDPOINTS ---
    getAdminStats: builder.query({
      query: () => ({ url: '/admin/stats', method: 'GET' }),
      providesTags: ['Admin']
    }),
    getAllOrders: builder.query({
      query: (params) => ({ url: '/admin/orders', method: 'GET', params }),
      providesTags: ['Order']
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, status, note }) => ({ 
        url: `/admin/orders/${id}/status`, 
        method: 'PUT', 
        body: { status, note } 
      }),
      invalidatesTags: (result, error, { id }) => ['Order', 'Admin', 'Product', { type: 'Order', id }]
    }),
    getAllUsers: builder.query({
      query: () => ({ url: '/admin/users', method: 'GET' }),
      providesTags: ['User']
    }),

    // --- COUPON ENDPOINTS ---
    getCoupons: builder.query({
      query: () => ({ url: '/coupons', method: 'GET' }),
      providesTags: ['Coupon']
    }),
    getActiveCoupons: builder.query({
      query: () => ({ url: '/coupons/active', method: 'GET' }),
      providesTags: ['Coupon']
    }),
    createCoupon: builder.mutation({
      query: (couponData) => ({ url: '/coupons', method: 'POST', body: couponData }),
      invalidatesTags: ['Coupon']
    }),
    deleteCoupon: builder.mutation({
      query: (id) => ({ url: `/coupons/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Coupon']
    }),
    validateCoupon: builder.mutation({
      query: (validationData) => ({ url: '/coupons/validate', method: 'POST', body: validationData })
    })
  })
});

export const {
  useGetProductsQuery,
  useGetProductBySlugQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  
  useCreateOrderMutation,
  useVerifyPaymentMutation,
  useGetMyOrdersQuery,
  useGetOrderByIdQuery,
  useCancelOrderMutation,
  
  useGetAdminStatsQuery,
  useGetAllOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetAllUsersQuery,

  useGetCouponsQuery,
  useGetActiveCouponsQuery,
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useValidateCouponMutation
} = apiSlice;
