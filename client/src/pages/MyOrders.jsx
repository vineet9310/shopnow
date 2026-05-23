import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, ArrowRight, ChevronRight, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useGetMyOrdersQuery } from '../api/apiSlice';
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
        return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'confirmed':
        return 'text-indigo-600 bg-indigo-50 border-indigo-100';
      case 'shipped':
        return 'text-violet-600 bg-violet-50 border-violet-100';
      case 'delivered':
        return 'text-green-600 bg-green-50 border-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-50 border-red-100';
      default:
        return 'text-dark-600 bg-dark-50 border-dark-100';
    }
  };

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-12 space-y-6">
          <div className="w-16 h-16 bg-dark-50 rounded-full flex items-center justify-center mx-auto text-dark-400">
            <Package size={28} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-dark-900">No Orders Placed Yet</h2>
            <p className="text-dark-600 text-sm">
              Your transactional record is empty. Explore our catalog of products and try checking out with COD or simulated payments.
            </p>
          </div>
          <Link to="/products" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            Explore Curated Collections <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Order History</h1>
        <p className="text-xs text-dark-500 mt-1">Review active shipments, delivery tracking statuses, and invoices</p>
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
              className="glass-card bg-white border border-dark-100 hover:border-dark-250 transition-all p-5 flex flex-col sm:flex-row gap-5 justify-between items-start sm:items-center relative"
            >
              <div className="space-y-3 w-full sm:w-auto">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-black text-dark-900">
                    Order #{order._id.substring(18).toUpperCase()}
                  </span>
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 border rounded-full uppercase tracking-wider ${getStatusStyle(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>

                <div className="flex gap-4 text-xs font-semibold text-dark-500">
                  <div className="flex items-center gap-1">
                    <Calendar size={13} />
                    <span>{dateStr}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Package size={13} />
                    <span>{order.items?.length || 0} product(s)</span>
                  </div>
                </div>

                {/* Overlapping small image thumbnails preview */}
                <div className="flex gap-2 pt-1 overflow-x-auto scrollbar-none">
                  {order.items?.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="w-10 h-10 bg-dark-50 border border-dark-100 rounded-lg p-0.5 flex items-center justify-center shrink-0"
                      title={item.name}
                    >
                      <img 
                        src={item.image || 'https://via.placeholder.com/40'} 
                        alt={item.name} 
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-4 sm:pt-0">
                <div className="text-left sm:text-right">
                  <span className="block text-[10px] text-dark-400 font-bold uppercase tracking-wider">Amount Paid</span>
                  <span className="text-base font-black text-primary-500">
                    ₹{order.grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <Link
                  to={`/orders/${order._id}`}
                  className="btn-secondary py-2.5 px-4 text-xs font-extrabold flex items-center gap-1 hover:bg-dark-50"
                >
                  View Details <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-1.5 justify-center items-center text-[10px] text-dark-400 font-extrabold uppercase pt-4">
        <ShieldCheck size={14} className="text-primary-500 animate-pulse-slow" /> Real-time order dispatch synchronization active
      </div>
    </div>
  );
};

export default MyOrders;
