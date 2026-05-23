import React from 'react';
import { Link } from 'react-router-dom';
import { 
  IndianRupee, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  ArrowRight,
  TrendingUp,
  ClipboardList
} from 'lucide-react';
import { useGetAdminStatsQuery, useGetAllOrdersQuery } from '../../api/apiSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Loader from '../../components/common/Loader';

const Dashboard = () => {
  const { data: statsResponse, isLoading: statsLoading } = useGetAdminStatsQuery();
  const { data: ordersResponse, isLoading: ordersLoading } = useGetAllOrdersQuery({ limit: 5 });

  const stats = statsResponse?.data || {
    totalRevenue: 0,
    totalOrders: 0,
    totalUsers: 0,
    lowStockCount: 0
  };

  const recentOrders = ordersResponse?.data || [];

  // Helper for status styling
  const getStatusStyle = (status) => {
    switch (status) {
      case 'placed': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'confirmed': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'shipped': return 'bg-violet-50 text-violet-600 border-violet-100';
      case 'delivered': return 'bg-green-50 text-green-600 border-green-100';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-dark-50 text-dark-600 border-dark-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Side: Main Stats Content */}
        <div className="lg:col-span-9 space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Overview Dashboard</h1>
            <p className="text-xs text-dark-500 mt-1">Real-time analytical summaries aggregating active store operations</p>
          </div>

          {statsLoading ? (
            <Loader />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              {/* Revenue metric */}
              <div className="glass-card bg-white border border-dark-100 p-5 flex items-center gap-4 hover:scale-[1.02] transition-all">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center shrink-0">
                  <IndianRupee size={22} />
                </div>
                <div className="space-y-0.5 truncate">
                  <span className="block text-[10px] text-dark-400 font-extrabold uppercase tracking-wider">Total Revenue</span>
                  <span className="block text-xl font-black text-dark-900">
                    ₹{stats.totalRevenue.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Orders count metric */}
              <div className="glass-card bg-white border border-dark-100 p-5 flex items-center gap-4 hover:scale-[1.02] transition-all">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                  <ClipboardList size={22} />
                </div>
                <div className="space-y-0.5 truncate">
                  <span className="block text-[10px] text-dark-400 font-extrabold uppercase tracking-wider">Total Orders</span>
                  <span className="block text-xl font-black text-dark-900">
                    {stats.totalOrders}
                  </span>
                </div>
              </div>

              {/* Customers metric */}
              <div className="glass-card bg-white border border-dark-100 p-5 flex items-center gap-4 hover:scale-[1.02] transition-all">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center shrink-0">
                  <Users size={22} />
                </div>
                <div className="space-y-0.5 truncate">
                  <span className="block text-[10px] text-dark-400 font-extrabold uppercase tracking-wider">Registered Users</span>
                  <span className="block text-xl font-black text-dark-900">
                    {stats.totalUsers}
                  </span>
                </div>
              </div>

              {/* Low stock metric */}
              <div className={`glass-card bg-white border p-5 flex items-center gap-4 hover:scale-[1.02] transition-all ${
                stats.lowStockCount > 0 ? 'border-amber-200 shadow-amber-50/20' : 'border-dark-100'
              }`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  stats.lowStockCount > 0 ? 'bg-amber-50 text-amber-600 animate-pulse-slow' : 'bg-dark-50 text-dark-500'
                }`}>
                  <AlertTriangle size={22} />
                </div>
                <div className="space-y-0.5 truncate">
                  <span className="block text-[10px] text-dark-400 font-extrabold uppercase tracking-wider">Low Stock alerts</span>
                  <span className={`block text-xl font-black ${
                    stats.lowStockCount > 0 ? 'text-amber-600' : 'text-dark-900'
                  }`}>
                    {stats.lowStockCount}
                  </span>
                </div>
              </div>

            </div>
          )}

          {/* Recent Orders table logs */}
          <div className="glass-card bg-white border border-dark-100 p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-dark-100">
              <h2 className="text-lg font-extrabold text-dark-900 flex items-center gap-2">
                <TrendingUp className="text-primary-500" size={20} /> Recent MERN Orders
              </h2>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-primary-500 uppercase tracking-widest hover:text-primary-600"
              >
                Manage All <ArrowRight size={14} />
              </Link>
            </div>

            {ordersLoading ? (
              <Loader />
            ) : recentOrders.length === 0 ? (
              <div className="text-center py-10 bg-dark-50 rounded-2xl border border-dashed">
                <ShoppingBag className="mx-auto text-dark-400 mb-2" size={24} />
                <p className="text-sm font-semibold text-dark-700">No recent orders logged</p>
                <p className="text-xs text-dark-400 mt-0.5">As customers buy goods, live logs populate here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-dark-150 scrollbar-thin">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-dark-50 text-dark-500 font-extrabold uppercase border-b border-dark-150">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Items Count</th>
                      <th className="p-4">Grand Total</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                    {recentOrders.map((ord) => {
                      const dateStr = new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: '2-digit'
                      });
                      
                      return (
                        <tr key={ord._id} className="hover:bg-dark-50/50 transition-colors">
                          <td className="p-4 font-mono font-bold text-dark-900">
                            #{ord._id.substring(18).toUpperCase()}
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <span className="block font-bold text-dark-900">{ord.user?.name || 'Guest User'}</span>
                              <span className="block text-[10px] text-dark-400 font-medium">{ord.user?.email || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="p-4 text-dark-500">{dateStr}</td>
                          <td className="p-4 text-center">{ord.items?.length || 0}</td>
                          <td className="p-4 font-black text-dark-900">
                            ₹{ord.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 border text-[9px] font-extrabold uppercase rounded-full tracking-wider ${getStatusStyle(ord.orderStatus)}`}>
                              {ord.orderStatus}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <Link
                              to={`/orders/${ord._id}`}
                              className="text-primary-500 font-bold hover:underline"
                            >
                              Track
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
