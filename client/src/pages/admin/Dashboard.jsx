import React from 'react';
import { Link } from 'react-router-dom';
import { 
  IndianRupee, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  ArrowRight,
  TrendingUp,
  ClipboardList,
  Calendar,
  Layers,
  ArrowUpRight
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
      case 'placed': return 'bg-sky-50 text-sky-600 border-sky-100/60';
      case 'confirmed': return 'bg-indigo-50 text-indigo-600 border-indigo-100/60';
      case 'shipped': return 'bg-violet-50 text-violet-600 border-violet-100/60';
      case 'delivered': return 'bg-emerald-50 text-emerald-600 border-emerald-100/60';
      case 'cancelled': return 'bg-rose-50 text-rose-600 border-rose-100/60';
      default: return 'bg-slate-50 text-slate-600 border-slate-100/60';
    }
  };

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Side: Main Stats Content */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Executive Welcome Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-dark-950 rounded-2xl p-6 sm:p-8 text-white shadow-premium border border-slate-800/80">
            {/* Background luxury gradient circles */}
            <div className="absolute right-0 top-0 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
            <div className="absolute left-1/3 bottom-0 w-60 h-60 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-primary-400 text-xs font-black uppercase tracking-widest">
                  <Layers size={12} className="animate-pulse" />
                  <span>Central Operations Console</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-sans">
                  Store Control Center
                </h1>
                <p className="text-xs text-slate-400 max-w-xl font-medium leading-relaxed">
                  Welcome back, Administrator. Real-time data sync is active. Review live client orders, aggregate sales metrics, and synchronize inventory levels.
                </p>
              </div>

              <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl backdrop-blur-md self-stretch md:self-auto justify-center">
                <Calendar size={14} className="text-primary-400" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-200">
                  {todayStr}
                </span>
              </div>
            </div>
          </div>

          {statsLoading ? (
            <div className="py-12"><Loader /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              {/* Revenue metric */}
              <div className="glass-card bg-white border border-slate-200/60 p-5 flex flex-col justify-between hover:shadow-glass-hover hover:-translate-y-0.5 transition-all duration-300 rounded-2xl relative overflow-hidden group">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 truncate">
                    <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-widest">Total Revenue</span>
                    <span className="block text-2xl font-black text-dark-900 mt-1">
                      ₹{stats.totalRevenue.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 border border-emerald-100/50">
                    <IndianRupee size={18} />
                  </div>
                </div>
                {/* SVG Sparkline */}
                <div className="mt-4 pt-2 border-t border-slate-50 flex items-end justify-between">
                  <svg className="w-24 h-6 text-emerald-500" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <path d="M0,25 Q15,5 30,18 T60,8 T90,20 T100,5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <span className="text-[9px] text-emerald-600 font-extrabold flex items-center gap-0.5 bg-emerald-50/50 px-1.5 py-0.5 rounded-md">
                    +12.4% <ArrowUpRight size={10} />
                  </span>
                </div>
              </div>

              {/* Orders count metric */}
              <div className="glass-card bg-white border border-slate-200/60 p-5 flex flex-col justify-between hover:shadow-glass-hover hover:-translate-y-0.5 transition-all duration-300 rounded-2xl relative overflow-hidden group">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 truncate">
                    <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-widest">Total Orders</span>
                    <span className="block text-2xl font-black text-dark-900 mt-1">
                      {stats.totalOrders}
                    </span>
                  </div>
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 border border-blue-100/50">
                    <ClipboardList size={18} />
                  </div>
                </div>
                {/* SVG Sparkline */}
                <div className="mt-4 pt-2 border-t border-slate-50 flex items-end justify-between">
                  <svg className="w-24 h-6 text-blue-500" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <path d="M0,20 Q15,22 30,8 T60,18 T90,5 T100,10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <span className="text-[9px] text-blue-600 font-extrabold flex items-center gap-0.5 bg-blue-50/50 px-1.5 py-0.5 rounded-md">
                    +8.2% <ArrowUpRight size={10} />
                  </span>
                </div>
              </div>

              {/* Customers metric */}
              <div className="glass-card bg-white border border-slate-200/60 p-5 flex flex-col justify-between hover:shadow-glass-hover hover:-translate-y-0.5 transition-all duration-300 rounded-2xl relative overflow-hidden group">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 truncate">
                    <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-widest">Registered Users</span>
                    <span className="block text-2xl font-black text-dark-900 mt-1">
                      {stats.totalUsers}
                    </span>
                  </div>
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 border border-indigo-100/50">
                    <Users size={18} />
                  </div>
                </div>
                {/* SVG Sparkline */}
                <div className="mt-4 pt-2 border-t border-slate-50 flex items-end justify-between">
                  <svg className="w-24 h-6 text-indigo-500" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <path d="M0,25 Q20,15 40,22 T70,8 T100,5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <span className="text-[9px] text-indigo-600 font-extrabold flex items-center gap-0.5 bg-indigo-50/50 px-1.5 py-0.5 rounded-md">
                    +15.7% <ArrowUpRight size={10} />
                  </span>
                </div>
              </div>

              {/* Low stock metric */}
              <div className={`glass-card bg-white border p-5 flex flex-col justify-between hover:shadow-glass-hover hover:-translate-y-0.5 transition-all duration-300 rounded-2xl relative overflow-hidden group ${
                stats.lowStockCount > 0 ? 'border-amber-200 bg-amber-50/10' : 'border-slate-200/60'
              }`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 truncate">
                    <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-widest">Low Stock Alerts</span>
                    <span className={`block text-2xl font-black mt-1 ${
                      stats.lowStockCount > 0 ? 'text-amber-600' : 'text-dark-900'
                    }`}>
                      {stats.lowStockCount}
                    </span>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    stats.lowStockCount > 0 ? 'bg-amber-100 text-amber-600 border-amber-200 animate-pulse' : 'bg-slate-50 text-slate-400 border-slate-100'
                  }`}>
                    <AlertTriangle size={18} />
                  </div>
                </div>
                {/* SVG Sparkline */}
                <div className="mt-4 pt-2 border-t border-slate-50 flex items-end justify-between">
                  <svg className={`w-24 h-6 ${stats.lowStockCount > 0 ? 'text-amber-500' : 'text-slate-400'}`} viewBox="0 0 100 30" preserveAspectRatio="none">
                    {stats.lowStockCount > 0 ? (
                      <path d="M0,10 Q20,25 40,8 T80,22 T100,5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    ) : (
                      <path d="M0,15 L100,15" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3,3" />
                    )}
                  </svg>
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                    stats.lowStockCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-150 text-slate-550'
                  }`}>
                    {stats.lowStockCount > 0 ? 'Urgent' : 'Secure'}
                  </span>
                </div>
              </div>

            </div>
          )}

          {/* Recent Orders Table Ledger */}
          <div className="glass-card bg-white border border-slate-200/60 p-6 space-y-5 rounded-2xl shadow-premium">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="space-y-0.5">
                <h2 className="text-base font-black text-dark-900 flex items-center gap-2">
                  <TrendingUp className="text-primary-500" size={18} /> 
                  <span>Live Transaction Ledger</span>
                </h2>
                <p className="text-[10px] text-dark-400 font-medium">Aggregating the 5 most recent retail orders placed on the system</p>
              </div>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[9px] font-extrabold text-primary-500 hover:bg-primary-500 hover:text-white hover:border-primary-500 transition-all duration-300 uppercase tracking-wider"
              >
                <span>Fulfill Ledger</span> 
                <ArrowRight size={10} />
              </Link>
            </div>

            {ordersLoading ? (
              <div className="py-8"><Loader /></div>
            ) : recentOrders.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <ShoppingBag className="mx-auto text-dark-300 mb-2" size={28} />
                <p className="text-xs font-bold text-dark-700">No active transaction history</p>
                <p className="text-[10px] text-dark-400 mt-0.5">Live transaction telemetry will stream and index here upon checkout.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-dark-400 font-extrabold uppercase border-b border-slate-100 text-[10px] tracking-wider">
                      <th className="p-4">Reference ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Timeline</th>
                      <th className="p-4 text-center">Items</th>
                      <th className="p-4">Grand Total</th>
                      <th className="p-4">Fulfillment</th>
                      <th className="p-4 text-center">Telemetry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-dark-700">
                    {recentOrders.map((ord) => {
                      const dateStr = new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      });
                      
                      return (
                        <tr key={ord._id} className="hover:bg-slate-50/40 transition-colors duration-200">
                          <td className="p-4 font-mono font-bold text-primary-500 text-[11px]">
                            #{ord._id.substring(18).toUpperCase()}
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <span className="block font-bold text-dark-900">{ord.user?.name || 'Guest User'}</span>
                              <span className="block text-[9px] text-dark-400 font-mono select-all">{ord.user?.email || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="p-4 text-dark-500 font-medium">{dateStr}</td>
                          <td className="p-4 text-center font-bold text-dark-900">{ord.items?.length || 0}</td>
                          <td className="p-4 font-black text-dark-900">
                            ₹{ord.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 border text-[9px] font-black uppercase rounded-full tracking-wider ${getStatusStyle(ord.orderStatus)}`}>
                              {ord.orderStatus}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <Link
                              to={`/orders/${ord._id}`}
                              className="inline-flex items-center justify-center p-1 px-2.5 bg-slate-50 border border-slate-200/80 rounded-lg text-[9px] font-black text-dark-600 hover:text-primary-500 hover:bg-slate-100 transition-all duration-200 uppercase tracking-wider"
                            >
                              Audit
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

