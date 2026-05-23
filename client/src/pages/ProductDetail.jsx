import React, { useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  ShoppingBag, 
  ChevronLeft, 
  Star, 
  Check, 
  AlertTriangle, 
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import { 
  useGetProductBySlugQuery, 
  useUpdateCartItemMutation, 
  useGetProductsQuery 
} from '../api/apiSlice';
import { selectIsAuthenticated } from '../redux/slices/authSlice';
import Loader from '../components/common/Loader';
import ProductCard from '../components/product/ProductCard';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  
  const { data: productResponse, isLoading, error } = useGetProductBySlugQuery(slug);
  const product = productResponse?.data;
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  const [updateCartItem, { isLoading: isUpdatingCart }] = useUpdateCartItemMutation();

  // Fetch related products (products in the same category)
  const categorySlug = product?.category?.slug;
  const { data: relatedResponse } = useGetProductsQuery(
    { category: categorySlug, limit: 5 },
    { skip: !categorySlug }
  );
  
  const relatedProducts = relatedResponse?.data?.filter(p => p._id !== product?._id).slice(0, 4) || [];

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-8 space-y-4">
          <AlertTriangle className="mx-auto text-amber-500" size={48} />
          <h2 className="text-2xl font-bold text-dark-900">Product Not Found</h2>
          <p className="text-dark-600 text-sm">
            The item you are searching for might have been removed or does not exist.
          </p>
          <Link to="/products" className="btn-primary inline-flex items-center gap-2 py-2 px-6">
            <ChevronLeft size={16} /> Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      // Store redirect URL
      navigate('/login', { state: { from: location } });
      return;
    }

    try {
      await updateCartItem({ productId: product._id, qty: quantity }).unwrap();
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    } catch (err) {
      console.error('Failed to add item to cart:', err);
    }
  };

  const handleQtyChange = (val) => {
    const newQty = Math.max(1, Math.min(product.stock, val));
    setQuantity(newQty);
  };

  // Determine stock labels
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const effectivePrice = (product.isOnSale && product.salePrice > 0) ? product.salePrice : product.price;

  const discountPercent = product.mrp > effectivePrice 
    ? Math.round(((product.mrp - effectivePrice) / product.mrp) * 100) 
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Back link */}
      <div>
        <Link to="/products" className="inline-flex items-center text-xs font-extrabold text-primary-500 uppercase tracking-widest hover:text-primary-600 transition-colors">
          <ChevronLeft size={16} /> Back to Catalog
        </Link>
      </div>

      {/* Main product view grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Side: Images Panel */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card overflow-hidden bg-white border border-dark-100 flex items-center justify-center p-4 relative aspect-[4/3] sm:aspect-[16/10]">
            <img 
              src={product.images[activeImageIndex]?.url || 'https://via.placeholder.com/600x400?text=Product+Image'} 
              alt={product.name}
              className="max-h-[400px] w-auto object-contain hover:scale-105 transition-transform duration-500"
            />
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-gradient-to-r from-amber-500 to-orange-500 text-dark-950 font-black text-xs px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md animate-pulse-slow">
                {product.isOnSale ? '⚡ SALE ' : ''}{discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Thumbnails row */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden bg-white border flex items-center justify-center p-1 transition-all ${
                    activeImageIndex === idx 
                      ? 'border-primary-500 ring-2 ring-primary-500/20' 
                      : 'border-dark-200 hover:border-dark-400'
                  }`}
                >
                  <img src={img.url} alt={`${product.name} thumbnail ${idx + 1}`} className="max-h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Details Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <span className="inline-block text-xs font-extrabold text-primary-500 uppercase tracking-widest bg-primary-50 px-2.5 py-1 rounded-md">
              {product.category?.name || 'Curated'}
            </span>
            <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight leading-tight">
              {product.name}
            </h1>
            
            {/* Reviews overview (mocked premium stats) */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex text-amber-400">
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" className="opacity-40" />
              </div>
              <span className="text-xs font-bold text-dark-500">(4.8 / 5.0)</span>
              <span className="text-xs text-dark-400">|</span>
              <span className="text-xs font-medium text-primary-500 hover:underline cursor-pointer">
                12 Verified Reviews
              </span>
            </div>
          </div>

          <hr className="border-dark-100" />

          {/* Price details */}
          <div className="flex flex-col gap-2">
            {product.isOnSale && product.salePrice > 0 && (
              <div className="flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-700 px-3 py-1 rounded-lg text-xs font-black tracking-wider uppercase self-start animate-pulse">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                </span>
                LIVE FLASH SALE PRICE
              </div>
            )}
            <div className="flex items-baseline gap-4">
              <span className="text-3xl font-black text-dark-900">
                ₹{effectivePrice.toLocaleString('en-IN')}
              </span>
              {product.mrp > effectivePrice && (
                <>
                  <span className="text-lg text-dark-400 line-through">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-extrabold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                    Save ₹{(product.mrp - effectivePrice).toLocaleString('en-IN')} ({discountPercent}% OFF)
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-dark-900 uppercase tracking-wider">Product Highlights</h3>
            <p className="text-sm text-dark-600 leading-relaxed">
              {product.description || 'Elevate your aesthetic standards with this carefully selected premium product. Designed for durability, maximum utility, and optimized styling in everyday use.'}
            </p>
          </div>

          {/* Stock state check */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-dark-700">Availability:</span>
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-red-600 bg-red-50 px-2.5 py-1 rounded-full uppercase">
                  <AlertTriangle size={12} /> Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full uppercase animate-pulse-slow">
                  <AlertTriangle size={12} /> Low Stock (Only {product.stock} items left!)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase">
                  <Check size={12} /> In Stock
                </span>
              )}
            </div>

            {/* Qty selection & Cart button */}
            {!isOutOfStock && (
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <div className="flex items-center border border-dark-200 rounded-xl bg-white overflow-hidden self-start sm:self-auto h-12">
                  <button 
                    onClick={() => handleQtyChange(quantity - 1)}
                    disabled={quantity <= 1}
                    className="px-4 hover:bg-dark-50 text-dark-700 font-bold transition-colors disabled:opacity-40 h-full"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-dark-900">
                    {quantity}
                  </span>
                  <button 
                    onClick={() => handleQtyChange(quantity + 1)}
                    disabled={quantity >= product.stock}
                    className="px-4 hover:bg-dark-50 text-dark-700 font-bold transition-colors disabled:opacity-40 h-full"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isUpdatingCart}
                  className={`flex-1 h-12 rounded-xl flex items-center justify-center gap-2 font-bold text-sm tracking-wide transition-all shadow-md active:scale-[0.98] ${
                    isAdded 
                      ? 'bg-green-600 text-white hover:bg-green-700' 
                      : 'bg-primary-600 hover:bg-primary-700 text-white'
                  }`}
                >
                  {isUpdatingCart ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : isAdded ? (
                    <>
                      <Check size={16} /> Added to Cart!
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} /> Add to Shopping Bag
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          <hr className="border-dark-100" />

          {/* Premium trust badges */}
          <div className="grid grid-cols-3 gap-3 text-center pt-2">
            <div className="p-3 bg-dark-50 rounded-xl space-y-1">
              <Truck size={18} className="mx-auto text-primary-500" />
              <span className="block text-[10px] font-extrabold text-dark-700 uppercase">Fast Delivery</span>
              <span className="block text-[9px] text-dark-400">Pan India Delivery</span>
            </div>
            <div className="p-3 bg-dark-50 rounded-xl space-y-1">
              <RotateCcw size={18} className="mx-auto text-primary-500" />
              <span className="block text-[10px] font-extrabold text-dark-700 uppercase">7-Day Return</span>
              <span className="block text-[9px] text-dark-400">Easy replacement</span>
            </div>
            <div className="p-3 bg-dark-50 rounded-xl space-y-1">
              <ShieldCheck size={18} className="mx-auto text-primary-500" />
              <span className="block text-[10px] font-extrabold text-dark-700 uppercase">Safe Checkout</span>
              <span className="block text-[9px] text-dark-400">Razorpay Encrypted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Products Carousel / Grid */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-dark-100">
          <div>
            <h2 className="text-xl font-black text-dark-900 tracking-tight">You May Also Like</h2>
            <p className="text-xs text-dark-500 mt-1">Carefully selected items that fit this collection category</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
