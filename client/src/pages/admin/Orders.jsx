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
  Filter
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
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Order Fulfilment</h1>
              <p className="text-xs text-dark-500 mt-1">Review checkout receipts, manage status steppers, and process shipments</p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2 bg-white border border-dark-150 rounded-xl px-3 py-1.5 self-stretch sm:self-auto shadow-sm">
              <Filter size={14} className="text-dark-400 shrink-0" />
              <select
                className="bg-transparent text-xs font-bold text-dark-700 outline-none cursor-pointer pr-4"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">All Statuses</option>
                <option value="placed">Placed</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <Loader />
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed rounded-3xl">
              <ClipboardList className="mx-auto text-dark-400 mb-2" size={32} />
              <h3 className="text-base font-bold text-dark-900">No matching orders found</h3>
              <p className="text-xs text-dark-500 mt-1">Adjust filters or check if users have initiated purchases.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-dark-150 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-dark-50 text-dark-500 font-extrabold uppercase border-b border-dark-150">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer Details</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Fulfillment Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                    {orders.map((ord) => {
                      const dateStr = new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      });

                      const showActionButtons = ['placed', 'confirmed', 'shipped'].includes(ord.orderStatus);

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
                          <td className="p-4 font-black text-dark-900">
                            ₹{ord.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 border text-[9px] font-extrabold uppercase rounded-full tracking-wider ${getStatusStyle(ord.orderStatus)}`}>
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
                                  className="px-3 py-1.5 bg-primary-50 hover:bg-primary-500 hover:text-white border border-primary-100 text-primary-600 font-extrabold text-[10px] uppercase rounded-xl transition-all tracking-wider shadow-sm flex items-center gap-1"
                                >
                                  {ord.orderStatus === 'placed' && 'Confirm'}
                                  {ord.orderStatus === 'confirmed' && 'Ship'}
                                  {ord.orderStatus === 'shipped' && 'Deliver'}
                                  <ArrowRight size={10} />
                                </button>
                              ) : (
                                <span className="text-[10px] text-dark-400 font-extrabold uppercase tracking-widest">
                                  COMPLETED
                                </span>
                              )}

                              {/* Admin Cancellation */}
                              {['placed', 'confirmed'].includes(ord.orderStatus) && (
                                <button
                                  onClick={() => handleCancelOrder(ord._id)}
                                  className="text-red-500 hover:text-red-700 text-[10px] uppercase font-extrabold tracking-wider hover:underline"
                                >
                                  Cancel
                                </button>
                              )}

                              <Link
                                to={`/orders/${ord._id}`}
                                className="text-dark-400 hover:text-primary-500"
                                title="Audit Order details page"
                              >
                                <Eye size={15} />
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
                    className="px-3 py-1.5 border border-dark-200 text-xs font-bold rounded-lg hover:bg-dark-50 transition-colors disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-dark-500 font-medium">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border border-dark-200 text-xs font-bold rounded-lg hover:bg-dark-50 transition-colors disabled:opacity-40"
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
