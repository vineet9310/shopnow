import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Star, Compass, Percent, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetProductsQuery, useGetCategoriesQuery } from '../api/apiSlice';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';

const Home = () => {
  // Fetch newest featured products
  const { data: productsResponse, isLoading: productsLoading } = useGetProductsQuery({
    limit: 4,
    sort: 'newest'
  });
  const products = productsResponse?.data || [];

  // Fetch active sale products (fetch up to 6 for the hero slider)
  const { data: saleProductsResponse, isLoading: saleProductsLoading } = useGetProductsQuery({
    isOnSale: 'true',
    limit: 6
  });
  const saleProducts = saleProductsResponse?.data || [];

  // Fetch categories list
  const { data: categoriesResponse, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const categories = categoriesResponse?.data || [];

  // Slide state for premium Live Flash Sale mini-carousel
  const [currentSaleIndex, setCurrentSaleIndex] = React.useState(0);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  // Dynamic viewers traffic simulation (fluctuates between 135 and 165)
  const [viewersCount, setViewersCount] = React.useState(148);
  
  // Urgency low-stock countdown (decrements slowly, caps at 3 left)
  const [stockLeft, setStockLeft] = React.useState(7);

  // Real-time ticking countdown timer state (recycles when reaching 0)
  const [countdown, setCountdown] = React.useState({ hours: 2, minutes: 47, seconds: 35 });

  React.useEffect(() => {
    const viewersInterval = setInterval(() => {
      setViewersCount((prev) => {
        const delta = Math.floor(Math.random() * 7) - 3; // -3 to +3
        const nextVal = prev + delta;
        return Math.max(130, Math.min(170, nextVal));
      });
    }, 3000);

    const stockInterval = setInterval(() => {
      setStockLeft((prev) => {
        if (prev <= 3) return 3; // Cap at 3 left in stock
        return prev - (Math.random() > 0.8 ? 1 : 0); // slowly decrement
      });
    }, 8000);

    return () => {
      clearInterval(viewersInterval);
      clearInterval(stockInterval);
    };
  }, []);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.hours === 0 && prev.minutes === 0 && prev.seconds === 0) {
          return { hours: 2, minutes: 47, seconds: 35 };
        }
        let s = prev.seconds - 1;
        let m = prev.minutes;
        let h = prev.hours;
        if (s < 0) {
          s = 59;
          m -= 1;
        }
        if (m < 0) {
          m = 59;
          h -= 1;
        }
        return { hours: h, minutes: m, seconds: s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-cycle banner deal every 4 seconds
  React.useEffect(() => {
    if (saleProducts.length > 1) {
      const interval = setInterval(() => {
        setCurrentSaleIndex((prevIndex) => (prevIndex + 1) % saleProducts.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [saleProducts.length]);

  // Trigger smooth cross-fade slide animation on active card index change
  React.useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [currentSaleIndex]);

  const handlePrevSale = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSaleIndex((prevIndex) => (prevIndex - 1 + saleProducts.length) % saleProducts.length);
  };

  const handleNextSale = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentSaleIndex((prevIndex) => (prevIndex + 1) % saleProducts.length);
  };

  // Filter out any products that have discounts for a "Flash Sale" highlight section
  const discountedProducts = productsResponse?.data?.filter((p) => p.discount > 0) || [];

  // Theme-mapping configuration for premium, highly visual category cards
  const getCategoryStyles = (slug) => {
    switch (slug) {
      case 'spiritual-wellness':
        return {
          gradient: 'from-amber-500/[0.03] via-violet-500/[0.03] to-fuchsia-500/[0.03]',
          borderHover: 'hover:border-violet-300 hover:shadow-[0_20px_40px_rgba(139,92,246,0.06)]',
          iconBg: 'bg-violet-50 text-violet-600 border-violet-100 shadow-[inset_0_2px_4px_rgba(139,92,246,0.08)]',
          iconHover: 'group-hover:bg-violet-650 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(139,92,246,0.3)]',
          tag: 'text-violet-600 bg-violet-50 border-violet-100',
          arrowColor: 'text-violet-550',
          desc: 'Authentic Nepali beads, crystals, healing gems & spiritual wellness.'
        };
      case 'electronics-gadgets':
        return {
          gradient: 'from-blue-500/[0.03] via-cyan-500/[0.03] to-teal-500/[0.03]',
          borderHover: 'hover:border-cyan-300 hover:shadow-[0_20px_40px_rgba(6,182,212,0.06)]',
          iconBg: 'bg-cyan-50 text-cyan-600 border-cyan-100 shadow-[inset_0_2px_4px_rgba(6,182,212,0.08)]',
          iconHover: 'group-hover:bg-cyan-650 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]',
          tag: 'text-cyan-600 bg-cyan-50 border-cyan-100',
          arrowColor: 'text-cyan-550',
          desc: 'High-end A18/A19 series smartphones, multi-core processors & tech.'
        };
      case 'fashion-apparel':
        return {
          gradient: 'from-rose-500/[0.03] via-orange-500/[0.03] to-amber-500/[0.03]',
          borderHover: 'hover:border-rose-300 hover:shadow-[0_20px_40px_rgba(244,63,94,0.06)]',
          iconBg: 'bg-rose-50 text-rose-600 border-rose-100 shadow-[inset_0_2px_4px_rgba(244,63,94,0.08)]',
          iconHover: 'group-hover:bg-rose-650 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(244,63,94,0.3)]',
          tag: 'text-rose-600 bg-rose-50 border-rose-100',
          arrowColor: 'text-rose-550',
          desc: 'Premium designer collections, luxury garments & activewear.'
        };
      case 'home-living':
        return {
          gradient: 'from-emerald-500/[0.03] via-teal-500/[0.03] to-green-500/[0.03]',
          borderHover: 'hover:border-emerald-300 hover:shadow-[0_20px_40px_rgba(16,185,129,0.06)]',
          iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100 shadow-[inset_0_2px_4px_rgba(16,185,129,0.08)]',
          iconHover: 'group-hover:bg-emerald-650 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]',
          tag: 'text-emerald-600 bg-emerald-50 border-emerald-100',
          arrowColor: 'text-emerald-550',
          desc: 'Handcrafted natural soy wax candles & luxury spa aromatics.'
        };
      default:
        return {
          gradient: 'from-primary-500/[0.03] to-indigo-500/[0.03]',
          borderHover: 'hover:border-primary-300 hover:shadow-[0_20px_40px_rgba(99,102,241,0.06)]',
          iconBg: 'bg-primary-50 text-primary-600 border-primary-100 shadow-[inset_0_2px_4px_rgba(99,102,241,0.08)]',
          iconHover: 'group-hover:bg-primary-650 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(99,102,241,0.3)]',
          tag: 'text-primary-600 bg-primary-50 border-primary-100',
          arrowColor: 'text-primary-550',
          desc: 'Discover our handpicked catalogs & verified collections.'
        };
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Showcase Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-6">
        <section className="relative overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800 to-primary-950 text-white rounded-3xl py-10 sm:py-12 px-6 sm:px-10 lg:px-12 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse-slow"></div>

          {/* Floating Bubble Drifters for Wow Visual Depth */}
          <div className="absolute bottom-0 left-10 w-3 h-3 bg-amber-400/25 rounded-full animate-bubble-drift pointer-events-none" style={{ animationDelay: '0s', animationDuration: '12s' }}></div>
          <div className="absolute bottom-0 right-1/3 w-4 h-4 bg-primary-400/20 rounded-full animate-bubble-drift pointer-events-none" style={{ animationDelay: '3s', animationDuration: '16s' }}></div>
          <div className="absolute bottom-0 left-1/4 w-2 h-2 bg-violet-400/25 rounded-full animate-bubble-drift pointer-events-none" style={{ animationDelay: '6s', animationDuration: '10s' }}></div>
          <div className="absolute bottom-0 right-1/4 w-3.5 h-3.5 bg-rose-400/20 rounded-full animate-bubble-drift pointer-events-none" style={{ animationDelay: '9s', animationDuration: '14s' }}></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Text Column */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-4 sm:space-y-5 text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider text-primary-200">
                <Sparkles size={12} /> Discover Curated Collections
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black tracking-tight leading-tight bg-clip-text bg-gradient-to-r from-white via-white to-primary-200 animate-fade-in">
                Elevate Your Everyday Lifestyle
              </h1>
              <p className="text-xs sm:text-sm lg:text-base text-dark-300 leading-relaxed font-medium">
                Shop the finest selection of hand-knotted Nepali Rudrakshas, luxury fashion apparel, active smart fitness gadgets, and handcrafted ceramic kitchenware. Seamless transactions verified by Razorpay.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to="/products" className="btn-primary py-2.5 px-5 text-xs sm:text-sm font-bold shadow-lg hover:shadow-primary-500/20 transition-all duration-300">
                  Explore Catalog <ArrowRight size={15} />
                </Link>
                <a href="#categories" className="btn-secondary bg-white/5 hover:bg-white/15 text-white border-white/15 py-2.5 px-5 text-xs sm:text-sm font-semibold transition-all duration-300">
                  Browse Categories
                </a>
              </div>
            </div>

            {/* Right Live Sale Highlight Card */}
            <div className="lg:col-span-5 xl:col-span-4 w-full flex justify-center">
              {saleProducts && saleProducts.length > 0 ? (
                (() => {
                  const featuredSaleProduct = saleProducts[currentSaleIndex];
                  const discountPercent = featuredSaleProduct.mrp && featuredSaleProduct.salePrice
                    ? Math.round(((featuredSaleProduct.mrp - featuredSaleProduct.salePrice) / featuredSaleProduct.mrp) * 100)
                    : 0;

                  // Simulated Dynamic Scarcity percent (e.g. 70% to 90% based on title hash to be deterministic but look dynamic)
                  const scarcityPercent = 75 + (featuredSaleProduct.name.charCodeAt(0) % 15);

                  return (
                    <div className="w-full max-w-[340px] sm:max-w-sm relative group">
                      {/* Premium Breathing Aura Neon Halo */}
                      <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-amber-500/20 rounded-3xl blur-lg opacity-60 group-hover:opacity-100 group-hover:from-amber-500/30 group-hover:to-orange-500/30 transition duration-1000 group-hover:duration-300 animate-pulse-slow"></div>

                      {/* Main Luxury Glass Card */}
                      <div className="relative w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl overflow-hidden group hover:border-amber-500/35 transition-all duration-500 animate-gold-glow">
                        {/* Glossy shimmer sweep */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full skew-x-[-25deg] group-hover:animate-card-shimmer pointer-events-none"></div>
                        
                        {/* Glowing Amber background glow */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all duration-500"></div>
                        
                        {/* Live indicator & discount percentage */}
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex flex-wrap items-center gap-1.5 text-left">
                            <div className="flex items-center gap-1 bg-rose-500/15 border border-rose-500/30 text-rose-300 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase w-fit">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
                              </span>
                              LIVE DEAL
                            </div>
                            <span className="text-[9px] font-bold text-rose-350 bg-rose-950/40 border border-rose-900/30 px-2 py-0.5 rounded-md animate-pulse inline-block w-fit">
                              🚨 {stockLeft} LEFT!
                            </span>
                          </div>
                          
                          {discountPercent > 0 && (
                            <div className="bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-dark-950 font-black text-[10px] px-2 py-0.5 rounded-lg shadow-md border border-amber-300/30">
                              ⚡ {discountPercent}% OFF
                            </div>
                          )}
                        </div>

                        {/* Smooth Cross-Fade sliding Wrapper */}
                        <div className={`transition-all duration-300 transform ${
                          isTransitioning ? 'opacity-0 scale-95 translate-y-1 blur-xs' : 'opacity-100 scale-100 translate-y-0 blur-none'
                        }`}>
                          
                          {/* Elegant real-time ticking countdown timer */}
                          <div className="flex items-center justify-between bg-dark-950/60 backdrop-blur-md border border-white/10 rounded-xl p-2 mb-3">
                            <div className="flex items-center gap-1 text-white/70 text-[9px] font-extrabold uppercase tracking-widest">
                              <span className="text-amber-500 animate-pulse">⏰</span> Ends In:
                            </div>
                            <div className="flex items-center gap-1 font-mono text-[10px] sm:text-xs font-bold text-white">
                              <span className="bg-white/10 px-1.5 py-0.5 rounded text-amber-400 shadow-inner">
                                {String(countdown.hours).padStart(2, '0')}h
                              </span>
                              <span className="text-white/40">:</span>
                              <span className="bg-white/10 px-1.5 py-0.5 rounded text-amber-400 shadow-inner">
                                {String(countdown.minutes).padStart(2, '0')}m
                              </span>
                              <span className="text-white/40">:</span>
                              <span className="bg-white/10 px-1.5 py-0.5 rounded text-rose-400 shadow-inner animate-pulse-ring">
                                {String(countdown.seconds).padStart(2, '0')}s
                              </span>
                            </div>
                          </div>

                          {/* Product Image */}
                          <div className="relative overflow-hidden rounded-xl bg-dark-950 aspect-video mb-3 border border-white/5 group-hover:border-amber-500/20 transition-all duration-300 shadow-inner">
                            <Link to={`/products/${featuredSaleProduct.slug}`} className="block w-full h-full">
                              <img 
                                src={featuredSaleProduct.images[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'} 
                                alt={featuredSaleProduct.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-90"
                              />
                            </Link>
                            <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent opacity-60 pointer-events-none"></div>

                            {/* Manual Chevrons overlays visible on hover if multiple sales exist */}
                            {saleProducts.length > 1 && (
                              <>
                                <button
                                  onClick={handlePrevSale}
                                  className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-dark-950/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:bg-amber-50 hover:text-dark-950 hover:border-amber-500 transition-all duration-300 z-20 cursor-pointer"
                                  aria-label="Previous Deal"
                                >
                                  <ChevronLeft size={14} />
                                </button>
                                <button
                                  onClick={handleNextSale}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-dark-950/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:bg-amber-50 hover:text-dark-950 hover:border-amber-500 transition-all duration-300 z-20 cursor-pointer"
                                  aria-label="Next Deal"
                                >
                                  <ChevronRight size={14} />
                                </button>
                              </>
                            )}
                          </div>

                          <div className="mb-3">
                            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest block mb-0.5">
                              {featuredSaleProduct.brand}
                            </span>
                            <Link to={`/products/${featuredSaleProduct.slug}`} className="hover:text-amber-300 transition-colors">
                              <h3 className="font-extrabold text-white text-sm sm:text-base tracking-tight line-clamp-1 mb-1.5">
                                {featuredSaleProduct.name}
                              </h3>
                            </Link>
                            
                            <div className="flex items-baseline gap-1.5 mb-1.5">
                              <span className="text-lg font-black text-amber-400 text-shadow-amber bg-clip-text bg-gradient-to-r from-white via-amber-250 to-orange-400">
                                ₹{featuredSaleProduct.salePrice.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[10px] font-bold text-white/40 line-through">
                                ₹{featuredSaleProduct.mrp.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 animate-pulse">
                                Save ₹{(featuredSaleProduct.mrp - featuredSaleProduct.salePrice).toLocaleString('en-IN')}
                              </span>
                            </div>

                            {/* Scarcity Progress Bar */}
                            <div className="space-y-1 mt-1 mb-3">
                              <div className="flex justify-between items-center text-[9px] font-extrabold uppercase tracking-wider text-white/60">
                                <span className="flex items-center gap-1 text-orange-400 animate-pulse">
                                  🔥 Selling Fast
                                </span>
                                <span className="text-amber-400 font-mono">{scarcityPercent}% Claimed</span>
                              </div>
                              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden p-[1px] border border-white/5 shadow-inner">
                                <div 
                                  className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-full shadow-[0_0_6px_#f59e0b]"
                                  style={{ width: `${scarcityPercent}%` }}
                                ></div>
                              </div>
                              {/* Live Shoppers Counter */}
                              <div className="text-[8px] font-bold text-white/50 text-center tracking-wide mt-1 flex items-center justify-center gap-1">
                                <span>👥</span> <span className="text-amber-400 font-extrabold animate-pulse">{viewersCount}</span> shoppers viewing!
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Navigation indicator dots */}
                        {saleProducts.length > 1 && (
                          <div className="flex justify-center gap-1.5 mb-2.5 relative z-10">
                            {saleProducts.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setCurrentSaleIndex(idx);
                                }}
                                className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                                  idx === currentSaleIndex ? 'w-4 bg-amber-500' : 'w-1 bg-white/20 hover:bg-white/40'
                                }`}
                                aria-label={`Go to slide ${idx + 1}`}
                              />
                            ))}
                          </div>
                        )}

                        <Link 
                          to={`/products/${featuredSaleProduct.slug}`} 
                          className="relative z-10 w-full py-2 px-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-dark-950 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all duration-300 shadow-lg shadow-amber-500/10"
                        >
                          Claim Deal Now <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="w-full max-w-sm bg-white/5 border border-white/5 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-center items-center text-center py-10">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-white/50 border border-white/10 animate-bounce-slow">
                    <Percent size={28} />
                  </div>
                  <h3 className="font-bold text-white text-sm mb-1">Seasonal Promos Coming Soon</h3>
                  <p className="text-xs text-dark-300 max-w-[200px] leading-relaxed">
                    Turn on flash sale mode in admin products manager to highlight hot deals!
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Live Flash Sale Section */}
      {!saleProductsLoading && saleProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-8 bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-amber-500/10 rounded-3xl border border-amber-500/20 shadow-inner relative overflow-hidden">
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl animate-pulse"></div>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 relative z-10 px-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600"></span>
                </span>
                <span className="bg-rose-100 text-rose-700 text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md">
                  LIVE NOW
                </span>
              </div>
              <h2 className="text-3xl font-black text-dark-900 tracking-tight mt-1 flex items-center gap-1.5">
                ⚡ Flash Sale Highlights
              </h2>
              <p className="text-sm text-dark-500 mt-1">Exclusive limited-time savings on premium items, fully validated at checkout</p>
            </div>
            <Link to="/products?isOnSale=true" className="text-amber-600 font-extrabold text-sm flex items-center gap-1 hover:underline group">
              View All Offers <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10">
            {saleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 2. Dynamic Categories Quick Grid */}
      <section id="categories" className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-dark-900 tracking-tight">Shop by Category</h2>
          <p className="text-sm text-dark-500 mt-1">Select a category below to explore our verified, authentic collections</p>
        </div>

        {categoriesLoading ? (
          <Loader />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {categories.map((cat) => {
              const styles = getCategoryStyles(cat.slug);
              return (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  className={`group relative overflow-hidden bg-gradient-to-br ${styles.gradient} border border-dark-100 hover:bg-white rounded-3xl p-6 flex flex-col justify-between items-start text-left transition-all duration-500 transform hover:-translate-y-1.5 shadow-sm ${styles.borderHover}`}
                >
                  {/* Decorative glowing background halo that expands on hover */}
                  <div className="absolute -top-12 -right-12 w-28 h-28 bg-white/40 rounded-full blur-xl group-hover:scale-150 transition-all duration-700 pointer-events-none"></div>

                  <div className="space-y-4 w-full relative z-10">
                    {/* Floating circular icon container */}
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border transition-all duration-500 ${styles.iconBg} ${styles.iconHover} group-hover:scale-110 group-hover:rotate-3`}>
                      {cat.icon || '✨'}
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-extrabold text-dark-900 text-base sm:text-lg tracking-tight group-hover:text-primary-650 transition-colors duration-300">
                        {cat.name}
                      </h4>
                      <p className="text-xs text-dark-500 leading-relaxed font-medium">
                        {styles.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 w-full flex justify-between items-center border-t border-dark-50/50 mt-6 relative z-10">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 border rounded-full text-[9px] font-black tracking-wider uppercase transition-all duration-500 ${styles.tag}`}>
                      EXPLORE
                    </span>
                    <span className={`w-7 h-7 rounded-full bg-dark-50 border border-dark-100 flex items-center justify-center transition-all duration-300 transform group-hover:translate-x-1 ${styles.arrowColor} group-hover:bg-white group-hover:border-current`}>
                      <ArrowRight size={13} className="transition-transform group-hover:scale-110" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. New Arrivals Catalog Grid */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-8 border-b border-dark-100 pb-4">
          <div>
            <h2 className="text-2xl font-extrabold text-dark-900 tracking-tight">Featured New Arrivals</h2>
            <p className="text-sm text-dark-500 mt-1">Browse the latest additions freshly populated in our database</p>
          </div>
          <Link to="/products" className="text-primary-500 font-bold text-sm flex items-center gap-1 hover:underline">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {productsLoading ? (
          <Loader />
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-dark-400 font-medium">
            <Compass size={40} className="mx-auto text-dark-300 mb-2 animate-spin-slow" />
            <p>Catalog is currently empty.</p>
            <p className="text-xs">Run database seed script to populate products.</p>
          </div>
        )}
      </section>

      {/* 4. Banner Promotion: Flash Sale & Verification highlight */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Flash Deals Card */}
        <div className="bg-gradient-to-tr from-amber-500 to-orange-600 rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between shadow-lg relative overflow-hidden h-60">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          <div>
            <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider mb-2 inline-block">
              <Percent size={10} className="inline mr-1" /> Hot Deals
            </span>
            <h3 className="text-2xl font-black tracking-tight leading-snug">
              Save Big On Natural Gems & Wellness Goods
            </h3>
            <p className="text-xs text-amber-100 max-w-xs mt-1.5 leading-relaxed font-semibold">
              Enjoy savings of up to 50% on selected authentic crystals and hand-knotted meditators.
            </p>
          </div>
          <Link to="/products?sort=discount" className="btn-secondary bg-white text-orange-600 hover:bg-amber-50 border-transparent py-2 px-4 text-xs font-bold self-start mt-4 flex items-center gap-1 shadow-md">
            View Flash Deals <ArrowRight size={14} />
          </Link>
        </div>

        {/* Brand Guarantee Card */}
        <div className="bg-gradient-to-tr from-primary-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between shadow-lg relative overflow-hidden h-60">
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          <div>
            <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider mb-2 inline-block">
              <ShieldCheck size={10} className="inline mr-1" /> Buyer Protection
            </span>
            <h3 className="text-2xl font-black tracking-tight leading-snug">
              Razorpay Secured Sandbox Verification
            </h3>
            <p className="text-xs text-primary-100 max-w-xs mt-1.5 leading-relaxed font-semibold">
              Experience robust payments simulation safely with our smart signature verification HMAC algorithms. COD fallback included.
            </p>
          </div>
          <Link to="/products" className="btn-secondary bg-white text-primary-600 hover:bg-primary-50 border-transparent py-2 px-4 text-xs font-bold self-start mt-4 flex items-center gap-1 shadow-md">
            Start Safe Shop <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
