import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import { useGetProductsQuery, useGetCategoriesQuery } from '../api/apiSlice';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';

const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse query parameters
  const activeCategory = searchParams.get('category') || '';
  const searchKeyword = searchParams.get('q') || '';
  const activeSort = searchParams.get('sort') || 'newest';
  const activeMin = searchParams.get('min') || '';
  const activeMax = searchParams.get('max') || '';
  const activePage = Number(searchParams.get('page')) || 1;

  // Local Form state
  const [searchVal, setSearchVal] = useState(searchKeyword);
  const [minPrice, setMinPrice] = useState(activeMin);
  const [maxPrice, setMaxPrice] = useState(activeMax);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // Debounce search input changes by 350ms to limit network traffic
  useEffect(() => {
    const timer = setTimeout(() => {
      updateQueryParam('q', searchVal);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchVal]);

  // Keep searchVal updated if URL search keyword changes externally
  useEffect(() => {
    setSearchVal(searchKeyword);
  }, [searchKeyword]);

  // Fetch categories
  const { data: categoriesResponse } = useGetCategoriesQuery();
  const categories = categoriesResponse?.data || [];

  // Fetch products with dynamic queries
  const {
    data: productsResponse,
    isLoading: productsLoading,
    isFetching: productsFetching,
  } = useGetProductsQuery({
    category: activeCategory,
    q: searchKeyword,
    sort: activeSort,
    min: activeMin,
    max: activeMax,
    page: activePage,
    limit: 6 // 6 items per page
  });

  const products = productsResponse?.data || [];
  const totalPages = productsResponse?.totalPages || 0;
  const totalProducts = productsResponse?.totalProducts || 0;

  const updateQueryParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Always reset page to 1 when filters are changed
    if (key !== 'page') {
      params.delete('page');
    }
    setSearchParams(params);
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
    setSearchVal('');
    setMinPrice('');
    setMaxPrice('');
  };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (minPrice) params.set('min', minPrice);
    else params.delete('min');

    if (maxPrice) params.set('max', maxPrice);
    else params.delete('max');

    params.delete('page'); // Reset page
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Bar & Stats Header */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8 border-b border-dark-100 pb-6">
        <div className="w-full md:w-96 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-dark-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Search items, brands, descriptions..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="form-input pl-11 py-2.5 shadow-sm"
          />
        </div>

        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <span className="text-sm font-semibold text-dark-500">
            Showing {products.length} of {totalProducts} Products
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMobileSidebar(true)}
              className="md:hidden flex items-center gap-1.5 px-3 py-2 border border-dark-250 rounded-xl bg-white text-dark-800 text-xs font-semibold"
            >
              <SlidersHorizontal size={15} /> Filters
            </button>

            {/* Sorting Dropdown */}
            <div className="relative flex items-center gap-1 bg-white border border-dark-250 rounded-xl px-3 py-2 text-xs font-semibold text-dark-700 shadow-sm">
              <ArrowUpDown size={14} className="text-dark-500" />
              <select
                value={activeSort}
                onChange={(e) => updateQueryParam('sort', e.target.value)}
                className="bg-transparent font-semibold border-none focus:ring-0 cursor-pointer pr-4 focus:outline-none"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Savings</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR: Desktop filters */}
        <aside className="hidden lg:block space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-dark-900 flex items-center gap-2">
              <SlidersHorizontal size={16} /> Filters
            </h3>
            {(activeCategory || searchKeyword || activeMin || activeMax) && (
              <button
                onClick={handleClearAll}
                className="text-xs font-bold text-red-500 hover:text-red-600 underline"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Category Filter list */}
          <div className="p-5 bg-white rounded-2xl border border-dark-100 shadow-sm">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-dark-400 mb-4">Categories</h4>
            <div className="space-y-2">
              <button
                onClick={() => updateQueryParam('category', '')}
                className={`w-full text-left text-sm py-2 px-3.5 rounded-xl font-bold transition-all flex items-center justify-between group ${
                  !activeCategory 
                    ? 'bg-primary-50 text-primary-600 border border-primary-100/50 shadow-xs' 
                    : 'text-dark-600 hover:bg-dark-50 hover:text-dark-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base group-hover:scale-110 transition-transform">🏷️</span>
                  <span>All Products</span>
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wider transition-all duration-300 opacity-0 group-hover:opacity-100 ${
                  !activeCategory ? 'text-primary-500 opacity-100' : 'text-dark-400'
                }`}>
                  {!activeCategory ? 'Active' : 'Show'}
                </span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => updateQueryParam('category', cat.slug)}
                  className={`w-full text-left text-sm py-2 px-3.5 rounded-xl font-bold transition-all flex items-center justify-between group ${
                    activeCategory === cat.slug 
                      ? 'bg-primary-50 text-primary-600 border border-primary-100/50 shadow-xs' 
                      : 'text-dark-600 hover:bg-dark-50 hover:text-dark-900 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base group-hover:scale-110 transition-transform">{cat.icon || '✨'}</span>
                    <span>{cat.name}</span>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider transition-all duration-300 opacity-0 group-hover:opacity-100 ${
                    activeCategory === cat.slug ? 'text-primary-500 opacity-100' : 'text-dark-400'
                  }`}>
                    {activeCategory === cat.slug ? 'Active' : 'Filter'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter card */}
          <div className="p-5 bg-white rounded-2xl border border-dark-100 shadow-sm">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-dark-400 mb-4">Price Range (₹)</h4>
            <form onSubmit={handleApplyPrice} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="form-input py-1.5 text-xs text-center"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="form-input py-1.5 text-xs text-center"
                />
              </div>
              <button type="submit" className="btn-accent py-2 w-full text-xs">
                Apply Price
              </button>
            </form>
          </div>
        </aside>

        {/* PRODUCTS LIST GRID */}
        <main className="lg:col-span-3 space-y-8">
          {productsLoading || productsFetching ? (
            <Loader />
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Dynamic Mongoose Pagination Stepper */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 border-t border-dark-100 pt-8">
                  <button
                    disabled={activePage === 1}
                    onClick={() => updateQueryParam('page', activePage - 1)}
                    className="p-2 border border-dark-250 rounded-xl hover:bg-dark-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => updateQueryParam('page', i + 1)}
                      className={`w-9 h-9 rounded-xl text-sm font-bold flex items-center justify-center transition-all ${
                        activePage === i + 1
                          ? 'bg-primary-500 text-white shadow-sm'
                          : 'border border-dark-250 text-dark-700 hover:bg-dark-100'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    disabled={activePage === totalPages}
                    onClick={() => updateQueryParam('page', activePage + 1)}
                    className="p-2 border border-dark-250 rounded-xl hover:bg-dark-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-dark-400 font-medium bg-white rounded-3xl border border-dark-100 p-8 shadow-sm">
              <Compass size={40} className="mx-auto text-dark-300 mb-3 animate-pulse" />
              <p className="text-dark-800 font-bold mb-1">No products match your filters.</p>
              <p className="text-xs mb-5">Try relaxing your search terms or adjusting the price bounds.</p>
              <button onClick={handleClearAll} className="btn-primary text-xs mx-auto">
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* MOBILE DRAWER: Sidebar slide overlay */}
      {showMobileSidebar && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-dark-900/40 backdrop-blur-xs" onClick={() => setShowMobileSidebar(false)}></div>
          <div className="relative ml-0 flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white py-4 pb-12 px-5 shadow-xl animate-float">
            <div className="flex justify-between items-center mb-6 border-b border-dark-100 pb-3">
              <h3 className="font-bold text-dark-900 text-base">Filter Products</h3>
              <button
                onClick={() => setShowMobileSidebar(false)}
                className="text-xs font-bold text-dark-500 hover:text-dark-800"
              >
                Close
              </button>
            </div>

            {/* Mobile Category Filters */}
            <div className="mb-6">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-dark-400 mb-3">Categories</h4>
              <div className="space-y-1.5">
                <button
                  onClick={() => {
                    updateQueryParam('category', '');
                    setShowMobileSidebar(false);
                  }}
                  className={`w-full text-left text-sm py-2 px-3 rounded-lg font-semibold ${
                    !activeCategory ? 'bg-primary-50 text-primary-500' : 'text-dark-600 hover:bg-dark-50'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => {
                      updateQueryParam('category', cat.slug);
                      setShowMobileSidebar(false);
                    }}
                    className={`w-full text-left text-sm py-2 px-3 rounded-lg font-semibold flex items-center gap-2 ${
                      activeCategory === cat.slug ? 'bg-primary-50 text-primary-500' : 'text-dark-600 hover:bg-dark-50'
                    }`}
                  >
                    <span>{cat.icon || '✨'}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Price Filters */}
            <div className="mb-6 border-t border-dark-100 pt-5">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-dark-400 mb-3">Price Range (₹)</h4>
              <form
                onSubmit={(e) => {
                  handleApplyPrice(e);
                  setShowMobileSidebar(false);
                }}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="form-input py-1.5 text-xs text-center"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="form-input py-1.5 text-xs text-center"
                  />
                </div>
                <button type="submit" className="btn-accent py-2 w-full text-xs">
                  Apply Price
                </button>
              </form>
            </div>

            {(activeCategory || searchKeyword || activeMin || activeMax) && (
              <button
                onClick={() => {
                  handleClearAll();
                  setShowMobileSidebar(false);
                }}
                className="btn-secondary w-full py-2.5 text-xs font-bold text-red-500 border-red-200 hover:bg-red-50 mt-auto"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
