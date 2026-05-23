import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Compass, Percent, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetProductsQuery, useGetCategoriesQuery } from '../api/apiSlice';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';

const Home = () => {
  // Fetch newest featured products
  const { data: productsResponse, isLoading: productsLoading } = useGetProductsQuery({
    limit: 8,
    sort: 'newest'
  });
  const products = productsResponse?.data || [];

  // Fetch active sale products
  const { data: saleProductsResponse, isLoading: saleProductsLoading } = useGetProductsQuery({
    isOnSale: 'true',
    limit: 10
  });
  const saleProducts = saleProductsResponse?.data || [];

  // Fetch all products to distribute into Amazon-style 2x2 Quad cards
  const { data: allProductsResponse, isLoading: allProductsLoading } = useGetProductsQuery({
    limit: 80
  });
  const allProducts = allProductsResponse?.data || [];

  // Fetch categories list
  const { data: categoriesResponse, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const categories = categoriesResponse?.data || [];

  // Slide state for premium Amazon/Ajio style Hero Showcase Slider
  const [activeSlide, setActiveSlide] = React.useState(0);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  // Dynamic viewers traffic simulation (fluctuates between 135 and 165)
  const [viewersCount, setViewersCount] = React.useState(148);
  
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

    return () => clearInterval(viewersInterval);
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

  // Curated high-end promotional lifestyle slides (obsidian & slate designs)
  const heroSlides = [
    {
      title: "The Titanium Powerhouse",
      subtitle: "Apple iPhone 17 Pro Max",
      badge: "FEATURED TECHNOLOGY LAUNCH",
      description: "Settle for nothing less than the ultimate titanium engineering breakthrough. Powered by the next-gen Apple A19 Pro 3nm chip and a pro-level 48MP Triple Lens camera array.",
      buttonText: "Shop iPhone Series",
      link: "/products?category=electronics-gadgets",
      gradient: "from-slate-900 via-slate-850 to-slate-950",
      accentGlow: "bg-primary-500/5",
      image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80",
      tagline: "Apple Intelligence. A19 Chip. Liquid-Drape Graphics."
    },
    {
      title: "Sacred Spiritual Curation",
      subtitle: "Authentic Nepali Rudrakshas & Gems",
      badge: "LAB CERTIFIED AUTHENTICITY",
      description: "Infuse your everyday routines with grounding energy, mindfulness, and focus. Sourced directly from Nepalese forests, wire-wrapped in 925 sterling silver wire casings.",
      buttonText: "Explore Spiritual Care",
      link: "/products?category=spiritual-wellness",
      gradient: "from-slate-950 via-purple-950 to-slate-900",
      accentGlow: "bg-violet-550/5",
      image: "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=800&q=80",
      tagline: "Sandalwood beads. Raw amethyst clusters. Lab authenticated."
    },
    {
      title: "Bespoke Summer Flax Linen",
      subtitle: "Premium Curated Designer Apparel",
      badge: "PREMIUM COUTURE COLLECTION",
      description: "Upgrade your casual wardrobe aesthetics. Tailored from 100% pure organic European flax linen slim-fit shirts and full-grain distressed leather crossbody bags.",
      buttonText: "Browse Couture Closet",
      link: "/products?category=fashion-apparel",
      gradient: "from-slate-950 via-amber-950 to-slate-900",
      accentGlow: "bg-rose-500/5",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
      tagline: "Top-grain cowhide leather. Pure organic flax threads."
    }
  ];

  // Auto-cycle hero slides
  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  // Trigger smooth cross-fade transitions
  React.useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [activeSlide]);

  const handlePrevSlide = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextSlide = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveSlide((prev) => (prev + 1) % heroSlides.length);
  };

  // Dynamic products filtering for Amazon-style 2x2 cards
  const getProductsByCategory = (slug, count = 4) => {
    return allProducts.filter(p => p.category?.slug === slug).slice(0, count);
  };

  // Real e-commerce product photos matching categories (Flipkart style)
  const getCategoryPhoto = (slug) => {
    switch (slug) {
      case 'spiritual-wellness':
        return 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=120&h=120&q=80';
      case 'electronics-gadgets':
        return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=120&h=120&q=80';
      case 'fashion-apparel':
        return 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=120&h=120&q=80';
      case 'home-living':
        return 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=120&h=120&q=80';
      default:
        return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&h=120&q=80';
    }
  };

  const activeSlideData = heroSlides[activeSlide];

  return (
    <div className="space-y-6 pb-16 bg-[#F1F3F6] min-h-screen font-sans">
      
      {/* 1. FLIPKART-STYLE TOP CATEGORY STRIPE (Beautiful e-commerce thumbnails) */}
      {categories.length > 0 && (
        <div className="bg-white border-b border-slate-200/80 shadow-xs py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-start md:justify-center gap-10 sm:gap-16 overflow-x-auto scrollbar-none py-0.5">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  className="flex flex-col items-center gap-1.5 shrink-0 group"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-50 border border-slate-200/60 p-0.5 shadow-inner group-hover:border-primary-500 group-hover:scale-105 transition-all duration-300 transform">
                    <img 
                      src={getCategoryPhoto(cat.slug)} 
                      alt={cat.name} 
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 group-hover:text-primary-600 transition-colors tracking-tight">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. MASTER HERO BANNER CAROUSEL (Amazon/Flipkart Slider) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <section className={`relative overflow-hidden bg-gradient-to-br ${activeSlideData.gradient} text-white rounded-2xl py-12 sm:py-16 px-6 sm:px-10 lg:px-14 shadow-md border border-slate-800 transition-all duration-700`}>
          <div className={`absolute top-0 right-0 w-[450px] h-[450px] ${activeSlideData.accentGlow} rounded-full blur-3xl animate-pulse-slow`}></div>

          <div className={`relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-all duration-300 transform ${
            isTransitioning ? 'opacity-0 scale-99 translate-y-0.5' : 'opacity-100 scale-100 translate-y-0'
          }`}>
            {/* Left Content Column */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-4 text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-white/10 backdrop-blur-md rounded-md text-[10px] font-black uppercase tracking-widest text-primary-200 border border-white/5">
                {activeSlideData.badge}
              </span>
              <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-none bg-clip-text bg-gradient-to-r from-white via-white to-slate-200">
                {activeSlideData.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-350 leading-relaxed font-semibold max-w-xl">
                {activeSlideData.description}
              </p>
              <div className="text-[9px] sm:text-[10px] font-extrabold text-amber-400 flex items-center gap-1.5 bg-slate-900/60 border border-slate-800 py-1 px-2.5 rounded w-fit uppercase tracking-wider">
                {activeSlideData.tagline}
              </div>
              <div className="flex flex-wrap gap-3 pt-4">
                <Link to={activeSlideData.link} className="btn-primary py-2.5 px-5 text-xs font-black uppercase tracking-wider shadow-lg hover:shadow-primary-500/25 transition-all duration-300 hover:scale-[1.02]">
                  {activeSlideData.buttonText}
                </Link>
                <a href="#categories" className="btn-secondary bg-white/5 hover:bg-white/15 text-white border-white/10 py-2.5 px-5 text-xs font-bold transition-all duration-300">
                  Browse Categories
                </a>
              </div>
            </div>

            {/* Right Picture Box */}
            <div className="lg:col-span-5 xl:col-span-4 w-full flex justify-center">
              <div className="relative w-full max-w-[260px] sm:max-w-xs group aspect-square rounded-2xl overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 p-2.5 hover:border-white/20 transition-all duration-500 shadow-2xl">
                <img 
                  src={activeSlideData.image} 
                  alt={activeSlideData.subtitle} 
                  className="w-full h-full object-cover rounded-xl opacity-90 group-hover:scale-103 transition-transform duration-750 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none rounded-xl"></div>
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <span className="text-[9px] font-black tracking-widest text-amber-400 uppercase">{activeSlideData.subtitle}</span>
                  <h3 className="text-white text-xs font-bold truncate mt-0.5">Explore Collection</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Left/Right Slide Arrows */}
          <button
            onClick={handlePrevSlide}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/40 backdrop-blur-md border border-slate-800 flex items-center justify-center text-white/85 hover:text-white hover:bg-slate-900 transition-all z-20 cursor-pointer"
            aria-label="Previous Slide"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={handleNextSlide}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/40 backdrop-blur-md border border-slate-800 flex items-center justify-center text-white/85 hover:text-white hover:bg-slate-900 transition-all z-20 cursor-pointer"
            aria-label="Next Slide"
          >
            <ChevronRight size={18} />
          </button>
        </section>
      </div>

      {/* 3. AMAZON-STYLE 2X2 QUAD SHOWCASE SECTION (The iconic grid cards) */}
      <section id="categories" className="max-w-7xl mx-auto px-4 py-2">
        {allProductsLoading ? (
          <Loader />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 1: Electronics & Gadgets */}
            {(() => {
              const items = getProductsByCategory('electronics-gadgets');
              return items.length > 0 && (
                <div className="bg-white p-5 rounded-lg border border-slate-200/80 shadow-xs flex flex-col justify-between h-[450px]">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-[15px] tracking-tight mb-4 text-left">
                      Up to 40% Off | Tech & Gadgets
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {items.map((p) => (
                        <Link key={p._id} to={`/products/${p.slug}`} className="flex flex-col gap-1 items-start text-left group">
                          <div className="aspect-square w-full rounded-lg overflow-hidden bg-slate-50 border border-slate-200/60 p-2 flex items-center justify-center">
                            <img src={p.images[0]?.url} alt={p.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 line-clamp-1 group-hover:text-primary-600 transition-colors">
                            {p.name.replace('Apple ', '').replace('OnePlus ', '').replace('Samsung ', '')}
                          </span>
                          <span className="text-[9px] font-black text-slate-900">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link to="/products?category=electronics-gadgets" className="text-[11px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider text-left mt-4 inline-block hover:underline">
                    See More Offers
                  </Link>
                </div>
              );
            })()}

            {/* Card 2: Spiritual & Wellness */}
            {(() => {
              const items = getProductsByCategory('spiritual-wellness');
              return items.length > 0 && (
                <div className="bg-white p-5 rounded-lg border border-slate-200/80 shadow-xs flex flex-col justify-between h-[450px]">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-[15px] tracking-tight mb-4 text-left">
                      Mindfulness | Certified Crystals & Beads
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {items.map((p) => (
                        <Link key={p._id} to={`/products/${p.slug}`} className="flex flex-col gap-1 items-start text-left group">
                          <div className="aspect-square w-full rounded-lg overflow-hidden bg-slate-50 border border-slate-200/60 p-2 flex items-center justify-center">
                            <img src={p.images[0]?.url} alt={p.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 line-clamp-1 group-hover:text-primary-600 transition-colors">
                            {p.name.replace('Nepali ', '').replace('Natural ', '')}
                          </span>
                          <span className="text-[9px] font-black text-slate-900">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link to="/products?category=spiritual-wellness" className="text-[11px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider text-left mt-4 inline-block hover:underline">
                    See More Wellness
                  </Link>
                </div>
              );
            })()}

            {/* Card 3: Fashion & Apparel */}
            {(() => {
              const items = getProductsByCategory('fashion-apparel');
              return items.length > 0 && (
                <div className="bg-white p-5 rounded-lg border border-slate-200/80 shadow-xs flex flex-col justify-between h-[450px]">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-[15px] tracking-tight mb-4 text-left">
                      Men's, Women's & Kids' Apparel
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {items.map((p) => (
                        <Link key={p._id} to={`/products/${p.slug}`} className="flex flex-col gap-1 items-start text-left group">
                          <div className="aspect-square w-full rounded-lg overflow-hidden bg-slate-50 border border-slate-200/60 p-2 flex items-center justify-center">
                            <img src={p.images[0]?.url} alt={p.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 line-clamp-1 group-hover:text-primary-600 transition-colors">
                            {p.name.replace("Men's ", '').replace("Women's ", '')}
                          </span>
                          <span className="text-[9px] font-black text-slate-900">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link to="/products?category=fashion-apparel" className="text-[11px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider text-left mt-4 inline-block hover:underline">
                    See More Fashion
                  </Link>
                </div>
              );
            })()}

            {/* Card 4: Home & Living */}
            {(() => {
              const items = getProductsByCategory('home-living');
              return items.length > 0 && (
                <div className="bg-white p-5 rounded-lg border border-slate-200/80 shadow-xs flex flex-col justify-between h-[450px]">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-[15px] tracking-tight mb-4 text-left">
                      Revamp Your Home | Candles & Clay
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {items.map((p) => (
                        <Link key={p._id} to={`/products/${p.slug}`} className="flex flex-col gap-1 items-start text-left group">
                          <div className="aspect-square w-full rounded-lg overflow-hidden bg-slate-50 border border-slate-200/60 p-2 flex items-center justify-center">
                            <img src={p.images[0]?.url} alt={p.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 line-clamp-1 group-hover:text-primary-600 transition-colors">
                            {p.name.replace('Rustic ', '').replace('Therapeutic ', '').replace('Artisanal ', '')}
                          </span>
                          <span className="text-[9px] font-black text-slate-900">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link to="/products?category=home-living" className="text-[11px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider text-left mt-4 inline-block hover:underline">
                    See More Home
                  </Link>
                </div>
              );
            })()}

          </div>
        )}
      </section>

      {/* 4. FLIPKART DEALS OF THE DAY SECTION (Horizontal sliding gallery) */}
      {!saleProductsLoading && saleProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="bg-white rounded-lg border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6 relative overflow-hidden">
            
            {/* Header row */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-left">
                  <span className="bg-rose-500/10 border border-rose-500/20 text-rose-600 text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded">
                    LIMITED OFFERS
                  </span>
                  <div className="text-[10px] font-bold text-slate-500">
                    👥 <span className="text-primary-600 font-extrabold animate-pulse">{viewersCount}</span> shopping live!
                  </div>
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight text-left">
                  Deals of the Day
                </h2>
              </div>

              {/* Ticker Countdown */}
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/60 p-2 rounded-xl shadow-inner self-start sm:self-auto">
                <span className="text-[10px] font-extrabold uppercase text-slate-500 tracking-widest pl-1">ENDS IN:</span>
                <div className="flex items-center gap-1 font-mono text-xs font-black text-slate-800">
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-primary-600 shadow-sm">
                    {String(countdown.hours).padStart(2, '0')}h
                  </span>
                  <span className="text-slate-400">:</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-primary-600 shadow-sm">
                    {String(countdown.minutes).padStart(2, '0')}m
                  </span>
                  <span className="text-slate-400">:</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-rose-550 shadow-sm animate-pulse">
                    {String(countdown.seconds).padStart(2, '0')}s
                  </span>
                </div>
              </div>
            </div>

            {/* Horizontal scroll container of Product Cards */}
            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
              {saleProducts.map((product) => (
                <div key={product._id} className="min-w-[260px] max-w-[260px] shrink-0 p-1">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* 5. AMAZON PRIME BRAND TRUST ASSURANCE RIBBON */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-slate-900 text-white rounded-lg p-6 sm:p-8 shadow-xs border border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center lg:text-left divide-y sm:divide-y-0 lg:divide-x divide-slate-800">
            <div className="flex flex-col lg:flex-row items-center gap-3.5 p-3 first:pt-0 sm:pt-3 lg:pt-0 lg:pl-0">
              <span className="text-3xl p-3 bg-white/5 rounded-xl border border-white/5 text-primary-400">🚚</span>
              <div className="space-y-0.5">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">Free & Fast Delivery</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">Secure tracking dispatched within 24 hours.</p>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row items-center gap-3.5 p-3 pt-6 sm:pt-3 lg:pt-0 lg:pl-6">
              <span className="text-3xl p-3 bg-white/5 rounded-xl border border-white/5 text-primary-400">🛡️</span>
              <div className="space-y-0.5">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">Razorpay Protections</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">100% payment encryption and verified refund fallbacks.</p>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row items-center gap-3.5 p-3 pt-6 sm:pt-3 lg:pt-0 lg:pl-6">
              <span className="text-3xl p-3 bg-white/5 rounded-xl border border-white/5 text-primary-400">🔄</span>
              <div className="space-y-0.5">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">7-Day Easy Returns</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">Hassle-free dynamic replacements at zero cost.</p>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row items-center gap-3.5 p-3 pt-6 sm:pt-3 lg:pt-0 lg:pl-6">
              <span className="text-3xl p-3 bg-white/5 rounded-xl border border-white/5 text-primary-400">📞</span>
              <div className="space-y-0.5">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-white">24/7 Verified Support</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">Dedicated support desk for all ordering queries.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURING PRODUCTS LIST SECTION */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
          <div className="space-y-0.5">
            <h2 className="text-xl font-black text-slate-900 tracking-tight text-left">Featured New Arrivals</h2>
            <p className="text-xs text-slate-500 text-left">Browse the newest active items freshly populated in our database</p>
          </div>
          <Link to="/products" className="text-primary-500 font-extrabold text-xs sm:text-sm flex items-center gap-1 hover:underline">
            View All Products <ArrowRight size={15} />
          </Link>
        </div>

        {productsLoading ? (
          <Loader />
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 font-medium bg-white rounded-lg border border-slate-200/80 shadow-xs">
            <Compass size={40} className="mx-auto text-slate-350 mb-2 animate-spin-slow" />
            <p>Catalog is currently empty.</p>
            <p className="text-xs">Seed products inside admin dashboard to populate grids.</p>
          </div>
        )}
      </section>

      {/* 7. COUTURE LIFESTYLE BOARD SECTION (Ajio Style Curated Banner Grid) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Curated Lifestyle Galleries</h2>
          <p className="text-xs text-slate-500 mt-1">Explore custom collections compiled by our aesthetic board directors</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Gallery 1: Spiritual Sanctuary */}
          <div className="group relative rounded-2xl overflow-hidden shadow-xs border border-slate-200 bg-gradient-to-tr from-violet-900 to-indigo-950 text-white h-72 p-6 sm:p-8 flex flex-col justify-between hover:border-violet-400 transition duration-500">
            <div className="absolute top-0 right-0 w-52 h-52 bg-amber-400/[0.03] rounded-full blur-3xl pointer-events-none"></div>
            <div>
              <span className="bg-white/10 border border-white/10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider mb-2 inline-block">
                Wellness & Healing
              </span>
              <h3 className="text-2xl font-black tracking-tight leading-snug">
                The Spiritual Sanctuary
              </h3>
              <p className="text-xs text-violet-200 max-w-[240px] mt-2 leading-relaxed font-semibold">
                Authentic Nepali Rudrakshas, crystal clusters, and harmonic Tibetan singing bowl sets.
              </p>
            </div>
            <Link to="/products?category=spiritual-wellness" className="btn-secondary bg-white text-indigo-950 hover:bg-violet-50 border-transparent py-2.5 px-4 text-xs font-black self-start flex items-center gap-1 shadow-md hover:scale-[1.02] transition-transform">
              Explore Sanctuary <ArrowRight size={14} />
            </Link>
          </div>

          {/* Gallery 2: Electronics Lab */}
          <div className="group relative rounded-2xl overflow-hidden shadow-xs border border-slate-200 bg-gradient-to-tr from-slate-900 to-slate-950 text-white h-72 p-6 sm:p-8 flex flex-col justify-between hover:border-slate-400 transition duration-500">
            <div className="absolute bottom-0 right-0 w-52 h-52 bg-cyan-400/[0.03] rounded-full blur-3xl pointer-events-none"></div>
            <div>
              <span className="bg-white/10 border border-white/10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider mb-2 inline-block">
                Cyber & Technology
              </span>
              <h3 className="text-2xl font-black tracking-tight leading-snug">
                The Cyber Lab
              </h3>
              <p className="text-xs text-slate-350 max-w-[240px] mt-2 leading-relaxed font-semibold">
                A18/A19 flagship smartphones, ProMotion displays, reference monitors & wearables.
              </p>
            </div>
            <Link to="/products?category=electronics-gadgets" className="btn-secondary bg-white text-slate-950 hover:bg-slate-50 border-transparent py-2.5 px-4 text-xs font-black self-start flex items-center gap-1 shadow-md hover:scale-[1.02] transition-transform">
              Explore Cyber Lab <ArrowRight size={14} />
            </Link>
          </div>

          {/* Gallery 3: Couture Closet */}
          <div className="group relative rounded-2xl overflow-hidden shadow-xs border border-slate-200 bg-gradient-to-tr from-rose-950 to-orange-950 text-white h-72 p-6 sm:p-8 flex flex-col justify-between hover:border-rose-400 transition duration-500">
            <div className="absolute top-0 left-0 w-48 h-48 bg-rose-450/[0.03] rounded-full blur-3xl pointer-events-none"></div>
            <div>
              <span className="bg-white/10 border border-white/10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider mb-2 inline-block">
                Premium Fashion
              </span>
              <h3 className="text-2xl font-black tracking-tight leading-snug">
                The Couture Closet
              </h3>
              <p className="text-xs text-rose-200 max-w-[240px] mt-2 leading-relaxed font-semibold">
                Organic summer flax linen shirts, top-grain leather bags, and active seamless sets.
              </p>
            </div>
            <Link to="/products?category=fashion-apparel" className="btn-secondary bg-white text-rose-950 hover:bg-rose-50 border-transparent py-2.5 px-4 text-xs font-black self-start flex items-center gap-1 shadow-md hover:scale-[1.02] transition-transform">
              Explore Couture <ArrowRight size={14} />
            </Link>
          </div>

        </div>
      </section>
      
    </div>
  );
};

export default Home;
