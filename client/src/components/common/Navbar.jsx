import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, User, LogOut, LayoutDashboard, Menu, X, ChevronDown } from 'lucide-react';
import { logout, selectCurrentUser, selectIsAuthenticated, selectIsAdmin } from '../../redux/slices/authSlice';
import { selectCartTotals, clearCart } from '../../redux/slices/cartSlice';
import { useGetCategoriesQuery } from '../../api/apiSlice';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const currentUser = useSelector(selectCurrentUser);
  const { itemsCount } = useSelector(selectCartTotals);

  // Fetch categories to populate header menus
  const { data: categoriesResponse } = useGetCategoriesQuery();
  const categories = categoriesResponse?.data || [];

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    setProfileOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-dark-250 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Main Nav links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold text-base shadow-sm">
                S
              </div>
              <span className="text-xl font-extrabold text-dark-900 tracking-tight">
                Shop<span className="text-primary-500">Now</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center space-x-6">
              <Link
                to="/"
                className={`text-sm font-semibold transition-colors duration-200 ${
                  isActive('/') ? 'text-primary-500' : 'text-dark-600 hover:text-primary-400'
                }`}
              >
                Home
              </Link>
              <Link
                to="/products"
                className={`text-sm font-semibold transition-colors duration-200 ${
                  isActive('/products') ? 'text-primary-500' : 'text-dark-600 hover:text-primary-400'
                }`}
              >
                Shop All
              </Link>

              {/* Categories Menu */}
              {categories.length > 0 && (
                <div className="relative group py-2">
                  <button className="text-sm font-semibold text-dark-600 hover:text-primary-400 flex items-center gap-1">
                    Categories <ChevronDown size={14} />
                  </button>
                  <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white shadow-premium border border-dark-100 py-2 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-200 origin-top-left">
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

          {/* Right Action Icons */}
          <div className="flex items-center space-x-4">
            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative p-2 text-dark-600 hover:text-primary-500 rounded-full hover:bg-dark-100 transition-all duration-200"
            >
              <ShoppingBag size={21} />
              {itemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
                  {itemsCount}
                </span>
              )}
            </Link>

            {/* Auth Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1.5 hover:bg-dark-100 rounded-xl transition-all duration-200 border border-transparent focus:border-dark-250"
                >
                  <img
                    src={currentUser?.avatar?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'}
                    alt="user avatar"
                    className="w-7 h-7 rounded-full object-cover shadow-sm"
                  />
                  <span className="hidden md:inline text-sm font-semibold text-dark-700 max-w-[100px] truncate">
                    {currentUser?.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} className="text-dark-500" />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white shadow-premium border border-dark-100 py-1.5 z-40 origin-top-right">
                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-primary-600 hover:bg-primary-50 transition-colors"
                        >
                          <LayoutDashboard size={16} />
                          Admin Console
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 transition-colors"
                      >
                        <User size={16} />
                        My Profile
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-dark-700 hover:bg-dark-50 transition-colors"
                      >
                        <ShoppingBag size={16} />
                        My Orders
                      </Link>
                      <hr className="border-dark-100 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium text-left"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary py-1.5 px-4 text-sm font-semibold h-9 flex items-center">
                Sign In
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-dark-600 hover:text-primary-500 rounded-full hover:bg-dark-100"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-dark-100 py-3 px-4 space-y-2.5 shadow-inner">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-dark-700 hover:bg-dark-50"
          >
            Home
          </Link>
          <Link
            to="/products"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-dark-700 hover:bg-dark-50"
          >
            Shop All
          </Link>

          {categories.length > 0 && (
            <div className="py-2 border-t border-dark-100">
              <span className="block px-3 text-[10px] uppercase font-bold tracking-wider text-dark-400 mb-1">
                Browse Categories
              </span>
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-dark-600 hover:bg-primary-50 hover:text-primary-500 rounded-xl"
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
