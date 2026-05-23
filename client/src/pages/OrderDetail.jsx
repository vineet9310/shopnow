import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Package, 
  MapPin, 
  CreditCard, 
  ChevronLeft, 
  AlertTriangle, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XOctagon,
  ShieldCheck
} from 'lucide-react';
import { useGetOrderByIdQuery, useCancelOrderMutation } from '../api/apiSlice';
import UserSidebar from '../components/common/UserSidebar';
import Loader from '../components/common/Loader';

const OrderDetail = () => {
  const { id } = useParams();
  const { data: response, isLoading, error } = useGetOrderByIdQuery(id);
  const order = response?.data;

  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-8 space-y-4">
          <AlertTriangle className="mx-auto text-amber-500" size={48} />
          <h2 className="text-2xl font-bold text-dark-900">Order Not Found</h2>
          <p className="text-dark-600 text-sm">
            We couldn't retrieve details for the specified transaction identifier.
          </p>
          <Link to="/orders" className="btn-primary inline-flex items-center gap-2 py-2 px-6">
            <ChevronLeft size={16} /> Back to History
          </Link>
        </div>
      </div>
    );
  }

  const handleCancelOrder = async () => {
    if (window.confirm('Are you sure you want to cancel this order? This action will restore product stock levels.')) {
      try {
        await cancelOrder(order._id).unwrap();
        alert('Order cancelled successfully.');
      } catch (err) {
        alert(err.data?.message || err.message || 'Failed to cancel order.');
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'placed': return <Clock size={16} className="text-blue-500" />;
      case 'confirmed': return <CheckCircle2 size={16} className="text-indigo-500" />;
      case 'shipped': return <Truck size={16} className="text-violet-500" />;
      case 'delivered': return <CheckCircle2 size={16} className="text-green-500" />;
      case 'cancelled': return <XOctagon size={16} className="text-red-500" />;
      default: return <Package size={16} className="text-dark-500" />;
    }
  };

  // Stepper steps configuration
  const steps = ['placed', 'confirmed', 'shipped', 'delivered'];
  const currentStepIndex = steps.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <UserSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Navigation header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/60">
            <div className="flex items-center gap-3">
              <Link to="/orders" className="p-2 text-dark-500 hover:text-primary-500 rounded-xl hover:bg-dark-50 transition-colors border border-slate-200/80">
                <ChevronLeft size={16} />
              </Link>
              <div>
                <h1 className="text-2xl font-black text-dark-900 tracking-tight flex items-center gap-2">
                  <Package className="text-primary-500" size={24} />
                  <span>Order Details</span>
                </h1>
                <p className="text-xs text-dark-500 mt-0.5">
                  ID: <span className="font-mono text-[10px] font-bold text-primary-500 bg-primary-50/50 border border-primary-100/50 px-2 py-0.5 rounded">{order._id}</span>
                </p>
              </div>
            </div>

            {/* Cancellation trigger */}
            {order.orderStatus === 'placed' && (
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling}
                className="py-2.5 px-5 bg-red-50 text-red-650 hover:bg-red-100 font-extrabold text-[10px] tracking-wider uppercase rounded-xl transition-all disabled:opacity-40 border-0 cursor-pointer"
              >
                {isCancelling ? 'Processing...' : 'Cancel Order'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* Left Column: Items details + address */}
            <div className="xl:col-span-2 space-y-6">
              
              {/* Order Items card */}
              <div className="glass-card bg-white border border-slate-200/60 p-6 space-y-4 rounded-2xl shadow-premium">
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Package size={16} className="text-primary-500" /> Line Items
                </h2>
                <div className="divide-y divide-slate-100">
                  {order.items?.map((item) => (
                    <div key={item._id} className="flex gap-4 py-4 items-center justify-between">
                      <div className="flex gap-3.5 items-center max-w-[75%]">
                        <div className="w-12 h-12 bg-slate-50 border border-slate-250 rounded-xl p-1 shrink-0 flex items-center justify-center">
                          <img src={item.image || 'https://via.placeholder.com/50'} alt={item.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-dark-900 leading-snug line-clamp-1">
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-dark-500 font-semibold">
                            Qty: {item.qty} × ₹{(item.price || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <span className="font-black text-dark-900 text-xs">
                        ₹{((item.price || 0) * (item.qty || 0)).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery & Billing Address details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="glass-card bg-white border border-slate-200/60 p-6 space-y-3 rounded-2xl shadow-premium">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
                    <MapPin size={15} className="text-primary-500" /> Shipping Address
                  </h3>
                  <div className="text-[11px] font-semibold text-dark-700 leading-relaxed">
                    <p className="font-extrabold text-dark-900 pb-1">{order.user?.name}</p>
                    <p className="text-dark-600 font-bold">{order.shippingAddress?.line1}</p>
                    <p className="text-dark-500 font-bold">{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
                    <p className="text-dark-550 font-black">{order.shippingAddress?.pincode}</p>
                    <p className="pt-2 text-dark-400 font-black">📞 Phone: {order.shippingAddress?.phone}</p>
                  </div>
                </div>

                <div className="glass-card bg-white border border-slate-200/60 p-6 space-y-3 rounded-2xl shadow-premium">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
                    <CreditCard size={15} className="text-primary-500" /> Payment Info
                  </h3>
                  <div className="text-[11px] font-bold text-dark-700 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-dark-400 font-extrabold text-[9px] uppercase tracking-wider">Method:</span>
                      <span className="font-black uppercase text-dark-900 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded text-[10px]">{order.payment?.method}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-dark-400 font-extrabold text-[9px] uppercase tracking-wider">Status:</span>
                      <span className={`font-black uppercase px-2 py-0.5 rounded text-[10px] ${
                        order.payment?.status === 'paid' 
                          ? 'bg-emerald-50 border border-emerald-100 text-emerald-600' 
                          : 'bg-amber-50 border border-amber-100 text-amber-600'
                      }`}>{order.payment?.status}</span>
                    </div>
                    {order.payment?.razorpayPaymentId && (
                      <div className="flex justify-between items-center pt-1 font-mono text-[9px] text-dark-450 border-t border-slate-50 mt-1">
                        <span>Pay ID:</span>
                        <span className="truncate max-w-[120px] font-semibold">{order.payment?.razorpayPaymentId}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Tracking Visual Stepper + Finances */}
            <div className="space-y-6 xl:col-span-1 lg:sticky lg:top-24 h-fit">
              
              {/* Visual Tracking Stepper */}
              <div className="glass-card bg-white border border-slate-200/60 p-6 space-y-6 rounded-2xl shadow-premium">
                <h3 className="text-xs font-black uppercase text-slate-900 border-b border-slate-100 pb-3 tracking-wider">
                  Shipment Status
                </h3>

                {isCancelled ? (
                  <div className="bg-rose-50 text-rose-750 text-[10px] p-4 rounded-xl border border-rose-100 space-y-1">
                    <div className="flex gap-1.5 items-center font-black uppercase tracking-wider">
                      <XOctagon size={15} /> Order Cancelled
                    </div>
                    <p className="font-semibold text-rose-600/90 leading-relaxed pt-0.5">
                      This transaction has been terminated. Stocks were restored to inventory parameters successfully.
                    </p>
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-6 border-l border-slate-100">
                    {steps.map((step, idx) => {
                      const isDone = currentStepIndex >= idx;
                      const isActive = currentStepIndex === idx;

                      return (
                        <div key={step} className="relative flex flex-col justify-start">
                          {/* Step Indicator Dot */}
                          <span className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center border-2 bg-white transition-all ${
                            isDone 
                              ? 'border-primary-500 bg-primary-500 shadow-sm ring-4 ring-primary-500/10' 
                              : 'border-slate-300'
                          }`}>
                            {isDone && <CheckCircle2 size={10} className="text-white" />}
                          </span>

                          <div>
                            <span className={`block text-[10px] font-black uppercase tracking-wider ${
                              isActive ? 'text-primary-500' : isDone ? 'text-dark-900' : 'text-dark-400'
                            }`}>
                              {step}
                            </span>
                            
                            {/* Status Note matching server history logs */}
                            {isDone && (
                              <span className="block text-[9px] text-dark-500 font-bold leading-relaxed pt-0.5">
                                {order.statusHistory?.find(h => h.status === step)?.note || `Order progressed to ${step}`}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Central Timeline History Logs */}
                {order.statusHistory?.length > 0 && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/85 space-y-3">
                    <h4 className="text-[9px] font-black uppercase text-dark-500 tracking-wider flex items-center gap-1">
                      <Calendar size={12} className="text-primary-500" /> Audit Timeline Log
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
                      {order.statusHistory.map((log, logIdx) => (
                        <div key={logIdx} className="text-[10px] border-b border-slate-250/60 pb-2 last:border-b-0 space-y-0.5 text-dark-600">
                          <div className="flex gap-1.5 items-center font-extrabold text-dark-900 uppercase text-[9px]">
                            {getStatusIcon(log.status)}
                            <span>{log.status}</span>
                          </div>
                          <p className="font-semibold leading-snug">{log.note}</p>
                          <span className="block text-[8px] text-dark-400 font-bold">
                            {new Date(log.updatedAt || order.updatedAt).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Detailed Financial Summary */}
              <div className="glass-card bg-white border border-slate-200/60 p-6 space-y-4 rounded-2xl shadow-premium">
                <h3 className="text-xs font-black uppercase text-slate-900 border-b border-slate-100 pb-3 tracking-wider">
                  Total Invoice
                </h3>
                <div className="space-y-2 text-xs font-bold text-dark-600">
                  <div className="flex justify-between">
                    <span>Items Subtotal:</span>
                    <span className="text-dark-900">₹{(order.itemsTotal || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping Fee:</span>
                    {(order.shippingFee ?? 0) === 0 ? (
                      <span className="text-green-600 font-black uppercase text-[10px]">FREE</span>
                    ) : (
                      <span className="text-dark-900">₹{order.shippingFee.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18% standard):</span>
                    <span className="text-dark-900">₹{(order.tax || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <hr className="border-slate-100 my-1" />
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="text-xs font-black text-dark-900">Grand Total:</span>
                    <span className="text-base font-black text-primary-500">₹{(order.grandTotal || 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

            </div>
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

export default OrderDetail;
