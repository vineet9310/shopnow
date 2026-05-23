import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { apiSlice } from '../../api/apiSlice';
import { setCart } from '../../redux/slices/cartSlice';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const [updateCart] = apiSlice.useUpdateCartItemMutation();

  const handleQuickAdd = async (e) => {
    e.preventDefault(); // Stop navigation to details page
    try {
      const result = await updateCart({ productId: product._id, qty: 1 }).unwrap();
      dispatch(setCart(result.data.items));
      alert(`${product.name} added to cart!`);
    } catch (err) {
      console.error('Quick Add Failed:', err);
      alert(err.message || 'Failed to add item to cart. Are you logged in?');
    }
  };

  const isOnSale = product.isOnSale && product.salePrice > 0;
  const hasDiscount = product.discount > 0;
  const currentPrice = isOnSale ? product.salePrice : product.price;
  const originalPrice = isOnSale ? product.price : product.mrp;
  const isSlashed = isOnSale || hasDiscount;

  return (
    <div className="group relative bg-white border border-dark-100 hover:border-primary-300/70 rounded-2xl hover:shadow-[0_20px_40px_rgba(107,114,241,0.08)] transition-all duration-500 ease-out flex flex-col h-full overflow-hidden">
      {/* Floating Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
        {isOnSale ? (
          <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white font-extrabold text-[8px] uppercase tracking-widest px-2.5 py-1 rounded-lg shadow-md border border-amber-300/30 flex items-center gap-1 animate-pulse-ring">
            ⚡ FLASH SALE
          </span>
        ) : hasDiscount ? (
          <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 font-black text-[9px] uppercase px-2 py-0.5 rounded-md">
            Save {product.discount}%
          </span>
        ) : null}
      </div>

      {/* Out of Stock overlay */}
      {product.stock === 0 && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center z-20">
          <span className="bg-red-50 border border-red-200 text-red-600 text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-xl shadow-sm">
            Sold Out
          </span>
        </div>
      )}

      {/* Product Image section */}
      <div className="relative overflow-hidden bg-dark-50 aspect-square shrink-0">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=85'}
            alt={product.name}
            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Glossy sweep shine overlay on card hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full skew-x-[-25deg] group-hover:animate-card-shimmer pointer-events-none"></div>
        
        {/* Quick hover action overlay */}
        <div className="absolute inset-0 bg-dark-950/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-all duration-400 flex items-center justify-center gap-3">
          <Link
            to={`/products/${product.slug}`}
            className="p-3 bg-white text-dark-800 rounded-xl hover:bg-primary-500 hover:text-white transition-all duration-300 hover:scale-110 shadow-premium flex items-center justify-center"
            title="Quick View"
          >
            <Eye size={17} />
          </Link>
          <button
            onClick={handleQuickAdd}
            disabled={product.stock === 0}
            className="p-3 bg-white text-dark-800 rounded-xl hover:bg-primary-500 hover:text-white disabled:opacity-50 transition-all duration-300 hover:scale-110 shadow-premium flex items-center justify-center"
            title="Quick Add to Cart"
          >
            <ShoppingCart size={17} />
          </button>
        </div>
      </div>

      {/* Product Information details */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[9px] uppercase tracking-widest font-extrabold text-dark-400">
            {product.category?.name || 'Curated'}
          </span>
          {product.ratingAvg > 0 && (
            <div className="flex items-center gap-0.5 text-[9px] font-extrabold text-amber-500">
              <span>★</span>
              <span>{product.ratingAvg.toFixed(1)}</span>
            </div>
          )}
        </div>
        
        <Link to={`/products/${product.slug}`} className="hover:text-primary-500 transition-colors duration-200 text-left">
          <h3 className="text-xs sm:text-sm font-extrabold text-dark-900 line-clamp-1 leading-snug tracking-tight">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-[10px] text-dark-400 font-semibold mt-0.5 mb-4 text-left">
          By {product.brand}
        </p>

        {/* Pricing & Cart Button row */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-dark-100/60">
          <div className="flex flex-col text-left">
            <span className={`text-base font-black tracking-tight ${isOnSale ? 'text-rose-600' : 'text-dark-900'}`}>
              ₹{currentPrice.toLocaleString('en-IN')}
            </span>
            {isSlashed && (
              <span className="text-[10px] text-dark-400 line-through font-bold mt-0.5">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={product.stock === 0}
            className="p-2.5 bg-primary-50 text-primary-500 hover:bg-primary-500 hover:text-white disabled:bg-dark-100 disabled:text-dark-400 rounded-xl transition-all duration-350 shadow-sm hover:scale-[1.08] active:scale-[0.98]"
            title="Add to shopping cart"
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
