import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, ArrowRight, ChevronRight, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useGetMyOrdersQuery } from '../api/apiSlice';
import UserSidebar from '../components/common/UserSidebar';
import Loader from '../components/common/Loader';

const MyOrders = () => {
  const { data: response, isLoading, error } = useGetMyOrdersQuery();
  const orders = response?.data || [];

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-8 space-y-4">
          <AlertTriangle className="mx-auto text-red-500" size={48} />
          <h2 className="text-2xl font-bold text-dark-900">Failed to Retrieve Orders</h2>
          <p className="text-dark-600 text-sm">
            An unexpected error occurred while loading your historical transactions list.
          </p>
        </div>
      </div>
    );
  }

  // Get status color helper
  const getStatusStyle = (status) => {
    switch (status) {
      case 'placed':
        return 'text-sky-600 bg-sky-50 border-sky-100/60';
      case 'confirmed':
        return 'text-indigo-600 bg-indigo-50 border-indigo-100/60';
      case 'shipped':
        return 'text-violet-600 bg-violet-50 border-violet-100/60';
      case 'delivered':
        return 'text-emerald-600 bg-emerald-50 border-emerald-100/60';
      case 'cancelled':
        return 'text-rose-600 bg-rose-50 border-rose-100/60';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-100/60';
    }
  };

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-3">
            <UserSidebar />
          </div>

          {/* Right Content */}
          <div className="lg:col-span-9 space-y-6">
            <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl p-6">
              <Package className="mx-auto text-dark-300 mb-3 animate-bounce" size={36} />
              <h3 className="text-base font-extrabold text-dark-900">No Orders Placed Yet</h3>
              <p className="text-xs text-dark-555 max-w-xs mx-auto mt-1 mb-6">
                Your transactional record is empty. Explore our catalog of products and try checking out with COD or simulated payments.
              </p>
              <Link to="/products" className="btn-primary inline-flex items-center gap-2 py-2.5 px-6 text-[10px] font-black uppercase tracking-wider bg-primary-500 hover:bg-primary-600 border-0 rounded-xl">
                Explore Catalog <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <UserSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="pb-4 border-b border-slate-200/60">
            <h1 className="text-2xl font-black text-dark-900 tracking-tight flex items-center gap-2">
              <Package className="text-primary-500" size={24} />
              <span>Order Ledger</span>
            </h1>
            <p className="text-xs text-dark-500 font-medium mt-0.5">
              Review active shipments, delivery tracking logs, and checkout payment receipts
            </p>
          </div>

          <div className="space-y-4">
            {orders.map((order) => {
              const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              });

              return (
                <div 
                  key={order._id}
                  className="glass-card bg-white border border-slate-200/60 hover:border-slate-300 transition-all duration-300 p-5 flex flex-col sm:flex-row gap-5 justify-between items-start sm:items-center relative rounded-2xl shadow-premium group"
                >
                  <div className="space-y-3 w-full sm:w-auto">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-black text-dark-900">
                        Order #{order._id.substring(18).toUpperCase()}
                      </span>
                      <span className={`text-[9px] font-black px-2.5 py-0.5 border rounded-full uppercase tracking-wider ${getStatusStyle(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="flex gap-4 text-xs font-bold text-dark-500">
                      <div className="flex items-center gap-1">
                        <Calendar size={13} className="text-slate-400" />
                        <span>{dateStr}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Package size={13} className="text-slate-400" />
                        <span>{order.items?.length || 0} product(s)</span>
                      </div>
                    </div>

                    {/* Overlapping small image thumbnails preview */}
                    <div className="flex gap-2 pt-1 overflow-x-auto scrollbar-none">
                      {order.items?.map((item, idx) => (
                        <div 
                          key={idx} 
                          className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl p-1 flex items-center justify-center shrink-0"
                          title={item.name}
                        >
                          <img 
                            src={item.image || 'https://via.placeholder.com/40'} 
                            alt={item.name} 
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-4 sm:pt-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-wider">Amount Paid</span>
                      <span className="text-base font-black text-primary-500">
                        ₹{order.grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <Link
                      to={`/orders/${order._id}`}
                      className="btn-secondary py-2 px-4 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-xl transition-all duration-300 shrink-0 cursor-pointer text-dark-700"
                    >
                      <span>View details</span> 
                      <ChevronRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-1.5 justify-center items-center text-[9px] text-dark-400 font-black uppercase pt-4 tracking-wider">
            <ShieldCheck size={13} className="text-primary-500 animate-pulse" /> 
            <span>Real-time logistics dispatch telemetry active</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MyOrders;

