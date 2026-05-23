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
    <div className="glass-card bg-white border border-dark-100 hover:shadow-premium group transition-all duration-350 relative overflow-hidden flex flex-col h-full rounded-2xl">
      {/* Discount Badge floating */}
      {isOnSale ? (
        <span className="absolute top-3.5 left-3.5 bg-gradient-to-r from-amber-500 to-rose-600 text-white font-extrabold text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full z-10 shadow-md animate-bounce flex items-center gap-1">
          ⚡ SALE
        </span>
      ) : hasDiscount ? (
        <span className="absolute top-3.5 left-3.5 bg-primary-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full z-10 shadow-sm animate-pulse">
          {product.discount}% OFF
        </span>
      ) : null}

      {/* Out of Stock overlay */}
      {product.stock === 0 && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-10">
          <span className="bg-red-100 border border-red-200 text-red-700 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl shadow-sm">
            Sold Out
          </span>
        </div>
      )}

      {/* Product Image section */}
      <Link to={`/products/${product.slug}`} className="relative block overflow-hidden bg-dark-50 aspect-square group">
        <img
          src={product.images[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=85'}
          alt={product.name}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Quick hover action card */}
        <div className="absolute inset-0 bg-dark-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <div className="p-3 bg-white text-dark-800 rounded-xl hover:bg-primary-500 hover:text-white transition-colors duration-200 shadow-premium">
            <Eye size={18} />
          </div>
        </div>
      </Link>

      {/* Product Information details */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow">
        <span className="text-[10px] uppercase tracking-widest font-extrabold text-dark-400 mb-1 inline-block">
          {product.category?.name || 'Category'}
        </span>
        
        <Link to={`/products/${product.slug}`} className="hover:text-primary-500 transition-colors duration-200">
          <h3 className="text-sm font-bold text-dark-900 line-clamp-1 leading-snug">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-[11px] text-dark-500 font-semibold mt-0.5 mb-3">
          By {product.brand}
        </p>

        {/* Pricing & Cart Button row */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-dark-100/60">
          <div className="flex flex-col">
            <span className={`text-base font-extrabold tracking-tight ${isOnSale ? 'text-amber-600' : 'text-dark-900'}`}>
              ₹{currentPrice.toLocaleString('en-IN')}
            </span>
            {isSlashed && (
              <span className="text-[11px] text-dark-400 line-through">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={product.stock === 0}
            className="p-2.5 bg-primary-50 text-primary-500 hover:bg-primary-500 hover:text-white disabled:bg-dark-100 disabled:text-dark-400 rounded-xl transition-all duration-350 shadow-sm hover:scale-[1.05]"
            title="Add to shopping cart"
          >
            <ShoppingCart size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
