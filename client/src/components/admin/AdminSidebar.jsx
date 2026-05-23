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
      icon: <LayoutDashboard size={16} />
    },
    {
      name: 'Manage Products',
      path: '/admin/products',
      icon: <ShoppingBag size={16} />
    },
    {
      name: 'Manage Orders',
      path: '/admin/orders',
      icon: <ClipboardList size={16} />
    },
    {
      name: 'Manage Coupons',
      path: '/admin/coupons',
      icon: <Ticket size={16} />
    },
    {
      name: 'Customer Base',
      path: '/admin/users',
      icon: <Users size={16} />
    }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="glass-card bg-white/80 border border-slate-200/60 p-5 space-y-6 h-fit lg:sticky lg:top-24 shadow-premium rounded-2xl">
      {/* Sidebar header */}
      <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-[11px] font-black text-dark-900 uppercase tracking-widest">Admin Control</h3>
          <span className="text-[9px] text-primary-500 font-extrabold tracking-wider uppercase block mt-0.5">
            System Operations
          </span>
        </div>
        <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100/80">
          <Settings size={14} className="text-dark-600 animate-spin-slow" />
        </div>
      </div>

      {/* Navigation options list */}
      <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none">
        {menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-extrabold uppercase tracking-wider shrink-0 lg:shrink transition-all duration-300 border ${
                active
                  ? 'bg-primary-500 text-white border-primary-500 shadow-md shadow-primary-500/20 translate-x-0.5'
                  : 'text-dark-600 bg-transparent hover:bg-slate-50 hover:text-primary-500 border-transparent hover:border-slate-100'
              }`}
            >
              <span className={`transition-colors duration-300 ${active ? 'text-white' : 'text-dark-400 group-hover:text-primary-500'}`}>
                {item.icon}
              </span>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Client redirection */}
      <div className="pt-3 border-t border-slate-100 hidden lg:block">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-slate-200 text-[10px] font-extrabold text-dark-600 hover:text-primary-500 hover:bg-slate-50 transition-all duration-300 uppercase tracking-widest"
        >
          <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-1" /> 
          <span>Back to Shop</span>
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;

