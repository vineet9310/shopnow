import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-dark-250 mt-auto">
      {/* 4 Brand Pillars (Value Props) */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 border-b border-dark-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-xl text-primary-500">
            <Truck size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-dark-900">Fast Delivery</h4>
            <p className="text-xs text-dark-500">Free shipping above ₹1500</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-xl text-primary-500">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-dark-900">Secure Payments</h4>
            <p className="text-xs text-dark-500">Razorpay verified Gateway</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-xl text-primary-500">
            <RefreshCw size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-dark-900">Easy Returns</h4>
            <p className="text-xs text-dark-500">Hassle-free cancel & returns</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-xl text-primary-500">
            <ShoppingBag size={20} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-dark-900">Authentic Catalog</h4>
            <p className="text-xs text-dark-500">Direct from certified brands</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
              S
            </div>
            <span className="text-xl font-extrabold text-dark-900 tracking-tight">
              Shop<span className="text-primary-500">Now</span>
            </span>
          </div>
          <p className="text-sm text-dark-500 leading-relaxed max-w-sm mb-6">
            ShopNow is a premium MERN-stack e-commerce demonstration designed for modern buyers and sellers. Experience seamless browsing, high-fidelity states, and secure transaction flows.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-dark-900 tracking-wider uppercase mb-4">Products</h4>
          <ul className="space-y-2.5 text-sm text-dark-500">
            <li><Link to="/products?category=spiritual-wellness" className="hover:text-primary-500 transition-colors">Spiritual & Wellness</Link></li>
            <li><Link to="/products?category=electronics-gadgets" className="hover:text-primary-500 transition-colors">Electronics & Gadgets</Link></li>
            <li><Link to="/products?category=fashion-apparel" className="hover:text-primary-500 transition-colors">Fashion & Apparel</Link></li>
            <li><Link to="/products?category=home-living" className="hover:text-primary-500 transition-colors">Home & Living</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-dark-900 tracking-wider uppercase mb-4">Account</h4>
          <ul className="space-y-2.5 text-sm text-dark-500">
            <li><Link to="/profile" className="hover:text-primary-500 transition-colors">My Profile</Link></li>
            <li><Link to="/cart" className="hover:text-primary-500 transition-colors">My Shopping Cart</Link></li>
            <li><Link to="/orders" className="hover:text-primary-500 transition-colors">Order History</Link></li>
            <li><Link to="/admin/dashboard" className="hover:text-primary-500 transition-colors">Admin Dashboard</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="bg-dark-50 border-t border-dark-250 py-6 text-center text-xs text-dark-500">
        <p>&copy; {new Date().getFullYear()} ShopNow MERN App. Handcrafted with ❤️ for portfolio demonstration purposes.</p>
      </div>
    </footer>
  );
};

export default Footer;
