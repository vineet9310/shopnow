import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, User, LogOut, LayoutDashboard, Menu, X, ChevronDown, Search } from 'lucide-react';
import { logout, selectCurrentUser, selectIsAuthenticated, selectIsAdmin } from '../../redux/slices/authSlice';
import { selectCartTotals, clearCart } from '../../redux/slices/cartSlice';
import { useGetCategoriesQuery } from '../../api/apiSlice';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const currentUser = useSelector(selectCurrentUser);
  const { itemsCount } = useSelector(selectCartTotals);

  // Sync search input with URL search keyword
  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  // Fetch categories to populate header menus
  const { data: categoriesResponse } = useGetCategoriesQuery();
  const categories = categoriesResponse?.data || [];

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    setProfileOpen(false);
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-dark-250 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-4">
          
          {/* Left: Logo & Categories */}
          <div className="flex items-center gap-6 shrink-0">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-black text-base shadow-sm">
                S
              </div>
              <span className="text-lg font-extrabold text-dark-900 tracking-tight hidden sm:inline">
                Shop<span className="text-primary-500">Now</span>
              </span>
            </Link>

            <div className="hidden lg:flex items-center space-x-4">
              <Link
                to="/products"
                className="text-xs font-extrabold text-dark-600 hover:text-primary-500 uppercase tracking-wider"
              >
                Shop All
              </Link>

              {/* Categories Menu */}
              {categories.length > 0 && (
                <div className="relative group py-2">
                  <button className="text-xs font-extrabold text-dark-600 hover:text-primary-500 flex items-center gap-1 uppercase tracking-wider">
                    Categories <ChevronDown size={12} />
                  </button>
                  <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white shadow-premium border border-dark-100 py-2 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-200 origin-top-left z-50">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/products?category=${cat.slug}`}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-dark-600 hover:bg-primary-50 hover:text-primary-500 transition-colors"
                      >
                        <span>{cat.icon || '✨'}</span>
                        <span>{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Global Search Bar (Amazon/Flipkart inspired) */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative mx-2">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-dark-400">
              <Search size={15} />
            </div>
            <input
              type="text"
              placeholder="Search products, brands, or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-20 py-2 text-xs font-semibold bg-dark-50 border border-dark-250 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-inner"
            />
            <button 
              type="submit"
              className="absolute right-0 top-0 bottom-0 px-4 bg-primary-500 text-white font-extrabold text-xs rounded-r-xl border border-primary-500 hover:bg-primary-600 transition-all shadow-sm cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Right: Actions, Cart & User Menu */}
          <div className="flex items-center space-x-3 shrink-0">
            {/* Mobile search toggle / icon */}
            <Link
              to="/products"
              className="md:hidden p-2 text-dark-600 hover:text-primary-500 rounded-full hover:bg-dark-100 transition-colors"
            >
              <Search size={20} />
            </Link>

            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative p-2 text-dark-600 hover:text-primary-500 rounded-full hover:bg-dark-100 transition-all duration-200"
            >
              <ShoppingBag size={20} />
              {itemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white font-black text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
                  {itemsCount}
                </span>
              )}
            </Link>

            {/* Auth Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 p-1 hover:bg-dark-100 rounded-xl transition-all duration-200 border border-transparent focus:border-dark-250"
                >
                  <img
                    src={currentUser?.avatar?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                    alt="user avatar"
                    className="w-7 h-7 rounded-full object-cover shadow-sm"
                  />
                  <span className="hidden md:inline text-xs font-bold text-dark-700 max-w-[80px] truncate">
                    {currentUser?.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={12} className="text-dark-500" />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white shadow-premium border border-dark-100 py-1.5 z-40 origin-top-right">
                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-primary-600 hover:bg-primary-50 transition-colors"
                        >
                          <LayoutDashboard size={14} />
                          Admin Console
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-dark-700 hover:bg-dark-50 transition-colors"
                      >
                        <User size={14} />
                        My Profile
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-dark-700 hover:bg-dark-50 transition-colors"
                      >
                        <ShoppingBag size={14} />
                        My Orders
                      </Link>
                      <hr className="border-dark-100 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 transition-colors font-bold text-left"
                      >
                        <LogOut size={14} />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary py-1.5 px-4 text-xs font-extrabold h-9 flex items-center shadow-md">
                Sign In
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 text-dark-600 hover:text-primary-500 rounded-full hover:bg-dark-100"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-dark-100 py-3 px-4 space-y-2.5 shadow-inner">
          {/* Mobile Search input */}
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-dark-400">
              <Search size={14} />
            </div>
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-16 py-1.5 text-xs bg-dark-50 border border-dark-250 rounded-xl focus:outline-none"
            />
            <button 
              type="submit"
              className="absolute right-0 top-0 bottom-0 px-3 bg-primary-500 text-white font-extrabold text-[10px] rounded-r-xl border border-primary-500"
            >
              Search
            </button>
          </form>

          <Link
            to="/products"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-1.5 rounded-xl text-xs font-bold text-dark-700 hover:bg-dark-50"
          >
            Shop All
          </Link>

          {categories.length > 0 && (
            <div className="py-2 border-t border-dark-100">
              <span className="block px-3 text-[9px] uppercase font-black tracking-wider text-dark-400 mb-1">
                Browse Categories
              </span>
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold text-dark-600 hover:bg-primary-50 hover:text-primary-500 rounded-xl"
                >
                  <span>{cat.icon || '✨'}</span>
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
