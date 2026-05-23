import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, ChevronLeft, CreditCard } from 'lucide-react';
import { 
  useGetCartQuery, 
  useUpdateCartItemMutation, 
  useRemoveCartItemMutation 
} from '../api/apiSlice';
import { selectIsAuthenticated } from '../redux/slices/authSlice';
import { setCart, selectCartItems, selectCartTotals } from '../redux/slices/cartSlice';
import Loader from '../components/common/Loader';

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Fetch cart query (skip if not logged in)
  const { data: cartResponse, isLoading, refetch } = useGetCartQuery(undefined, {
    skip: !isAuthenticated,
  });

  const [updateCartItem, { isLoading: isUpdating }] = useUpdateCartItemMutation();
  const [removeCartItem] = useRemoveCartItemMutation();

  const cartItems = useSelector(selectCartItems);
  const { subtotal, shippingFee, tax, grandTotal } = useSelector(selectCartTotals);

  // Sync server cart state with Redux store
  useEffect(() => {
    if (cartResponse?.data?.items) {
      dispatch(setCart(cartResponse.data.items));
    }
  }, [cartResponse, dispatch]);

  // Refetch cart on mount to ensure fresh state
  useEffect(() => {
    if (isAuthenticated) {
      refetch();
    }
  }, [isAuthenticated, refetch]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-8 space-y-6">
          <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto text-primary-500">
            <ShoppingBag size={28} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-dark-900">Your Shopping Bag is Locked</h2>
            <p className="text-dark-600 text-sm">
              Please sign in to your ShopNow profile to retrieve and edit your active shopping cart.
            </p>
          </div>
          <Link to="/login" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            Sign In to Profile <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  const handleQtyChange = async (productId, currentQty, amount) => {
    const newQty = currentQty + amount;
    if (newQty < 1) return;
    
    try {
      const res = await updateCartItem({ productId, qty: newQty }).unwrap();
      if (res?.data?.items) {
        dispatch(setCart(res.data.items));
      }
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      const res = await removeCartItem(productId).unwrap();
      if (res?.data?.items) {
        dispatch(setCart(res.data.items));
      }
    } catch (err) {
      console.error('Failed to remove cart item:', err);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-lg mx-auto p-12 space-y-6">
          <div className="w-20 h-20 bg-dark-50 rounded-full flex items-center justify-center mx-auto text-dark-400">
            <ShoppingBag size={36} />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-dark-900 tracking-tight">Your Cart is Empty</h2>
            <p className="text-dark-600 text-sm">
              You haven't added any curated products to your shopping bag yet.
            </p>
          </div>
          <Link to="/products" className="btn-primary inline-flex items-center gap-2 py-3 px-8">
            Explore Curated Collections <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight mb-8">
        Shopping Cart <span className="text-sm font-medium text-dark-500">({cartItems.length} items)</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Cart Items list */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => {
            const product = item.product;
            if (!product) return null;
            
            const isOutOfStock = product.stock <= 0;
            const isLowStock = product.stock > 0 && product.stock <= 5;

            return (
              <div 
                key={item._id || product._id}
                className="glass-card bg-white border border-dark-100 p-4 sm:p-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center relative"
              >
                <div className="flex gap-4 items-center">
                  <div className="w-20 h-20 bg-dark-50 border border-dark-100 rounded-xl flex items-center justify-center p-2 shrink-0">
                    <img 
                      src={product.images?.[0] || 'https://via.placeholder.com/100x100?text=Product'} 
                      alt={product.name} 
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-primary-500 uppercase tracking-wider bg-primary-50 px-2 py-0.5 rounded">
                      {product.category?.name || 'Category'}
                    </span>
                    <h3 className="text-sm font-bold text-dark-900 hover:text-primary-500 transition-colors line-clamp-1">
                      <Link to={`/products/${product.slug}`}>{product.name}</Link>
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-dark-900">
                        ₹{((product.isOnSale && product.salePrice > 0) ? product.salePrice : product.price).toLocaleString('en-IN')}
                      </span>
                      {(product.isOnSale && product.salePrice > 0) ? (
                        <>
                          <span className="text-xs text-dark-400 line-through">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[9px] bg-rose-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                            ⚡ Sale Price
                          </span>
                        </>
                      ) : product.mrp > product.price ? (
                        <span className="text-xs text-dark-400 line-through">
                          ₹{product.mrp.toLocaleString('en-IN')}
                        </span>
                      ) : null}
                    </div>
                    {isLowStock && (
                      <span className="text-[10px] font-semibold text-amber-600 block">
                        Only {product.stock} items left in stock!
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-4 sm:pt-0">
                  {/* Quantity control */}
                  <div className="flex items-center border border-dark-200 rounded-xl bg-white overflow-hidden h-9">
                    <button 
                      onClick={() => handleQtyChange(product._id, item.qty, -1)}
                      disabled={item.qty <= 1 || isUpdating}
                      className="px-3 hover:bg-dark-50 text-dark-700 font-bold transition-colors disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-xs font-bold text-dark-900">
                      {item.qty}
                    </span>
                    <button 
                      onClick={() => handleQtyChange(product._id, item.qty, 1)}
                      disabled={item.qty >= product.stock || isUpdating}
                      className="px-3 hover:bg-dark-50 text-dark-700 font-bold transition-colors disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  {/* Total price & remove */}
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="block text-xs text-dark-400">Total</span>
                      <span className="text-sm font-black text-dark-900">
                        ₹{(((product.isOnSale && product.salePrice > 0) ? product.salePrice : product.price) * item.qty).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button 
                      onClick={() => handleRemoveItem(product._id)}
                      className="p-2 text-dark-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      title="Remove product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="pt-2">
            <Link to="/products" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary-500 uppercase tracking-widest hover:text-primary-600">
              <ChevronLeft size={14} /> Continue Shopping
            </Link>
          </div>
        </div>

        {/* Right Side: Order Summary Panel */}
        <div className="lg:col-span-4 glass-card bg-white border border-dark-100 p-6 space-y-6 lg:sticky lg:top-24 h-fit">
          <h3 className="text-lg font-extrabold text-dark-900 tracking-tight">Order Summary</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-dark-600">
              <span>Items Subtotal</span>
              <span className="font-bold text-dark-900">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-dark-600">
              <span>Shipping Fee</span>
              {shippingFee === 0 ? (
                <span className="text-green-600 font-extrabold uppercase text-xs bg-green-50 px-2 py-0.5 rounded">FREE</span>
              ) : (
                <span className="font-bold text-dark-900">₹{shippingFee.toLocaleString('en-IN')}</span>
              )}
            </div>
            <div className="flex justify-between text-dark-600">
              <span>GST (18% standard)</span>
              <span className="font-bold text-dark-900">₹{tax.toLocaleString('en-IN')}</span>
            </div>
            
            {shippingFee > 0 && (
              <p className="text-[10px] text-primary-500 font-medium pt-1">
                💡 Add ₹{(1500 - subtotal).toLocaleString('en-IN')} more to unlock FREE shipping!
              </p>
            )}

            <hr className="border-dark-100 my-2" />

            <div className="flex justify-between items-baseline pt-2">
              <span className="text-base font-extrabold text-dark-900">Grand Total</span>
              <span className="text-2xl font-black text-primary-500">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button 
            onClick={() => navigate('/checkout')}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 font-bold text-sm tracking-wide shadow-md"
          >
            Proceed to Checkout <ArrowRight size={16} />
          </button>

          {/* Safe Checkout trust signifiers */}
          <div className="pt-2 flex flex-col gap-2.5">
            <div className="flex gap-2 items-center text-xs text-dark-600 bg-dark-50 p-3 rounded-xl border border-dark-100">
              <ShieldCheck size={18} className="text-primary-500 shrink-0" />
              <span>
                <strong>100% Secure Payments</strong> processed securely via Razorpay or cash delivery fallback.
              </span>
            </div>
            <div className="flex gap-2 items-center text-xs text-dark-600 bg-dark-50 p-3 rounded-xl border border-dark-100">
              <CreditCard size={18} className="text-primary-500 shrink-0" />
              <span>
                <strong>Flexible Options:</strong> pay using credit/debit cards, UPI, net banking, or pay cash on delivery.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
