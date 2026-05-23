import React, { useState } from 'react';
import { Tag, Plus, Trash2, Calendar, AlertTriangle, CheckCircle2, Ticket, Percent, DollarSign, CalendarDays, RefreshCw } from 'lucide-react';
import { useGetCouponsQuery, useCreateCouponMutation, useDeleteCouponMutation } from '../../api/apiSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Loader from '../../components/common/Loader';

const Coupons = () => {
  const { data: response, isLoading, error, refetch } = useGetCouponsQuery();
  const coupons = response?.data || [];

  const [createCoupon, { isLoading: isCreating }] = useCreateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();

  // Modal / Form states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [minCartAmount, setMinCartAmount] = useState('0');
  const [expiresAt, setExpiresAt] = useState(() => {
    // Default to 30 days from now
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [usageLimit, setUsageLimit] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const generateRandomCode = () => {
    const letters = 'SHOPNOW';
    const num = Math.floor(10 + Math.random() * 90); // 2-digit random number
    const suffixes = ['SALE', 'DEAL', 'FEST', 'HOT', 'GOLD'];
    const randomSuffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    setCode(`${letters}${num}${randomSuffix}`);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!code || !discountType || discountValue === undefined || !expiresAt) {
      setFormError('Please fill in all required fields.');
      return;
    }

    try {
      await createCoupon({
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minCartAmount: Number(minCartAmount) || 0,
        expiresAt: new Date(expiresAt),
        usageLimit: usageLimit !== '' ? Number(usageLimit) : null,
        isActive
      }).unwrap();

      // Reset Form & Close Modal
      setCode('');
      setDiscountType('percentage');
      setDiscountValue('');
      setMinCartAmount('0');
      setUsageLimit('');
      setIsActive(true);
      setShowCreateModal(false);
      alert('Coupon code successfully created and launched!');
    } catch (err) {
      console.error(err);
      setFormError(err.data?.message || err.message || 'Failed to create coupon');
    }
  };

  const handleDelete = async (couponId, couponCode) => {
    if (window.confirm(`Are you sure you want to permanently delete coupon "${couponCode}"?`)) {
      try {
        await deleteCoupon(couponId).unwrap();
        alert(`Coupon "${couponCode}" successfully deleted.`);
      } catch (err) {
        console.error(err);
        alert(err.data?.message || err.message || 'Failed to delete coupon');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-8 space-y-4">
          <AlertTriangle className="mx-auto text-red-500" size={48} />
          <h2 className="text-2xl font-bold text-dark-900">Failed to Retrieve Coupons</h2>
          <p className="text-dark-600 text-sm">
            An unexpected error occurred while loading administrative promo codes.
          </p>
        </div>
      </div>
    );
  }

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
              <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight flex items-center gap-2">
                <Ticket className="text-amber-500" size={28} /> Coupon Promotions
              </h1>
              <p className="text-xs text-dark-500 mt-1">Generate, configure, track and delete promotional discounts</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary py-2.5 px-4 text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <Plus size={15} /> Create Promo Code
            </button>
          </div>

          {coupons.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed rounded-3xl p-6">
              <Ticket className="mx-auto text-dark-300 mb-3" size={40} />
              <h3 className="text-base font-bold text-dark-900">No active promo codes</h3>
              <p className="text-xs text-dark-500 max-w-xs mx-auto mt-1 mb-6">
                Create your first promotional discount coupon code to incentivize purchases and drive sales.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary py-2 px-5 text-xs font-semibold"
              >
                Add Coupon Code
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-dark-150 bg-white">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-dark-50 text-dark-500 font-extrabold uppercase border-b border-dark-150">
                    <th className="p-4">Promo Coupon</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Value</th>
                    <th className="p-4">Min Spend</th>
                    <th className="p-4">Expiry Date</th>
                    <th className="p-4">Limits / Count</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                  {coupons.map((coupon) => {
                    const expiryDate = new Date(coupon.expiresAt);
                    const isExpired = expiryDate < new Date();
                    const dateStr = expiryDate.toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    });

                    return (
                      <tr key={coupon._id} className="hover:bg-dark-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                              <Tag size={14} />
                            </div>
                            <span className="font-mono text-sm font-black text-dark-900 uppercase">
                              {coupon.code}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          {coupon.discountType === 'percentage' ? (
                            <span className="inline-flex items-center gap-0.5 text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full uppercase">
                              <Percent size={8} /> Percent
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-[9px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full uppercase">
                              <DollarSign size={8} /> Fixed
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-dark-900 font-extrabold">
                          {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                        </td>
                        <td className="p-4 text-dark-500 font-semibold">
                          ₹{coupon.minCartAmount}
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 ${isExpired ? 'text-rose-600' : 'text-dark-500'}`}>
                            <CalendarDays size={12} className="shrink-0" />
                            <span>{dateStr}</span>
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="space-y-0.5">
                            <span className="block text-dark-800">Used: {coupon.usageCount} time(s)</span>
                            <span className="block text-[10px] text-dark-400">
                              Limit: {coupon.usageLimit !== null ? `${coupon.usageLimit} max` : 'Unlimited'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          {isExpired ? (
                            <span className="inline-flex items-center text-[9px] bg-red-50 border border-red-100 text-red-650 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Expired
                            </span>
                          ) : coupon.isActive ? (
                            <span className="inline-flex items-center text-[9px] bg-green-50 border border-green-100 text-green-650 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[9px] bg-dark-50 border border-dark-100 text-dark-500 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDelete(coupon._id, coupon.code)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Coupon"
                          >
                            <Trash2 size={14} />
                          </button>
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

      {/* CREATE COUPON GLASS MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card bg-white border border-dark-150 max-w-md w-full p-6 space-y-6 shadow-premium relative animate-float">
            <div className="flex justify-between items-center border-b border-dark-100 pb-3">
              <h3 className="text-lg font-black text-dark-900 tracking-tight flex items-center gap-1.5">
                <Ticket className="text-amber-500" size={20} /> Create New Coupon
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-dark-400 hover:text-dark-600 font-extrabold text-sm uppercase tracking-wider"
              >
                Close
              </button>
            </div>

            {formError && (
              <div className="bg-red-50 border border-red-150 text-red-650 text-xs p-3 rounded-xl flex gap-1.5 items-center font-medium">
                <AlertTriangle size={15} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between items-baseline">
                  <label className="text-[10px] font-extrabold text-dark-500 uppercase">Coupon Code</label>
                  <button
                    type="button"
                    onClick={generateRandomCode}
                    className="text-[9px] text-primary-500 hover:underline flex items-center gap-0.5 font-bold uppercase tracking-wider"
                  >
                    <RefreshCw size={8} /> Generate Code
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Nepal50"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="form-input text-sm py-2 px-3 font-mono font-bold uppercase"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-dark-500 uppercase">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    className="form-input text-sm py-2 px-3"
                    required
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Flat (₹)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-dark-500 uppercase">
                    Discount Value {discountType === 'percentage' ? '(%)' : '(₹)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder={discountType === 'percentage' ? '20' : '200'}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="form-input text-sm py-2 px-3"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-dark-500 uppercase">Min Cart Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={minCartAmount}
                    onChange={(e) => setMinCartAmount(e.target.value)}
                    className="form-input text-sm py-2 px-3"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-dark-500 uppercase">Usage Limit (Max)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    className="form-input text-sm py-2 px-3"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-dark-500 uppercase">Expiration Date</label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="form-input text-sm py-2 px-3"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded border-dark-300 text-primary-500 focus:ring-primary-500/20"
                />
                <label htmlFor="isActiveToggle" className="text-xs font-bold text-dark-700 cursor-pointer">
                  Activate this promo coupon code immediately
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-dark-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 border border-dark-200 text-xs font-bold text-dark-600 rounded-xl hover:bg-dark-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 btn-primary py-2.5 text-xs font-bold shadow-md"
                >
                  {isCreating ? 'Creating...' : 'Save & Launch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
