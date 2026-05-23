import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ClipboardList, 
  Users, 
  ArrowLeft,
  Settings,
  Ticket
} from 'lucide-react';

const AdminSidebar = () => {
  const location = useLocation();

  const menuItems = [
    {
      name: 'Overview Stats',
      path: '/admin/dashboard',
      icon: <LayoutDashboard size={18} />
    },
    {
      name: 'Manage Products',
      path: '/admin/products',
      icon: <ShoppingBag size={18} />
    },
    {
      name: 'Manage Orders',
      path: '/admin/orders',
      icon: <ClipboardList size={18} />
    },
    {
      name: 'Manage Coupons',
      path: '/admin/coupons',
      icon: <Ticket size={18} />
    },
    {
      name: 'Customer base',
      path: '/admin/users',
      icon: <Users size={18} />
    }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="glass-card bg-white border border-dark-100 p-5 space-y-6 h-fit lg:sticky lg:top-24">
      {/* Sidebar header */}
      <div className="pb-3 border-b border-dark-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-dark-900 uppercase tracking-widest">Admin Control</h3>
          <span className="text-[10px] text-primary-500 font-bold tracking-wider uppercase">System Management</span>
        </div>
        <Settings size={16} className="text-dark-400 animate-spin-slow" />
      </div>

      {/* Navigation options list */}
      <nav className="flex flex-row lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 lg:shrink transition-all ${
              isActive(item.path)
                ? 'bg-primary-600 text-white shadow-md'
                : 'text-dark-600 hover:bg-dark-50 hover:text-primary-500 border border-transparent'
            }`}
          >
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* Client redirection */}
      <div className="pt-2 border-t border-dark-100 hidden lg:block">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-xs font-extrabold text-dark-500 hover:text-primary-500 transition-colors uppercase tracking-widest"
        >
          <ArrowLeft size={14} /> Back to Shop
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;
