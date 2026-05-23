import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ClipboardList, 
  Search, 
  Calendar, 
  Truck, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight,
  Eye,
  Loader2,
  Filter,
  PackageCheck
} from 'lucide-react';
import { 
  useGetAllOrdersQuery, 
  useUpdateOrderStatusMutation 
} from '../../api/apiSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Loader from '../../components/common/Loader';

const Orders = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  
  const { data: response, isLoading, refetch } = useGetAllOrdersQuery({
    page: currentPage,
    limit: 10,
    status: statusFilter || undefined
  });

  const orders = response?.data || [];
  const totalPages = response?.totalPages || 1;

  const [updateOrderStatus, { isLoading: isUpdatingStatus }] = useUpdateOrderStatusMutation();

  const handleStatusTransition = async (orderId, currentStatus) => {
    let nextStatus = '';
    let defaultNote = '';

    if (currentStatus === 'placed') {
      nextStatus = 'confirmed';
      defaultNote = 'Order packaging and invoice verified. Packing is complete.';
    } else if (currentStatus === 'confirmed') {
      nextStatus = 'shipped';
      defaultNote = 'Shipment handed over to logistic courier partners. Tracking active.';
    } else if (currentStatus === 'shipped') {
      nextStatus = 'delivered';
      defaultNote = 'Package successfully delivered and signatures verified at doorstep.';
    } else {
      return; // Already delivered or cancelled
    }

    const notePrompt = window.prompt(
      `Transition state from "${currentStatus.toUpperCase()}" to "${nextStatus.toUpperCase()}". Enter audit history log note:`, 
      defaultNote
    );

    if (notePrompt === null) return; // Cancelled prompt

    try {
      await updateOrderStatus({
        id: orderId,
        status: nextStatus,
        note: notePrompt || defaultNote
      }).unwrap();
      
      alert('Order status successfully progressed!');
      refetch();
    } catch (err) {
      alert(err.data?.message || err.message || 'Failed to update order status');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order as an administrator? This will restore stock levels.')) {
      try {
        await updateOrderStatus({
          id: orderId,
          status: 'cancelled',
          note: 'Order cancelled by Store Administrator. Stock levels restored.'
        }).unwrap();
        alert('Order status successfully cancelled.');
        refetch();
      } catch (err) {
        alert(err.data?.message || err.message || 'Failed to cancel order');
      }
    }
  };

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/60">
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-dark-900 tracking-tight flex items-center gap-2">
                <Truck className="text-primary-500 animate-pulse-slow" size={24} />
                <span>Logistics Fulfillment</span>
              </h1>
              <p className="text-xs text-dark-500 font-medium">Review customer invoices, trigger logistics flow steps, and process deliveries</p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 self-stretch sm:self-auto shadow-sm">
              <Filter size={13} className="text-dark-400 shrink-0" />
              <select
                className="bg-transparent text-[10px] font-black text-dark-700 outline-none cursor-pointer pr-4 uppercase tracking-wider"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">All Fulfillment Statuses</option>
                <option value="placed">Placed</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Luxury Fulfillment Stepper Banner */}
          <div className="glass-card bg-white border border-slate-200/60 p-4 rounded-2xl flex flex-wrap gap-4 items-center justify-between shadow-premium">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary-50 text-primary-600 rounded-xl">
                <ClipboardList size={16} />
              </div>
              <div className="space-y-0.5">
                <span className="block text-[9px] text-dark-400 font-extrabold uppercase tracking-widest">Active Operations Queue</span>
                <span className="block text-[11px] font-black text-dark-900 uppercase">Fulfillment Sequence Stages</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-[9px] font-black uppercase tracking-wider text-slate-400 overflow-x-auto py-1 scrollbar-none">
              <span className="bg-sky-50 text-sky-600 px-2.5 py-1 rounded-lg border border-sky-100/40">1. Placed</span>
              <ArrowRight size={10} className="text-slate-300" />
              <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-lg border border-indigo-100/40">2. Confirmed</span>
              <ArrowRight size={10} className="text-slate-300" />
              <span className="bg-violet-50 text-violet-600 px-2.5 py-1 rounded-lg border border-violet-100/40">3. Shipped</span>
              <ArrowRight size={10} className="text-slate-300" />
              <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-lg border border-emerald-100/40">4. Delivered</span>
            </div>
          </div>

          {isLoading ? (
            <div className="py-12"><Loader /></div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl p-6">
              <ClipboardList className="mx-auto text-dark-300 mb-3" size={36} />
              <h3 className="text-base font-extrabold text-dark-900">Zero matches loaded</h3>
              <p className="text-xs text-dark-550 max-w-xs mx-auto mt-1">Adjust filters or verify if clients have initiated store transactions.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-200/60 bg-white shadow-premium">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-dark-400 font-extrabold uppercase border-b border-slate-200/50 text-[10px] tracking-wider">
                      <th className="p-4">Reference ID</th>
                      <th className="p-4">Customer Details</th>
                      <th className="p-4">Timeline</th>
                      <th className="p-4">Grand Total</th>
                      <th className="p-4">Fulfillment Status</th>
                      <th className="p-4 text-center">Fulfillment Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-dark-750">
                    {orders.map((ord) => {
                      const dateStr = new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      });

                      const showActionButtons = ['placed', 'confirmed', 'shipped'].includes(ord.orderStatus);

                      return (
                        <tr key={ord._id} className="hover:bg-slate-50/30 transition-colors duration-200 group">
                          <td className="p-4 font-mono font-bold text-primary-500 text-[11px]">
                            #{ord._id.substring(18).toUpperCase()}
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <span className="block font-bold text-dark-900 text-xs">{ord.user?.name || 'Guest User'}</span>
                              <span className="block text-[9px] text-dark-400 font-mono select-all">{ord.user?.email || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="p-4 text-dark-500 font-medium">{dateStr}</td>
                          <td className="p-4 font-black text-dark-900">
                            ₹{ord.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 border text-[9px] font-black uppercase rounded-full tracking-wider ${getStatusStyle(ord.orderStatus)}`}>
                              {ord.orderStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-3">
                              {/* Progression CTA */}
                              {showActionButtons ? (
                                <button
                                  onClick={() => handleStatusTransition(ord._id, ord.orderStatus)}
                                  disabled={isUpdatingStatus}
                                  className={`px-3 py-1.5 border text-[9px] font-black uppercase rounded-xl transition-all duration-300 tracking-wider shadow-sm flex items-center gap-1 cursor-pointer ${
                                    ord.orderStatus === 'placed' 
                                      ? 'bg-indigo-50 border-indigo-150 text-indigo-650 hover:bg-indigo-500 hover:text-white hover:border-indigo-500' 
                                      : ord.orderStatus === 'confirmed'
                                      ? 'bg-violet-50 border-violet-150 text-violet-650 hover:bg-violet-500 hover:text-white hover:border-violet-500'
                                      : 'bg-emerald-50 border-emerald-150 text-emerald-650 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                                  }`}
                                >
                                  <span>
                                    {ord.orderStatus === 'placed' && 'Confirm'}
                                    {ord.orderStatus === 'confirmed' && 'Ship Courier'}
                                    {ord.orderStatus === 'shipped' && 'Mark Delivered'}
                                  </span>
                                  <ArrowRight size={9} />
                                </button>
                              ) : (
                                <span className="text-[9px] text-dark-400 font-black uppercase tracking-widest bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                                  Completed
                                </span>
                              )}

                              {/* Admin Cancellation */}
                              {['placed', 'confirmed'].includes(ord.orderStatus) && (
                                <button
                                  onClick={() => handleCancelOrder(ord._id)}
                                  className="text-dark-400 hover:text-red-500 text-[9px] uppercase font-black tracking-wider transition-colors hover:underline cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}

                              <Link
                                to={`/orders/${ord._id}`}
                                className="p-1.5 text-dark-400 hover:text-primary-500 hover:bg-slate-50 border border-transparent hover:border-slate-150 rounded-lg transition-all duration-200"
                                title="Audit specifications page"
                              >
                                <Eye size={14} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-end items-center gap-2 pt-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-2 border border-slate-200 text-[10px] uppercase tracking-wider font-extrabold text-dark-600 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-dark-500 font-extrabold px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-2 border border-slate-200 text-[10px] uppercase tracking-wider font-extrabold text-dark-600 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
