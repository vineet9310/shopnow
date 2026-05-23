import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const orderId = location.state?.orderId;

  useEffect(() => {
    // Fire high-density confetti explosion upon load!
    const duration = 2 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

    // Fallback safeguard: If no orderId in state, redirect to home page after 10 seconds
    if (!orderId) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [orderId, navigate]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center">
      <div className="glass-card max-w-lg mx-auto p-10 sm:p-12 space-y-8 bg-white border border-dark-100 relative overflow-hidden shadow-premium">
        
        {/* Animated background blur circles */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-green-500/15 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl"></div>

        {/* Success Icon */}
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto text-green-500 animate-pulse-slow">
          <CheckCircle2 size={44} strokeWidth={1.5} />
        </div>

        {/* Text descriptions */}
        <div className="space-y-3">
          <span className="text-[10px] font-extrabold text-green-600 bg-green-50 px-3 py-1 rounded-full uppercase tracking-wider">
            Transaction Complete
          </span>
          <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight leading-tight">
            Thank You for Your Order!
          </h1>
          <p className="text-sm text-dark-600 leading-relaxed font-medium">
            Your payment has been successfully verified, stock inventory reserves updated, and order initialized. We will send you updates on delivery progress.
          </p>
        </div>

        {/* Order Details box */}
        {orderId ? (
          <div className="bg-dark-50 rounded-2xl border border-dark-150 p-4 space-y-2 text-left">
            <div className="flex justify-between text-xs font-semibold text-dark-500 border-b border-dark-100 pb-2">
              <span>Order Number</span>
              <span className="font-extrabold text-dark-900">#{orderId.substring(18).toUpperCase()}</span>
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-dark-400 pt-1">
              <span>Transaction ID</span>
              <span className="font-mono text-dark-600 select-all">{orderId}</span>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4 text-xs text-amber-700 font-medium">
            ⚠️ Order detail ID context not received. You can review all orders directly inside your profile section.
          </div>
        )}

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/products"
            className="flex-1 py-3 border border-dark-200 text-xs font-bold text-dark-600 rounded-xl hover:bg-dark-50 transition-colors flex items-center justify-center gap-1"
          >
            <ShoppingBag size={14} /> Continue Shopping
          </Link>
          
          {orderId && (
            <Link
              to={`/orders/${orderId}`}
              className="flex-1 btn-primary py-3 flex items-center justify-center gap-1.5 text-xs font-bold shadow-md"
            >
              Track Your Order <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {/* Trusted security footer */}
        <div className="flex items-center justify-center gap-1.5 text-[9px] text-dark-400 font-extrabold tracking-wide uppercase pt-2">
          <ShieldCheck size={14} className="text-primary-500" /> Confirmed checkout securely synced via REST APIs
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;
