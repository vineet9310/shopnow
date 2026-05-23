import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  ShieldCheck, 
  MapPin, 
  Plus, 
  CreditCard, 
  DollarSign, 
  ArrowRight, 
  ChevronLeft, 
  AlertTriangle,
  Lock,
  Loader2,
  CheckCircle2,
  Gift,
  Tag,
  QrCode,
  Zap
} from 'lucide-react';
import { 
  useCreateOrderMutation, 
  useVerifyPaymentMutation,
  useValidateCouponMutation,
  useGetActiveCouponsQuery
} from '../api/apiSlice';
import { selectCurrentUser, updateProfile } from '../redux/slices/authSlice';
import { selectCartItems, selectCartTotals, clearCart } from '../redux/slices/cartSlice';
import axiosClient from '../utils/axios';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const cartItems = useSelector(selectCartItems);
  const { subtotal, shippingFee, tax, grandTotal } = useSelector(selectCartTotals);

  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [verifyPayment, { isLoading: isVerifyingPayment }] = useVerifyPaymentMutation();
  const [validateCoupon, { isLoading: isValidatingCoupon }] = useValidateCouponMutation();

  // Active coupons query
  const { data: activeCouponsResponse, isLoading: couponsLoading } = useGetActiveCouponsQuery();
  const activeCoupons = activeCouponsResponse?.data || [];

  // Coupon states
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Selection states
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' or 'cod'

  // Inline address creation form states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [label, setLabel] = useState('Home');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState('');

  // Simulated Payment Modal states
  const [showSimulatedGateway, setShowSimulatedGateway] = useState(false);
  const [simulatedOrderInfo, setSimulatedOrderInfo] = useState(null);
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('123');
  const [upiId, setUpiId] = useState('user@okaxis');
  const [bnplOtp, setBnplOtp] = useState('4567');
  const [simulatedPaying, setSimulatedPaying] = useState(false);
  const [simulatedError, setSimulatedError] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [scanningStep, setScanningStep] = useState(0);

  // Advanced Indian Payment Methods States
  const [upiMethod, setUpiMethod] = useState('QR'); // 'QR', 'GPAY', 'PHONEPE', 'PAYTM'
  const [netbankingBank, setNetbankingBank] = useState('HDFC'); // 'HDFC', 'SBI', 'ICICI', 'AXIS', 'KOTAK'
  const [netbankingStep, setNetbankingStep] = useState('login'); // 'login', 'otp'
  const [netbankingUser, setNetbankingUser] = useState('sandbox_user');
  const [netbankingPass, setNetbankingPass] = useState('password123');
  const [netbankingOtp, setNetbankingOtp] = useState('123456');
  const [walletProvider, setWalletProvider] = useState('PAYTM'); // 'PAYTM', 'AMAZON', 'PHONEPE'
  const [walletStep, setWalletStep] = useState('link'); // 'link', 'otp', 'balance'
  const [walletPhone, setWalletPhone] = useState('');
  const [walletOtp, setWalletOtp] = useState('8888');

  // Script loading state for real Razorpay
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    // Load Razorpay checkout script dynamically
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => console.error('Failed to load Razorpay SDK');
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (currentUser?.addresses?.[0]?.phone) {
      setWalletPhone(currentUser.addresses[0].phone);
    } else {
      setWalletPhone('9876543210');
    }
  }, [currentUser]);

  // Recalculate billing values locally if a coupon is applied
  const couponDiscountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const discountedSubtotal = Math.max(0, subtotal - couponDiscountAmount);
  const calculatedTax = Math.round(discountedSubtotal * 0.18);
  const calculatedShippingFee = (discountedSubtotal > 1500 || discountedSubtotal === 0) ? 0 : 99;
  const calculatedGrandTotal = discountedSubtotal + calculatedTax + calculatedShippingFee;

  // Safeguard: If cart is empty, send back to cart page
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      const response = await validateCoupon({ code: couponInput.trim(), cartAmount: subtotal }).unwrap();
      setAppliedCoupon(response);
      alert(`Coupon "${response.code}" applied successfully! Discount of ₹${response.discountAmount} saved.`);
    } catch (err) {
      console.error('Coupon Apply Failed:', err);
      alert(err.data?.message || err.message || 'Failed to apply coupon');
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
  };

  const handleAddAddressSubmit = async (e) => {
    e.preventDefault();
    setAddressError('');

    if (!line1 || !city || !state || !pincode || !phone) {
      setAddressError('Please fill out all address fields');
      return;
    }

    try {
      setAddressLoading(true);
      const response = await axiosClient.post('/auth/address', {
        label,
        line1,
        city,
        state,
        pincode,
        phone
      });

      // Update Redux state
      const updatedUser = { ...currentUser, addresses: response.data };
      dispatch(updateProfile({ data: updatedUser }));
      
      // Auto select the newly added address (which is appended to the end)
      setSelectedAddressIndex(response.data.length - 1);
      
      // Close form and reset fields
      setShowAddressForm(false);
      setLabel('Home');
      setLine1('');
      setCity('');
      setState('');
      setPincode('');
      setPhone('');
    } catch (err) {
      setAddressError(err.message || 'Failed to register shipping address');
    } finally {
      setAddressLoading(false);
    }
  };

  const handleCheckoutSubmit = async () => {
    const addresses = currentUser?.addresses || [];
    if (addresses.length === 0) {
      alert('Please add a shipping address first');
      return;
    }

    const shippingAddress = addresses[selectedAddressIndex];
    if (!shippingAddress) {
      alert('Selected address is invalid');
      return;
    }

    // Map checkout shipping address format to backend schema
    const formattedAddress = {
      line1: shippingAddress.line1,
      city: shippingAddress.city,
      state: shippingAddress.state,
      pincode: shippingAddress.pincode,
      phone: shippingAddress.phone
    };

    const orderItems = cartItems.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      qty: item.qty,
      price: (item.product.isOnSale && item.product.salePrice > 0) ? item.product.salePrice : item.product.price
    }));

    try {
      const response = await createOrder({
        items: orderItems,
        shippingAddress: formattedAddress,
        paymentMethod: paymentMethod === 'cod' ? 'cod' : 'razorpay',
        couponCode: appliedCoupon ? appliedCoupon.code : undefined
      }).unwrap();

      const orderData = response.data;

      if (paymentMethod === 'cod') {
        // Cash on delivery completes immediately!
        dispatch(clearCart());
        navigate('/order-success', { state: { orderId: orderData.orderId } });
      } else {
        // Online Payment logic
        if (orderData.isMock) {
          // Open customized portfolio mock gateway simulation!
          setSimulatedOrderInfo(orderData);
          setShowSimulatedGateway(true);
        } else {
          // Trigger real Razorpay payments
          if (!razorpayLoaded || !window.Razorpay) {
            alert('Razorpay SDK is currently loading. Please wait a second and try again.');
            return;
          }

          const options = {
            key: orderData.key,
            amount: orderData.amount,
            currency: orderData.currency,
            name: 'ShopNow Premium Store',
            description: `Payment for Order #${orderData.orderId.substring(18)}`,
            order_id: orderData.razorpayOrderId,
            handler: async (rzpResponse) => {
              try {
                await verifyPayment({
                  orderId: orderData.orderId,
                  razorpay_payment_id: rzpResponse.razorpay_payment_id,
                  razorpay_order_id: rzpResponse.razorpay_order_id,
                  razorpay_signature: rzpResponse.razorpay_signature,
                  isMock: false
                }).unwrap();
                
                dispatch(clearCart());
                navigate('/order-success', { state: { orderId: orderData.orderId } });
              } catch (err) {
                console.error('Payment verification failed:', err);
                alert('Payment verification failed. Please check with your bank.');
              }
            },
            prefill: {
              name: currentUser.name,
              email: currentUser.email,
              contact: formattedAddress.phone
            },
            notes: {
              address: `${formattedAddress.line1}, ${formattedAddress.city}`
            },
            theme: {
              color: '#6366f1' // indigo
            }
          };

          const rzpInstance = new window.Razorpay(options);
          rzpInstance.on('payment.failed', function (resp) {
            alert(`Payment transaction failed: ${resp.error.description}`);
          });
          rzpInstance.open();
        }
      }
    } catch (err) {
      console.error('Checkout failed:', err);
      alert(err.data?.message || err.message || 'An error occurred during checkout processing');
    }
  };

  const handleSimulatedPayment = async () => {
    setSimulatedError('');

    if (paymentMethod === 'razorpay') {
      if (!cardNumber || !cardExpiry || !cardCvv) {
        setSimulatedError('Please enter all card details.');
        return;
      }
    } else if (paymentMethod === 'upi') {
      if (upiMethod === 'QR') {
        if (!upiId || !upiId.trim() || !upiId.includes('@')) {
          setSimulatedError('Please enter a valid UPI Virtual Payment Address (e.g., user@okaxis).');
          return;
        }
      }
    } else if (paymentMethod === 'bnpl') {
      if (!bnplOtp || bnplOtp.trim() !== '4567') {
        setSimulatedError('Invalid OTP code. Please use the pre-approved sandboxed code: 4567');
        return;
      }
    } else if (paymentMethod === 'netbanking') {
      if (netbankingStep === 'login') {
        if (!netbankingUser.trim() || !netbankingPass.trim()) {
          setSimulatedError('Please enter bank account Customer ID and secure password.');
          return;
        }
        setNetbankingStep('otp');
        return;
      } else if (netbankingStep === 'otp') {
        if (!netbankingOtp || netbankingOtp.trim() !== '123456') {
          setSimulatedError('Invalid bank security OTP. Please enter the sandboxed challenge OTP code: 123456');
          return;
        }
      }
    } else if (paymentMethod === 'wallet') {
      if (walletStep === 'link') {
        if (!walletPhone || walletPhone.trim().length < 10) {
          setSimulatedError('Please enter a valid 10-digit mobile number.');
          return;
        }
        setWalletStep('otp');
        return;
      } else if (walletStep === 'otp') {
        if (!walletOtp || walletOtp.trim() !== '8888') {
          setSimulatedError('Invalid verification OTP. Please enter the sandboxed code: 8888');
          return;
        }
        setWalletStep('balance');
        return;
      } else if (walletStep === 'balance') {
        // Confirmed balance deduction!
      }
    }

    try {
      setSimulatedPaying(true);
      setSimulatedError('');
      setScanningStep(0);
      
      // Cycle through scanning states every 500ms
      const stepInterval = setInterval(() => {
        setScanningStep((prev) => Math.min(prev + 1, 3));
      }, 500);
      
      // Simulate network request processing
      await new Promise((resolve) => setTimeout(resolve, 2500));
      clearInterval(stepInterval);

      let payMethodPrefix = 'card';
      if (paymentMethod === 'upi') {
        payMethodPrefix = upiMethod === 'QR' ? 'upi_qr' : `upi_${upiMethod.toLowerCase()}`;
      } else if (paymentMethod === 'bnpl') {
        payMethodPrefix = 'bnpl';
      } else if (paymentMethod === 'netbanking') {
        payMethodPrefix = `netbanking_${netbankingBank.toLowerCase()}`;
      } else if (paymentMethod === 'wallet') {
        payMethodPrefix = `wallet_${walletProvider.toLowerCase()}`;
      }

      // Trigger server-side mock validation
      await verifyPayment({
        orderId: simulatedOrderInfo.orderId,
        razorpay_payment_id: `pay_mock_${payMethodPrefix}_${Math.random().toString(36).substring(2, 11)}`,
        razorpay_order_id: simulatedOrderInfo.razorpayOrderId,
        razorpay_signature: `sig_mock_${Math.random().toString(36).substring(2, 14)}`,
        isMock: true
      }).unwrap();

      dispatch(clearCart());
      setShowSimulatedGateway(false);
      
      // Reset steps for next usage
      setNetbankingStep('login');
      setWalletStep('link');
      
      navigate('/order-success', { state: { orderId: simulatedOrderInfo.orderId } });
    } catch (err) {
      setSimulatedError(err.message || 'Verification of simulated transaction failed');
    } finally {
      setSimulatedPaying(false);
    }
  };

  const savedAddresses = currentUser?.addresses || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Link to="/cart" className="p-2 text-dark-500 hover:text-primary-500 rounded-xl hover:bg-dark-50 transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Checkout</h1>
          <p className="text-xs text-dark-500 mt-1">Review orders and configure delivery location details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Address and Payment */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Address selector section */}
          <div className="glass-card bg-white border border-dark-100 p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-dark-100">
              <h2 className="text-lg font-extrabold text-dark-900 flex items-center gap-2">
                <MapPin className="text-primary-500" size={20} /> Shipping Address
              </h2>
              {!showAddressForm && (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary-500 uppercase tracking-widest hover:text-primary-600"
                >
                  <Plus size={14} /> Add New
                </button>
              )}
            </div>

            {/* Address Form inline */}
            {showAddressForm && (
              <form onSubmit={handleAddAddressSubmit} className="bg-dark-50 p-5 rounded-2xl border border-dark-150 space-y-4">
                <h3 className="text-sm font-bold text-dark-900">Add New Shipping Address</h3>
                {addressError && (
                  <div className="flex gap-2 items-center bg-red-50 text-red-600 text-xs p-3 rounded-xl">
                    <AlertTriangle size={15} />
                    <span>{addressError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-dark-500 uppercase">Label (e.g. Home, Office)</label>
                    <input
                      type="text"
                      className="form-input py-2 px-3 text-sm"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Home"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-dark-500 uppercase">Phone Number</label>
                    <input
                      type="text"
                      className="form-input py-2 px-3 text-sm"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-dark-500 uppercase">Street Address / Line 1</label>
                  <input
                    type="text"
                    className="form-input py-2 px-3 text-sm"
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House No, Apartment, Street Name"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-dark-500 uppercase">City</label>
                    <input
                      type="text"
                      className="form-input py-2 px-3 text-sm"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-dark-500 uppercase">State</label>
                    <input
                      type="text"
                      className="form-input py-2 px-3 text-sm"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="State"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-dark-500 uppercase">Pincode</label>
                    <input
                      type="text"
                      className="form-input py-2 px-3 text-sm"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="6-digit ZIP"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="px-4 py-2 text-xs font-bold text-dark-500 hover:text-dark-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addressLoading}
                    className="btn-primary py-2 px-4 text-xs font-bold"
                  >
                    {addressLoading ? 'Saving...' : 'Save & Select'}
                  </button>
                </div>
              </form>
            )}

            {/* List of saved addresses */}
            {savedAddresses.length === 0 ? (
              <div className="text-center py-6 bg-dark-50 rounded-2xl border border-dashed border-dark-200">
                <MapPin className="mx-auto text-dark-400 mb-2" size={24} />
                <p className="text-sm text-dark-600 font-semibold">No saved addresses found</p>
                <p className="text-xs text-dark-400 mt-1 mb-4">Please add a shipping address to fulfill your delivery.</p>
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="btn-primary py-2 px-5 text-xs font-semibold"
                >
                  Create Shipping Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {savedAddresses.map((addr, idx) => (
                  <div
                    key={addr._id || idx}
                    onClick={() => setSelectedAddressIndex(idx)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 relative ${
                      selectedAddressIndex === idx
                        ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                        : 'border-dark-150 hover:border-dark-300 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-extrabold text-dark-900 bg-dark-100 px-2 py-0.5 rounded uppercase tracking-wider">
                          {addr.label || 'Home'}
                        </span>
                        {selectedAddressIndex === idx && (
                          <span className="text-[10px] font-extrabold text-primary-500 uppercase tracking-widest flex items-center gap-1">
                            <CheckCircle2 size={12} /> Ship Here
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-dark-700 leading-relaxed font-medium pt-1">
                        {addr.line1}
                      </p>
                      <p className="text-xs text-dark-500 font-medium">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                    <div className="text-[10px] text-dark-400 font-semibold border-t border-dark-100/50 pt-2">
                      📞 {addr.phone}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="glass-card bg-white border border-dark-100 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-dark-900 pb-2 border-b border-dark-100 flex items-center gap-2">
              <CreditCard className="text-primary-500" size={20} /> Payment Option
            </h2>

            <div className="space-y-3">
              {/* Online Payment Card option */}
              <div
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'razorpay'
                    ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                    : 'border-dark-150 hover:border-dark-300 bg-white'
                }`}
              >
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-primary-500">
                    <Lock size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-dark-900 flex items-center gap-1.5">
                      Online Payment (Card)
                      <span className="text-[9px] bg-primary-500 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                        SECURE
                      </span>
                    </h4>
                    <p className="text-xs text-dark-500 font-medium">
                      Pay using Credit/Debit Cards via Razorpay secure sandbox environment.
                    </p>
                  </div>
                </div>
                <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-primary-500">
                  {paymentMethod === 'razorpay' && (
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                  )}
                </div>
              </div>

              {/* UPI Instant Transfer Option */}
              <div
                onClick={() => setPaymentMethod('upi')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col gap-3 ${
                  paymentMethod === 'upi'
                    ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                    : 'border-dark-150 hover:border-dark-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                      <QrCode size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-dark-900 flex items-center gap-1.5">
                        UPI Instant Transfer
                        <span className="text-[9px] bg-amber-500 text-dark-950 font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                          NEW
                        </span>
                      </h4>
                      <p className="text-xs text-dark-500 font-medium">
                        Pay instantly using GPay, PhonePe, Paytm, or BHIM scan code.
                      </p>
                    </div>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-primary-500">
                    {paymentMethod === 'upi' && (
                      <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                    )}
                  </div>
                </div>

                {paymentMethod === 'upi' && (
                  <div className="mt-1 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-fade-in w-full border-t border-dark-100/50 pt-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('QR')}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        upiMethod === 'QR'
                          ? 'border-amber-500 bg-amber-500/10 text-amber-600 font-extrabold shadow-inner ring-1 ring-amber-500/20'
                          : 'border-dark-150 bg-dark-50/50 hover:bg-dark-100/50 text-dark-700 font-bold text-xs'
                      }`}
                    >
                      <QrCode size={14} className={upiMethod === 'QR' ? 'animate-pulse' : ''} />
                      <span className="text-[10px]">BHIM QR Code</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('GPAY')}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        upiMethod === 'GPAY'
                          ? 'border-amber-500 bg-amber-500/10 text-amber-600 font-extrabold shadow-inner ring-1 ring-amber-500/20'
                          : 'border-dark-150 bg-dark-50/50 hover:bg-dark-100/50 text-dark-700 font-bold text-xs'
                      }`}
                    >
                      <span className="text-xs font-black tracking-tight text-blue-650 bg-blue-100/50 px-1.5 py-0.5 rounded leading-none">GPay</span>
                      <span className="text-[10px]">Google Pay</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('PHONEPE')}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        upiMethod === 'PHONEPE'
                          ? 'border-amber-500 bg-amber-500/10 text-amber-600 font-extrabold shadow-inner ring-1 ring-amber-500/20'
                          : 'border-dark-150 bg-dark-50/50 hover:bg-dark-100/50 text-dark-700 font-bold text-xs'
                      }`}
                    >
                      <span className="text-xs font-black tracking-tight text-violet-650 bg-violet-100/50 px-1.5 py-0.5 rounded leading-none">PhonePe</span>
                      <span className="text-[10px]">PhonePe</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('PAYTM')}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        upiMethod === 'PAYTM'
                          ? 'border-amber-500 bg-amber-500/10 text-amber-600 font-extrabold shadow-inner ring-1 ring-amber-500/20'
                          : 'border-dark-150 bg-dark-50/50 hover:bg-dark-100/50 text-dark-700 font-bold text-xs'
                      }`}
                    >
                      <span className="text-xs font-black tracking-tight text-sky-650 bg-sky-100/50 px-1.5 py-0.5 rounded leading-none">Paytm</span>
                      <span className="text-[10px]">Paytm UPI</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Buy Now Pay Later Option */}
              <div
                onClick={() => setPaymentMethod('bnpl')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'bnpl'
                    ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                    : 'border-dark-150 hover:border-dark-300 bg-white'
                }`}
              >
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600">
                    <Zap size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-dark-900 flex items-center gap-1.5">
                      Buy Now Pay Later (BNPL)
                      <span className="text-[9px] bg-violet-600 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                        15 DAYS CREDIT
                      </span>
                    </h4>
                    <p className="text-xs text-dark-500 font-medium">
                      Order with single-click approval using LazyPay, Simpl, or Walnut.
                    </p>
                  </div>
                </div>
                <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-primary-500">
                  {paymentMethod === 'bnpl' && (
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                  )}
                </div>
              </div>

              {/* Net Banking Option */}
              <div
                onClick={() => setPaymentMethod('netbanking')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col gap-3 ${
                  paymentMethod === 'netbanking'
                    ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                    : 'border-dark-150 hover:border-dark-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-dark-900 flex items-center gap-1.5">
                        Net Banking
                        <span className="text-[9px] bg-blue-600 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                          POPULAR
                        </span>
                      </h4>
                      <p className="text-xs text-dark-500 font-medium">
                        Pay directly from SBI, HDFC, ICICI, Axis, or Kotak bank accounts.
                      </p>
                    </div>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-primary-500">
                    {paymentMethod === 'netbanking' && (
                      <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                    )}
                  </div>
                </div>

                {paymentMethod === 'netbanking' && (
                  <div className="mt-1 grid grid-cols-2 sm:grid-cols-5 gap-2 animate-fade-in w-full border-t border-dark-100/50 pt-3" onClick={(e) => e.stopPropagation()}>
                    {[
                      { key: 'HDFC', label: 'HDFC Bank' },
                      { key: 'SBI', label: 'SBI Retail' },
                      { key: 'ICICI', label: 'ICICI Bank' },
                      { key: 'AXIS', label: 'Axis Bank' },
                      { key: 'KOTAK', label: 'Kotak Bank' }
                    ].map((bank) => (
                      <button
                        key={bank.key}
                        type="button"
                        onClick={() => {
                          setNetbankingBank(bank.key);
                          setNetbankingStep('login');
                        }}
                        className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          netbankingBank === bank.key
                            ? 'border-primary-550 bg-primary-500/10 font-extrabold shadow-inner ring-1 ring-primary-500/20 text-primary-700'
                            : 'border-dark-150 bg-dark-50/50 hover:bg-dark-100/50 text-dark-700 font-bold text-xs'
                        }`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-wider">{bank.key}</span>
                        <span className="text-[9px] text-dark-400 font-semibold truncate max-w-full leading-tight">{bank.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Wallets Option */}
              <div
                onClick={() => setPaymentMethod('wallet')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col gap-3 ${
                  paymentMethod === 'wallet'
                    ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                    : 'border-dark-150 hover:border-dark-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-dark-900 flex items-center gap-1.5">
                        Mobile Wallets (Paytm / PhonePe)
                        <span className="text-[9px] bg-rose-600 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                          INSTANT LINK
                        </span>
                      </h4>
                      <p className="text-xs text-dark-500 font-medium">
                        Pay instantly using linked Paytm Wallet, PhonePe, or Amazon Pay balance.
                      </p>
                    </div>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-primary-500">
                    {paymentMethod === 'wallet' && (
                      <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                    )}
                  </div>
                </div>

                {paymentMethod === 'wallet' && (
                  <div className="mt-1 grid grid-cols-3 gap-2 animate-fade-in w-full border-t border-dark-100/50 pt-3" onClick={(e) => e.stopPropagation()}>
                    {[
                      { key: 'PAYTM', label: 'Paytm Wallet', provider: 'Paytm' },
                      { key: 'PHONEPE', label: 'PhonePe Wallet', provider: 'PhonePe' },
                      { key: 'AMAZON', label: 'Amazon Pay', provider: 'Amazon' }
                    ].map((wallet) => (
                      <button
                        key={wallet.key}
                        type="button"
                        onClick={() => {
                          setWalletProvider(wallet.key);
                          setWalletStep('link');
                        }}
                        className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          walletProvider === wallet.key
                            ? 'border-primary-550 bg-primary-500/10 font-extrabold shadow-inner ring-1 ring-primary-500/20 text-primary-700'
                            : 'border-dark-150 bg-dark-50/50 hover:bg-dark-100/50 text-dark-700 font-bold text-xs'
                        }`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-wider">{wallet.provider}</span>
                        <span className="text-[9px] text-dark-400 font-semibold truncate max-w-full leading-tight">{wallet.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Cash On Delivery Option */}
              <div
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'cod'
                    ? 'border-primary-500 bg-primary-50/20 ring-2 ring-primary-500/10'
                    : 'border-dark-150 hover:border-dark-300 bg-white'
                }`}
              >
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                    <DollarSign size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-dark-900">Cash on Delivery (COD)</h4>
                    <p className="text-xs text-dark-500 font-medium">
                      Pay cash when products are delivered directly to your doorstep.
                    </p>
                  </div>
                </div>
                <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 border-primary-500">
                  {paymentMethod === 'cod' && (
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full"></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Cart Summary and Submit button */}
        <div className="lg:col-span-4 glass-card bg-white border border-dark-100 p-6 space-y-6 lg:sticky lg:top-24 h-fit">
          <h3 className="text-lg font-extrabold text-dark-900 tracking-tight">Order Items</h3>

          {/* Mini list of items */}
          <div className="divide-y divide-dark-100 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
            {cartItems.map((item) => {
              const itemPrice = (item.product.isOnSale && item.product.salePrice > 0) ? item.product.salePrice : item.product.price;
              return (
                <div key={item.product._id} className="flex gap-3 py-3 items-center justify-between text-xs">
                  <div className="flex gap-2.5 items-center max-w-[70%]">
                    <img
                      src={item.product.images?.[0] || 'https://via.placeholder.com/50'}
                      alt={item.product.name}
                      className="w-10 h-10 rounded-lg object-contain bg-dark-50 p-0.5 border"
                    />
                    <div className="truncate">
                      <span className="font-bold text-dark-900 block truncate">{item.product.name}</span>
                      <span className="text-dark-500 flex items-center gap-1">
                        Qty: {item.qty} × ₹{itemPrice.toLocaleString('en-IN')}
                        {item.product.isOnSale && item.product.salePrice > 0 && (
                          <span className="text-[8px] bg-rose-500 text-white font-extrabold px-1 rounded uppercase tracking-wider shrink-0 animate-pulse">
                            Sale
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <span className="font-extrabold text-dark-900">
                    ₹{(itemPrice * item.qty).toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
          </div>

          <hr className="border-dark-100" />

          {/* Promo Coupon Box */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-dark-500 uppercase tracking-wider block">Have a promo coupon?</label>
            {!appliedCoupon ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Nepal50"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="form-input text-xs py-2 px-3 flex-grow uppercase font-mono font-bold"
                  disabled={isValidatingCoupon}
                />
                <button
                  type="submit"
                  disabled={isValidatingCoupon || !couponInput.trim()}
                  className="bg-dark-900 text-white hover:bg-dark-800 px-4 py-2 text-xs font-bold rounded-xl transition-all disabled:bg-dark-200"
                >
                  {isValidatingCoupon ? '...' : 'Apply'}
                </button>
              </form>
            ) : (
              <div className="flex justify-between items-center bg-green-50 border border-green-150 p-2.5 rounded-xl text-green-700 text-xs">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 size={14} className="shrink-0" />
                  <span>Code applied: <strong className="font-mono uppercase">{appliedCoupon.code}</strong></span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="text-[10px] uppercase tracking-wider font-extrabold text-red-650 hover:text-red-750 shrink-0 ml-2"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Premium Available Coupons List */}
            {!couponsLoading && activeCoupons.length > 0 && (
              <div className="mt-4 pt-3 border-t border-dashed border-dark-200 space-y-2">
                <span className="text-[10px] font-extrabold text-dark-500 uppercase tracking-wider block flex items-center gap-1">
                  <Gift size={12} className="text-primary-500 animate-pulse" /> Available Offers
                </span>
                
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                  {activeCoupons.map((coupon) => {
                    const isEligible = subtotal >= coupon.minCartAmount;
                    const isCurrent = appliedCoupon?.code === coupon.code;
                    
                    return (
                      <div 
                        key={coupon._id} 
                        className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 relative overflow-hidden ${
                          isCurrent 
                            ? 'border-green-300 bg-green-50/30' 
                            : isEligible 
                              ? 'border-dashed border-primary-200 bg-primary-50/5 hover:bg-primary-50/10' 
                              : 'border-dark-150 bg-dark-50/50 opacity-70'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-grow pr-2">
                            <div className="flex items-center gap-2">
                              <span className={`font-mono text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded border ${
                                isCurrent 
                                  ? 'bg-green-100 text-green-800 border-green-200' 
                                  : isEligible 
                                    ? 'bg-primary-100 text-primary-850 border-primary-200' 
                                    : 'bg-dark-100 text-dark-500 border-dark-200'
                              }`}>
                                {coupon.code}
                              </span>
                              {isCurrent && (
                                <span className="text-[8px] bg-green-500 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                  APPLIED
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-bold text-dark-800 mt-1.5 leading-tight">
                              {coupon.discountType === 'percentage' 
                                ? `Get ${coupon.discountValue}% OFF on your subtotal` 
                                : `Get Flat ₹${coupon.discountValue} OFF on your order`
                              }
                            </p>
                            <p className="text-[9px] text-dark-400 mt-0.5 font-medium">
                              {coupon.minCartAmount > 0 
                                ? `Valid on orders above ₹${coupon.minCartAmount}` 
                                : 'No minimum purchase required'
                              }
                            </p>
                          </div>
                          
                          {/* Action Button */}
                          <div className="shrink-0">
                            {isCurrent ? (
                              <button
                                type="button"
                                onClick={handleRemoveCoupon}
                                className="text-[9px] font-black text-red-650 hover:text-red-750 uppercase tracking-widest px-2.5 py-1 rounded bg-red-50 hover:bg-red-100/50 transition-colors"
                              >
                                Remove
                              </button>
                            ) : isEligible ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    setCouponInput(coupon.code);
                                    const response = await validateCoupon({ code: coupon.code, cartAmount: subtotal }).unwrap();
                                    setAppliedCoupon(response);
                                    alert(`Coupon "${response.code}" applied successfully! Discount of ₹${response.discountAmount} saved.`);
                                  } catch (err) {
                                    alert(err.data?.message || err.message || 'Failed to apply coupon');
                                  }
                                }}
                                className="text-[9px] font-black text-primary-600 hover:text-primary-800 uppercase tracking-widest px-2.5 py-1 rounded bg-primary-100/50 hover:bg-primary-100 transition-colors"
                              >
                                Apply
                              </button>
                            ) : (
                              <span className="text-[8px] font-bold text-dark-400 uppercase tracking-wider block bg-dark-100 px-2 py-1 rounded text-center">
                                Locked
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Ineligible warning / unlock prompt */}
                        {!isEligible && (
                          <div className="text-[9px] text-amber-600 font-bold border-t border-dark-100/50 pt-1.5 mt-0.5 flex items-center gap-1">
                            <AlertTriangle size={10} className="shrink-0" />
                            <span>Add items worth ₹{(coupon.minCartAmount - subtotal).toLocaleString('en-IN')} more to unlock this offer!</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <hr className="border-dark-100" />

          {/* Pricing breakdowns */}
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-dark-600">
              <span>Items Subtotal</span>
              <span className="font-bold text-dark-900">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            {couponDiscountAmount > 0 && (
              <div className="flex justify-between text-green-700 bg-green-50/50 p-2 rounded-lg border border-green-100/50">
                <span className="font-bold flex items-center gap-1">🎟️ Coupon ({appliedCoupon.code})</span>
                <span className="font-extrabold">-₹{couponDiscountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-dark-600">
              <span>Shipping Charge</span>
              {calculatedShippingFee === 0 ? (
                <span className="text-green-650 font-extrabold uppercase bg-green-50 px-2 py-0.5 rounded">FREE</span>
              ) : (
                <span className="font-bold text-dark-900">₹{calculatedShippingFee.toLocaleString('en-IN')}</span>
              )}
            </div>
            <div className="flex justify-between text-dark-600">
              <span>GST (18% standard)</span>
              <span className="font-bold text-dark-900">₹{calculatedTax.toLocaleString('en-IN')}</span>
            </div>
            <hr className="border-dark-100 my-1" />
            <div className="flex justify-between items-baseline pt-1">
              <span className="text-sm font-extrabold text-dark-900">Grand Total</span>
              <span className="text-xl font-black text-primary-500">₹{calculatedGrandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            onClick={handleCheckoutSubmit}
            disabled={isCreatingOrder || savedAddresses.length === 0}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 font-bold text-sm tracking-wide shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isCreatingOrder ? (
              <>
                <Loader2 className="animate-spin" size={16} /> Creating secure order...
              </>
            ) : (
              <>
                Confirm & Place Order <ArrowRight size={16} />
              </>
            )}
          </button>

          <div className="flex gap-2 justify-center items-center text-[10px] text-dark-400 font-bold tracking-wide uppercase">
            <ShieldCheck size={14} className="text-primary-500" /> Secure Payment SSL Encrypted
          </div>
        </div>
      </div>

      {/* portfolio simulated checkout gateway modal */}
      {showSimulatedGateway && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-card bg-white border border-dark-150 max-w-md w-full p-6 space-y-6 shadow-premium relative animate-scale-up">
            {/* Header info */}
            <div className="text-center space-y-1">
              <div className="w-12 h-12 bg-primary-100 text-primary-500 rounded-full flex items-center justify-center mx-auto mb-2 animate-pulse-ring">
                <Lock size={22} />
              </div>
              <h3 className="text-lg font-black text-dark-900 tracking-tight">ShopNow Sandbox Gateway</h3>
              <p className="text-xs text-dark-500">
                You are in **Simulation Mode** (Razorpay credentials not fully populated). Feel free to verify.
              </p>
            </div>

            {/* Error alerts */}
            {simulatedError && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl flex gap-2 items-center font-medium animate-fade-in">
                <AlertTriangle size={16} />
                <span>{simulatedError}</span>
              </div>
            )}

            {/* Dynamic Sandbox Display Panel based on Payment Method */}
            {paymentMethod === 'razorpay' && (
              <div className="bg-gradient-to-br from-primary-900 to-indigo-950 p-6 rounded-2xl text-white space-y-6 relative overflow-hidden shadow-lg border border-primary-800 animate-fade-in">
                {/* Glossy card shimmer overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full skew-x-[-25deg] animate-card-shimmer pointer-events-none"></div>
                
                <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full blur-xl"></div>
                
                {/* Vertical Laser Scanner Beam overlay during processing */}
                {simulatedPaying && (
                  <div className="absolute left-0 w-full h-0.5 bg-amber-500/80 shadow-[0_0_10px_#f59e0b] animate-scanner-line z-30"></div>
                )}
                
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="block text-[8px] uppercase tracking-widest text-primary-200 font-extrabold">ShopNow E-Commerce</span>
                    <span className="block text-sm font-black italic">Verified Sandbox</span>
                  </div>
                  {/* Mastercard brand bubble logo */}
                  <div className="flex -space-x-2 shrink-0">
                    <div className="w-6 h-6 rounded-full bg-red-500/80"></div>
                    <div className="w-6 h-6 rounded-full bg-yellow-500/80 backdrop-blur-xs"></div>
                  </div>
                </div>

                {/* Gold Chip */}
                <div className="w-9 h-7 bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-600 rounded-md shadow-inner border border-yellow-200/50 flex flex-col justify-between p-1">
                  <div className="flex justify-between">
                    <div className="w-1.5 h-0.5 bg-yellow-900/30 rounded-sm"></div>
                    <div className="w-1.5 h-0.5 bg-yellow-900/30 rounded-sm"></div>
                  </div>
                  <div className="h-0.5 bg-yellow-900/30 rounded-sm"></div>
                  <div className="flex justify-between">
                    <div className="w-1.5 h-0.5 bg-yellow-900/30 rounded-sm"></div>
                    <div className="w-1.5 h-0.5 bg-yellow-900/30 rounded-sm"></div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <span className="block font-mono tracking-widest text-base font-bold text-center select-all">
                    {cardNumber}
                  </span>
                  <div className="flex justify-between text-xs font-mono">
                    <div>
                      <span className="block text-[7px] uppercase tracking-wider text-primary-300 font-extrabold">Cardholder</span>
                      <span className="block truncate max-w-[120px] font-bold">{currentUser.name}</span>
                    </div>
                    <div className="flex gap-4">
                      <div className={`transition-all duration-300 px-1.5 py-0.5 rounded ${focusedField === 'expiry' ? 'bg-amber-500/25 ring-1 ring-amber-550 scale-105' : ''}`}>
                        <span className="block text-[7px] uppercase tracking-wider text-primary-300 font-extrabold">Expires</span>
                        <span className="block font-bold">{cardExpiry}</span>
                      </div>
                      <div className={`transition-all duration-300 px-1.5 py-0.5 rounded ${focusedField === 'cvv' ? 'bg-amber-500/25 ring-1 ring-amber-550 scale-105' : ''}`}>
                        <span className="block text-[7px] uppercase tracking-wider text-primary-300 font-extrabold">CVV</span>
                        <span className="block font-bold">{cardCvv}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && upiMethod === 'QR' && (
              <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-500/10 p-6 rounded-2xl text-dark-900 border border-amber-500/20 shadow-lg relative overflow-hidden flex flex-col items-center justify-center space-y-4 animate-fade-in">
                {/* Vertical Laser Scanner Beam overlay during processing */}
                {simulatedPaying && (
                  <div className="absolute left-0 w-full h-0.5 bg-amber-500/85 shadow-[0_0_10px_#f59e0b] animate-scanner-line z-30"></div>
                )}
                
                <div className="relative p-4 bg-white rounded-xl border border-dark-150 shadow-md">
                  {/* Dynamic pulse overlay */}
                  <div className="absolute inset-0 bg-transparent pointer-events-none border border-amber-500/40 m-2 rounded-lg animate-pulse-ring"></div>
                  {/* Styled Dynamic QR block */}
                  <div className="w-32 h-32 flex flex-col justify-between items-center relative opacity-90">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-amber-550"></div>
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-amber-550"></div>
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-amber-550"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-amber-550"></div>
                    
                    {/* Simulated pixel dots for QR look */}
                    <div className="grid grid-cols-5 gap-1.5 p-3 w-full h-full">
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-transparent w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                      <div className="bg-dark-900 rounded-xs w-full h-full"></div>
                    </div>
                  </div>
                </div>
                
                <div className="text-center space-y-1">
                  <span className="text-[10px] text-amber-600 font-extrabold uppercase tracking-widest block animate-pulse">
                    Dynamic Merchant Scan-Code
                  </span>
                  <span className="text-[11px] text-dark-500 font-bold">
                    Scan with any BHIM Sandbox App to authorize ₹{calculatedGrandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && upiMethod !== 'QR' && (
              <div className="bg-gradient-to-br from-dark-900 via-dark-850 to-primary-950 p-6 rounded-2xl text-white space-y-6 relative overflow-hidden shadow-lg border border-dark-800 animate-scale-up">
                <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full blur-xl"></div>
                
                {/* Vertical Laser Scanner Beam overlay during processing */}
                {simulatedPaying && (
                  <div className="absolute left-0 w-full h-0.5 bg-amber-500/85 shadow-[0_0_10px_#f59e0b] animate-scanner-line z-30"></div>
                )}

                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                      <QrCode size={16} className="text-amber-500 animate-pulse" />
                    </div>
                    <div>
                      <span className="block text-[8px] uppercase tracking-widest text-white/50 font-bold">UPI Mobile App Intent</span>
                      <span className="text-xs font-black italic">
                        {upiMethod === 'GPAY' ? 'Google Pay' : upiMethod === 'PHONEPE' ? 'PhonePe' : 'Paytm UPI'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[8px] bg-amber-550/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded font-black tracking-widest uppercase animate-pulse">
                    WAITING PIN
                  </span>
                </div>

                <div className="text-center py-4 space-y-3">
                  <div className="w-14 h-14 bg-white/5 rounded-full border border-white/10 flex items-center justify-center mx-auto relative animate-pulse-ring">
                    <Loader2 className="animate-spin text-amber-500" size={24} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white leading-normal">
                      Push request sent to your linked UPI number:
                    </p>
                    <p className="text-sm font-black text-amber-400 tracking-wider">
                      +91 ******{currentUser?.addresses?.[selectedAddressIndex]?.phone ? currentUser.addresses[selectedAddressIndex].phone.slice(-4) : '3210'}
                    </p>
                    <p className="text-[10px] text-white/40 leading-relaxed font-semibold pt-1">
                      Please open the {upiMethod === 'GPAY' ? 'Google Pay' : upiMethod === 'PHONEPE' ? 'PhonePe' : 'Paytm'} app on your phone, click on the checkout notification request for ₹{calculatedGrandTotal.toLocaleString('en-IN')}, and enter your secret UPI PIN to authorize payment.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className={`p-5 rounded-2xl text-dark-900 border space-y-4 relative overflow-hidden shadow-lg animate-scale-up ${
                netbankingBank === 'HDFC' ? 'bg-gradient-to-br from-blue-50/50 via-white to-blue-50/50 border-blue-200' :
                netbankingBank === 'SBI' ? 'bg-gradient-to-br from-sky-50/50 via-white to-sky-50/50 border-sky-200' :
                netbankingBank === 'ICICI' ? 'bg-gradient-to-br from-orange-50/50 via-white to-orange-50/50 border-orange-200' :
                netbankingBank === 'AXIS' ? 'bg-gradient-to-br from-rose-50/50 via-white to-rose-50/50 border-rose-200' :
                'bg-gradient-to-br from-red-50/50 via-white to-red-50/50 border-red-200'
              }`}>
                {/* Bank Header Banner */}
                <div className={`flex justify-between items-center px-4 py-2.5 rounded-xl border ${
                  netbankingBank === 'HDFC' ? 'bg-blue-800 text-white border-blue-900' :
                  netbankingBank === 'SBI' ? 'bg-sky-600 text-white border-sky-700' :
                  netbankingBank === 'ICICI' ? 'bg-orange-600 text-white border-orange-700' :
                  netbankingBank === 'AXIS' ? 'bg-rose-950 text-white border-rose-950' :
                  'bg-red-650 text-white border-red-750'
                }`}>
                  <div className="flex items-center gap-2">
                    <Lock size={14} className="animate-pulse" />
                    <span className="text-xs font-black tracking-wider uppercase">
                      {netbankingBank === 'HDFC' ? 'HDFC Bank SecurePay' :
                       netbankingBank === 'SBI' ? 'SBI Retail Netbanking' :
                       netbankingBank === 'ICICI' ? 'ICICI Bank Secure Login' :
                       netbankingBank === 'AXIS' ? 'Axis Bank NetBanking' :
                       'Kotak NetBanking Secure'}
                    </span>
                  </div>
                  <span className="text-[8px] bg-white/20 border border-white/30 px-1.5 py-0.5 rounded font-black tracking-widest">
                    128-BIT SSL
                  </span>
                </div>

                {netbankingStep === 'login' ? (
                  <div className="space-y-4 animate-fade-in">
                    <div className="text-center space-y-1 py-1">
                      <h4 className="text-xs font-black text-dark-900 uppercase tracking-tight">Enter Online Banking Credentials</h4>
                      <p className="text-[10px] text-dark-500 font-semibold leading-normal">
                        Login using your standard sandboxed sandbox account credentials to authorize.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase block">Customer / User ID</label>
                        <input
                          id="nb-user"
                          type="text"
                          name="userId"
                          className="form-input text-xs py-2 px-3 font-mono font-bold"
                          value={netbankingUser}
                          onChange={(e) => setNetbankingUser(e.target.value)}
                          placeholder="Customer ID"
                          autoComplete="off"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase block">Password / IPIN</label>
                        <input
                          id="nb-pass"
                          type="password"
                          name="password"
                          className="form-input text-xs py-2 px-3 font-mono font-bold"
                          value={netbankingPass}
                          onChange={(e) => setNetbankingPass(e.target.value)}
                          placeholder="••••••••••••"
                          autoComplete="off"
                        />
                      </div>
                    </div>

                    {/* Virtual Keypad */}
                    <div className="bg-dark-50/50 p-2.5 rounded-xl border border-dark-150 space-y-1.5">
                      <div className="text-[9px] text-dark-500 font-extrabold uppercase tracking-widest text-center flex items-center justify-center gap-1">
                        <Lock size={10} /> Bank Secure Virtual Keypad
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              const nbUser = document.getElementById('nb-user');
                              if (document.activeElement === nbUser) {
                                setNetbankingUser((prev) => prev + num);
                              } else {
                                setNetbankingPass((prev) => prev + num);
                              }
                            }}
                            className="py-1 bg-white border border-dark-200 rounded-lg text-xs font-bold text-dark-800 hover:bg-dark-100 active:bg-dark-200 transition-colors cursor-pointer"
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                      <p className="text-[8px] text-dark-400 font-bold text-center leading-tight">
                        Anti-keylogger keypad. Click number to insert into active input field.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 animate-fade-in">
                    <div className="text-center space-y-1 py-1">
                      <h4 className="text-xs font-black text-dark-900 uppercase tracking-tight">Bank Two-Factor Challenge</h4>
                      <p className="text-[10px] text-dark-500 font-semibold leading-normal">
                        An SMS authentication challenge token has been dispatched to your bank registered mobile.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase block tracking-wider">SMS OTP Verification Code</label>
                        <input
                          type="text"
                          className="form-input text-xs py-2 px-3 font-mono font-bold text-center tracking-widest"
                          value={netbankingOtp}
                          onChange={(e) => setNetbankingOtp(e.target.value)}
                          maxLength={6}
                          placeholder="XXXXXX"
                        />
                      </div>
                      <div className="p-3 bg-amber-50 border border-amber-150 rounded-xl text-[9.5px] text-amber-700 font-semibold flex gap-2 items-start leading-normal">
                        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                        <span>Input the secure bank 6-digit OTP code <strong>123456</strong> to complete payment verification.</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className={`p-5 rounded-2xl text-dark-900 border space-y-4 relative overflow-hidden shadow-lg animate-scale-up ${
                walletProvider === 'PAYTM' ? 'bg-gradient-to-br from-sky-50/50 via-white to-sky-50/50 border-sky-200' :
                walletProvider === 'PHONEPE' ? 'bg-gradient-to-br from-violet-50/50 via-white to-violet-50/50 border-violet-200' :
                'bg-gradient-to-br from-dark-50/50 via-white to-dark-50/50 border-dark-200'
              }`}>
                {/* Wallet Header Banner */}
                <div className={`flex justify-between items-center px-4 py-2.5 rounded-xl border ${
                  walletProvider === 'PAYTM' ? 'bg-sky-500 text-white border-sky-600' :
                  walletProvider === 'PHONEPE' ? 'bg-violet-750 text-white border-violet-800' :
                  'bg-dark-900 text-amber-500 border-dark-950'
                }`}>
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} />
                    <span className="text-xs font-black tracking-wider uppercase">
                      {walletProvider === 'PAYTM' ? 'Paytm Secure Wallet' :
                       walletProvider === 'PHONEPE' ? 'PhonePe Wallet Portal' :
                       'Amazon Pay Wallet'}
                    </span>
                  </div>
                  <span className="text-[8px] bg-white/20 border border-white/30 px-1.5 py-0.5 rounded font-black tracking-widest">
                    INSTANT LINK
                  </span>
                </div>

                {walletStep === 'link' ? (
                  <div className="space-y-4 animate-fade-in">
                    <div className="text-center space-y-1 py-1">
                      <h4 className="text-xs font-black text-dark-900 uppercase tracking-tight">Link Your Wallet Account</h4>
                      <p className="text-[10px] text-dark-500 font-semibold leading-normal">
                        Enter the mobile number linked with your {walletProvider === 'PAYTM' ? 'Paytm' : walletProvider === 'PHONEPE' ? 'PhonePe' : 'Amazon Pay'} account.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-dark-500 uppercase block">Wallet Mobile Number</label>
                      <input
                        type="text"
                        className="form-input text-xs py-2 px-3 font-mono font-bold"
                        value={walletPhone}
                        onChange={(e) => setWalletPhone(e.target.value)}
                        placeholder="10-digit phone number"
                      />
                    </div>
                    <p className="text-[8.5px] text-dark-400 font-bold">
                      Click 'Simulate Payment' to request account verification OTP code to establish secure connection.
                    </p>
                  </div>
                ) : walletStep === 'otp' ? (
                  <div className="space-y-4 animate-fade-in">
                    <div className="text-center space-y-1 py-1">
                      <h4 className="text-xs font-black text-dark-900 uppercase tracking-tight">Enter Wallet Linking OTP</h4>
                      <p className="text-[10px] text-dark-500 font-semibold leading-normal">
                        Input the 4-digit verification code sent to your mobile phone via SMS.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase block tracking-wider">SMS OTP Verification Code</label>
                        <input
                          type="text"
                          className="form-input text-xs py-2 px-3 font-mono font-bold text-center tracking-widest"
                          value={walletOtp}
                          onChange={(e) => setWalletOtp(e.target.value)}
                          maxLength={4}
                          placeholder="XXXX"
                        />
                      </div>
                      <div className="p-3 bg-amber-50 border border-amber-150 rounded-xl text-[9.5px] text-amber-700 font-semibold flex gap-2 items-start leading-normal">
                        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                        <span>Input the secure linking OTP code <strong>8888</strong> to authorize account association.</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 animate-fade-in">
                    <div className="text-center space-y-1 py-1">
                      <h4 className="text-xs font-black text-dark-900 uppercase tracking-tight">Confirm Balance Payout</h4>
                      <p className="text-[10px] text-dark-500 font-semibold leading-normal">
                        Your wallet has been linked successfully. Confirm payment deduction below.
                      </p>
                    </div>

                    {/* Prefilled Wallet Balance */}
                    <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-4 text-emerald-800 space-y-3 shadow-inner">
                      <div className="flex justify-between items-center pb-2 border-b border-emerald-100">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">Available Wallet Balance</span>
                        <span className="text-base font-black text-emerald-750">
                          ₹{Math.max(5000, Math.ceil(calculatedGrandTotal + 2000)).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between font-bold">
                          <span>Order Grand Total:</span>
                          <span className="font-extrabold text-dark-900">₹{calculatedGrandTotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-[11px] font-medium text-emerald-600">
                          <span>Remaining Balance:</span>
                          <span className="font-bold text-emerald-600">
                            ₹{(Math.max(5000, Math.ceil(calculatedGrandTotal + 2000)) - calculatedGrandTotal).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[8.5px] text-dark-400 font-bold text-center">
                      Click 'Simulate Payment' to confirm billing deduction and settle the checkout cart.
                    </p>
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'bnpl' && (
              <div className="bg-gradient-to-br from-violet-900 via-indigo-950 to-dark-950 p-6 rounded-2xl text-white space-y-4 relative overflow-hidden shadow-lg border border-violet-800 animate-fade-in">
                {/* Glossy shimmer sweep */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full skew-x-[-25deg] animate-card-shimmer pointer-events-none"></div>
                
                <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full blur-xl"></div>
                
                {/* Laser scan line sweep */}
                {simulatedPaying && (
                  <div className="absolute left-0 w-full h-0.5 bg-violet-500/80 shadow-[0_0_10px_#8b5cf6] animate-scanner-line z-30"></div>
                )}
                
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div>
                    <span className="block text-[8px] uppercase tracking-widest text-violet-300 font-extrabold">Instant Credit Line</span>
                    <span className="text-sm font-black italic flex items-center gap-1">
                      <Zap size={14} className="text-violet-400" /> LazyPay / Simpl Sandbox
                    </span>
                  </div>
                  <span className="text-[9px] bg-green-500/25 text-green-300 border border-green-500/30 px-2 py-0.5 rounded font-extrabold tracking-wider">
                    APPROVED
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 py-1.5">
                  <div>
                    <span className="block text-[8px] uppercase tracking-widest text-white/50 font-bold">Approved Limit</span>
                    <span className="text-base font-black tracking-tight text-white">₹10,000</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-widest text-white/50 font-bold">Billing Amount</span>
                    <span className="text-base font-black tracking-tight text-violet-300">₹{calculatedGrandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-[10px] space-y-1 text-white/80">
                  <div className="flex justify-between font-bold">
                    <span>Available Post Deduction:</span>
                    <span className="font-extrabold text-green-400">₹{(10000 - calculatedGrandTotal).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-[8px] text-white/40 leading-relaxed font-bold uppercase tracking-wider mt-1 border-t border-white/5 pt-1.5">
                    15 days interest-free checkout window. No processing fee.
                  </p>
                </div>
              </div>
            )}

            {simulatedPaying ? (
              <div className="space-y-4 py-2 animate-fade-in">
                {/* Security Radar Scope */}
                <div className="flex justify-center items-center py-2">
                  <div className="relative w-16 h-16 rounded-full border-2 border-primary-500/20 flex items-center justify-center animate-pulse-ring">
                    <div className="w-10 h-10 rounded-full bg-primary-500/10 border border-primary-500/40 flex items-center justify-center text-primary-500">
                      {paymentMethod === 'upi' ? (
                        <QrCode size={16} className="animate-bounce text-amber-500" />
                      ) : paymentMethod === 'bnpl' ? (
                        <Zap size={16} className="animate-bounce text-violet-500" />
                      ) : (
                        <Lock size={16} className="animate-bounce" />
                      )}
                    </div>
                    <div className={`absolute inset-0 border-2 rounded-full animate-spin border-r-transparent border-b-transparent border-l-transparent ${
                      paymentMethod === 'upi' ? 'border-t-amber-500' : paymentMethod === 'bnpl' ? 'border-t-violet-550' : 'border-t-primary-500'
                    }`}></div>
                  </div>
                </div>
                
                {/* Real-time status ticker */}
                <div className="bg-dark-950 text-emerald-400 font-mono text-[10px] p-4 rounded-xl border border-white/5 space-y-1.5 shadow-inner">
                  <div className="flex justify-between items-center text-white/50 text-[8px] uppercase tracking-wider border-b border-white/5 pb-1 mb-1.5">
                    <span>Terminal Ticker Log</span>
                    <span className="animate-pulse">● SECURE CONNECT</span>
                  </div>
                  <div className="transition-all duration-300">
                    {paymentMethod === 'razorpay' ? (
                      <>
                        {scanningStep >= 0 && (
                          <div className="animate-fade-in text-emerald-500">✔ P2P Secure Connection Established</div>
                        )}
                        {scanningStep >= 1 && (
                          <div className="animate-fade-in text-emerald-500">✔ HMAC Payload Signatures Verified</div>
                        )}
                        {scanningStep >= 2 && (
                          <div className="animate-fade-in text-emerald-500">✔ Razorpay Sandbox Authenticated</div>
                        )}
                        {scanningStep >= 3 && (
                          <div className="animate-fade-in text-amber-400 font-black animate-pulse">⚡ Committing Escrow Funds Transfer...</div>
                        )}
                      </>
                    ) : paymentMethod === 'upi' ? (
                      <>
                        {scanningStep >= 0 && (
                          <div className="animate-fade-in text-emerald-500">✔ P2P BHIM Network Connection Established</div>
                        )}
                        {scanningStep >= 1 && (
                          <div className="animate-fade-in text-emerald-500">
                            ✔ {upiMethod === 'QR' ? `VPA ${upiId} Verified Successfully` : `${upiMethod} Direct App Push Handshake Complete`}
                          </div>
                        )}
                        {scanningStep >= 2 && (
                          <div className="animate-fade-in text-emerald-500">✔ Dynamic Merchant QR Push Approved by Payer</div>
                        )}
                        {scanningStep >= 3 && (
                          <div className="animate-fade-in text-amber-400 font-black animate-pulse">⚡ Settling BHIM Escrow UPI Funds...</div>
                        )}
                      </>
                    ) : paymentMethod === 'netbanking' ? (
                      <>
                        {scanningStep >= 0 && (
                          <div className="animate-fade-in text-emerald-500">✔ Connecting to secure {netbankingBank} bank gateway...</div>
                        )}
                        {scanningStep >= 1 && (
                          <div className="animate-fade-in text-emerald-500">✔ Secure Credentials ID: {netbankingUser} Verified</div>
                        )}
                        {scanningStep >= 2 && (
                          <div className="animate-fade-in text-emerald-500">✔ SMS Challenge OTP 123456 Authenticated</div>
                        )}
                        {scanningStep >= 3 && (
                          <div className="animate-fade-in text-amber-400 font-black animate-pulse">⚡ Settling Bank-to-Merchant Escrow...</div>
                        )}
                      </>
                    ) : paymentMethod === 'wallet' ? (
                      <>
                        {scanningStep >= 0 && (
                          <div className="animate-fade-in text-emerald-500">✔ Authenticating linked {walletProvider} secure account...</div>
                        )}
                        {scanningStep >= 1 && (
                          <div className="animate-fade-in text-emerald-500">✔ Wallet link OTP 8888 verification successful</div>
                        )}
                        {scanningStep >= 2 && (
                          <div className="animate-fade-in text-emerald-500">✔ Wallet Balance verified and locked for checkout</div>
                        )}
                        {scanningStep >= 3 && (
                          <div className="animate-fade-in text-amber-400 font-black animate-pulse">⚡ Deducting wallet & completing escrow...</div>
                        )}
                      </>
                    ) : (
                      <>
                        {scanningStep >= 0 && (
                          <div className="animate-fade-in text-emerald-500">✔ Querying BNPL Pre-approved Credit Balance...</div>
                        )}
                        {scanningStep >= 1 && (
                          <div className="animate-fade-in text-emerald-500">✔ Security Challenge OTP {bnplOtp} Authorized</div>
                        )}
                        {scanningStep >= 2 && (
                          <div className="animate-fade-in text-emerald-500">✔ Credit Reservation Approved & Finalized</div>
                        )}
                        {scanningStep >= 3 && (
                          <div className="animate-fade-in text-amber-400 font-black animate-pulse">⚡ Finalizing Order Settlement...</div>
                        )}
                      </>
                    )}
                  </div>
                </div>
                
                <p className="text-[10px] text-dark-400 font-bold text-center uppercase tracking-widest animate-pulse">
                  Processing transaction securely. Do not refresh.
                </p>
              </div>
            ) : (
              <>
                {/* Fields input details */}
                <div className="space-y-4 animate-fade-in">
                  <div className="text-xs bg-dark-50 p-3.5 rounded-xl border border-dark-150 flex justify-between items-center">
                    <div>
                      <span className="block text-dark-500 font-bold uppercase text-[9px]">Grand Total to Pay</span>
                      <span className="block text-dark-900 font-extrabold">₹{calculatedGrandTotal.toLocaleString('en-IN')}</span>
                    </div>
                    <span className="text-[9px] bg-green-50 text-green-600 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Test Transaction
                    </span>
                  </div>

                  {paymentMethod === 'razorpay' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase">Expiry Date</label>
                        <input
                          type="text"
                          className="form-input text-xs py-2 px-3 font-mono font-bold"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          onFocus={() => setFocusedField('expiry')}
                          onBlur={() => setFocusedField('')}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase">CVV Code</label>
                        <input
                          type="password"
                          className="form-input text-xs py-2 px-3 font-mono font-bold"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          onFocus={() => setFocusedField('cvv')}
                          onBlur={() => setFocusedField('')}
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && upiMethod === 'QR' && (
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider block">Simulated UPI Address (VPA)</label>
                      <input
                        type="text"
                        className="form-input text-xs py-2 px-3 font-mono font-bold"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="user@okaxis"
                      />
                      <p className="text-[9px] text-dark-400 font-semibold leading-normal mt-1">
                        Any address containing `@` (e.g. `@okaxis`, `@upi`, `@paytm`) works in sandbox simulator mode.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'bnpl' && (
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-dark-500 uppercase tracking-wider block">Simulated 4-Digit Secure OTP</label>
                        <input
                          type="text"
                          className="form-input text-xs py-2 px-3 font-mono font-bold text-center tracking-widest"
                          value={bnplOtp}
                          onChange={(e) => setBnplOtp(e.target.value)}
                          maxLength={4}
                          placeholder="XXXX"
                        />
                      </div>
                      <div className="p-3 bg-amber-50 border border-amber-150 rounded-xl text-[9.5px] text-amber-700 font-semibold flex gap-2 items-start leading-normal">
                        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                        <span>Security Challenge: Enter the pre-approved credit authorization OTP code <strong>4567</strong> to verify credit deduct request.</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* CTAs */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setShowSimulatedGateway(false);
                      // Clear Netbanking and Wallet states on cancel
                      setNetbankingStep('login');
                      setWalletStep('link');
                    }}
                    className="flex-1 py-3 border border-dark-200 text-xs font-bold text-dark-600 rounded-xl hover:bg-dark-50 transition-colors cursor-pointer"
                  >
                    Cancel Payment
                  </button>
                  <button
                    onClick={handleSimulatedPayment}
                    className="flex-1 btn-primary py-3 flex items-center justify-center gap-1.5 text-xs font-bold shadow-md cursor-pointer animate-pulse-ring"
                  >
                    {paymentMethod === 'netbanking' && netbankingStep === 'login' ? 'Verify Credentials' :
                     paymentMethod === 'wallet' && walletStep === 'link' ? 'Request Linking OTP' :
                     paymentMethod === 'wallet' && walletStep === 'otp' ? 'Link Account' :
                     'Simulate Payment'} <ArrowRight size={14} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
