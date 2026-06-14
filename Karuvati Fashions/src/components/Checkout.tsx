/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Address, Order } from '../types';
import { ShieldCheck, CreditCard, Landmark, CheckCircle, Smartphone, AlertCircle, RefreshCw } from 'lucide-react';

interface CheckoutProps {
  onOrderComplete: (order: Order) => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ onOrderComplete }) => {
  const { 
    cart, 
    currentUser, 
    activeCoupon, 
    checkout, 
    showAlert, 
    setTab 
  } = useStore();

  // Redirect to cart if empty
  useEffect(() => {
    if (cart.length === 0) {
      setTab('cart');
    }
  }, [cart, setTab]);

  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('India');
  const [phone, setPhone] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('rpy_card');
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [razorpayStep, setRazorpayStep] = useState<'options' | 'otp' | 'processing' | 'success'>('options');
  const [otpField, setOtpField] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Math totals
  const cartTotal = cart.reduce((acc, itm) => acc + (itm.product.price * itm.quantity), 0);
  let discountAmount = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === 'percentage') {
      discountAmount = cartTotal * (activeCoupon.value / 100);
    } else {
      discountAmount = activeCoupon.value;
    }
  }
  const finalAmount = Math.round(Math.max(0, cartTotal - discountAmount));

  // Auto-fill from saved addresses if available
  const handleSelectAddress = (addr: Address) => {
    setFullName(addr.fullName);
    setAddressLine1(addr.addressLine1);
    setAddressLine2(addr.addressLine2 || '');
    setCity(addr.city);
    setState(addr.state);
    setZipCode(addr.zipCode);
    setCountry(addr.country);
    setPhone(addr.phone);
    showAlert('success', 'Selected stored address.');
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !addressLine1 || !city || !state || !zipCode || !phone) {
      showAlert('error', 'Please fill all required shipping fields.');
      return;
    }

    if (paymentMethod === 'cod') {
      // Cash on delivery bypasses Razorpay mock payment steps
      executePlaceOrder();
    } else {
      // Launch Razorpay Simulation
      setRazorpayStep('options');
      setShowRazorpayModal(true);
    }
  };

  const executePlaceOrder = async () => {
    setSubmittingOrder(true);
    try {
      const shippingAddress = {
        fullName,
        addressLine1,
        addressLine2,
        city,
        state,
        zipCode,
        country,
        phone
      };

      const completedOrder = await checkout(shippingAddress, paymentMethod);
      onOrderComplete(completedOrder);
    } catch (err) {
      showAlert('error', err instanceof Error ? err.message : 'Error checking out.');
    } finally {
      setSubmittingOrder(false);
      setShowRazorpayModal(false);
    }
  };

  const handleRazorpayPayment = () => {
    setRazorpayStep('processing');
    setTimeout(() => {
      setRazorpayStep('otp');
    }, 2000);
  };

  const handleVerifyOtp = () => {
    if (otpField.trim().length < 4) {
      showAlert('error', 'Invalid OTP format.');
      return;
    }
    setRazorpayStep('processing');
    setTimeout(() => {
      setRazorpayStep('success');
      setTimeout(() => {
        executePlaceOrder();
      }, 1500);
    }, 2500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 text-left">
      
      {/* breadcrumb header */}
      <div className="text-left space-y-1 mb-8">
        <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-gold-600 font-sans block">SECURE GATEWAY ENTRANCE</span>
        <h1 className="font-serif text-3xl font-light tracking-wide text-zinc-900 dark:text-zinc-50 uppercase">
          SECURE CHECKOUT PANEL
        </h1>
        <div className="h-0.5 w-16 bg-gold-500 mt-1" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* LEFT COLUMN: CONTACT INFO & ADDRESS SHAPE (8/12) */}
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-8 space-y-6">
          
          {/* Autocomplete Quick Select from saved addresses */}
          {currentUser && currentUser.addresses.length > 0 && (
            <div className="bg-white p-5 rounded-md border border-gold-100 dark:bg-zinc-900 dark:border-zinc-800 space-y-3 shadow-xs">
              <h3 className="font-serif text-xs font-bold tracking-widest text-zinc-900 uppercase dark:text-gold-200">
                Stored Lounge Addresses (Autocomplete)
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentUser.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => handleSelectAddress(addr)}
                    className="p-3 border rounded-md border-zinc-200 hover:border-gold-500 cursor-pointer text-xs space-y-1 bg-gold-50/10 hover:bg-gold-50/30 dark:border-zinc-800"
                  >
                    <p className="font-bold">{addr.fullName} {addr.isDefault && <span className="text-[9px] bg-gold-600 text-white font-mono px-1.5 py-0.5 rounded ml-1">Default</span>}</p>
                    <p className="text-zinc-500 truncate">{addr.addressLine1}, {addr.city}</p>
                    <p className="text-zinc-500 text-[10px]">Phone: {addr.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Form groups */}
          <div className="bg-white p-6 rounded-md border border-gold-100 dark:bg-zinc-900 dark:border-zinc-805 space-y-6 shadow-xs">
            <h3 className="font-serif text-sm font-semibold tracking-widest text-zinc-900 border-b border-gold-50 pb-2 uppercase dark:text-gold-200 dark:border-zinc-850">
              Address & Delivery Coordinates
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Receiver Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Receiver Phone *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Postal Zip Code *</label>
                <input
                  type="text"
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="6 digit PIN code"
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Loom Delivery Address line 1 *</label>
              <input
                type="text"
                required
                placeholder="Flat / House / Suite number, Apartment / Street name"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Address line 2 (Optional)</label>
              <input
                type="text"
                placeholder="Landmark, Sector area"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Country *</label>
                <input
                  type="text"
                  required
                  disabled
                  value={country}
                  className="w-full border rounded p-2 text-xs bg-zinc-50 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>
            </div>
          </div>

          {/* PAYMENT OPTIONS PANEL */}
          <div className="bg-white p-6 rounded-md border border-gold-100 dark:bg-zinc-900 dark:border-zinc-805 space-y-4 shadow-xs">
            <h3 className="font-serif text-sm font-semibold tracking-widest text-zinc-900 border-b border-gold-50 pb-2 uppercase dark:text-gold-200 dark:border-zinc-850">
              Gateway Payment Channels
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition ${
                paymentMethod === 'rpy_card' ? 'border-gold-500 bg-gold-50/10' : 'border-zinc-200'
              }`}>
                <input
                  type="radio"
                  name="payment_chan"
                  checked={paymentMethod === 'rpy_card'}
                  onChange={() => setPaymentMethod('rpy_card')}
                  className="accent-gold-500 h-4 w-4"
                />
                <div className="flex-1 text-left">
                  <p className="text-xs font-bold flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-gold-600" /> Razorpay Debit Card</p>
                  <p className="text-[10px] text-zinc-400">Visa, Mastercard, RuPay</p>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition ${
                paymentMethod === 'rpy_upi' ? 'border-gold-500 bg-gold-50/10' : 'border-zinc-200'
              }`}>
                <input
                  type="radio"
                  name="payment_chan"
                  checked={paymentMethod === 'rpy_upi'}
                  onChange={() => setPaymentMethod('rpy_upi')}
                  className="accent-gold-500 h-4 w-4"
                />
                <div className="flex-1 text-left">
                  <p className="text-xs font-bold flex items-center gap-1.5"><Smartphone className="h-4 w-4 text-gold-600" /> Razorpay Instant UPI</p>
                  <p className="text-[10px] text-zinc-400">Google Pay, PhonePe, BHIM</p>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition ${
                paymentMethod === 'rpy_netbanking' ? 'border-gold-500 bg-gold-50/10' : 'border-zinc-200'
              }`}>
                <input
                  type="radio"
                  name="payment_chan"
                  checked={paymentMethod === 'rpy_netbanking'}
                  onChange={() => setPaymentMethod('rpy_netbanking')}
                  className="accent-gold-500 h-4 w-4"
                />
                <div className="flex-1 text-left">
                  <p className="text-xs font-bold flex items-center gap-1.5"><Landmark className="h-4 w-4 text-gold-600" /> Net Banking</p>
                  <p className="text-[10px] text-zinc-400">HDFC, SBI, ICICI, Axis</p>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition ${
                paymentMethod === 'cod' ? 'border-gold-500 bg-gold-50/10' : 'border-zinc-200'
              }`}>
                <input
                  type="radio"
                  name="payment_chan"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="accent-gold-500 h-4 w-4"
                />
                <div className="flex-1 text-left">
                  <p className="text-xs font-bold flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-zinc-600" /> Cash On Delivery (COD)</p>
                  <p className="text-[10px] text-zinc-400">Pay cash/card when it arrives</p>
                </div>
              </label>
            </div>
          </div>

          {/* Actions */}
          <button
            id="btn-trigger-checkout-billing"
            type="submit"
            disabled={submittingOrder}
            className="w-full flex items-center justify-center gap-2 rounded bg-zinc-901 py-3.5 text-xs font-bold tracking-widest text-white uppercase hover:bg-gold-600 transition"
          >
            {submittingOrder ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Placing your order...
              </>
            ) : (
              paymentMethod === 'cod' ? 'Confirm cash delivery order' : `Initiate Razorpay secure payment • ₹${finalAmount.toLocaleString()}`
            )}
          </button>
        </form>


        {/* RIGHT COLUMN: RECAP INVOICE BILL (4/12) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-5 rounded-md border border-gold-100 dark:bg-zinc-900 dark:border-zinc-800 text-left space-y-4 shadow-xs">
            <h3 className="font-serif text-xs font-bold tracking-widest text-zinc-900 dark:text-gold-200 border-b pb-2 uppercase">
              Apparel Invoice Breakdown
            </h3>

            {/* List products */}
            <div className="divide-y divide-zinc-100 max-h-[220px] overflow-y-auto dark:divide-zinc-800">
              {cart.map((item, idx) => (
                <div key={idx} className="flex gap-3 py-2 text-xs">
                  <div className="h-12 w-10 overflow-hidden rounded bg-zinc-50 flex-shrink-0">
                    <img src={item.product.images[0]} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif font-semibold truncate">{item.product.name}</p>
                    <p className="text-[10px] text-zinc-400">Size: {item.selectedSize} • Qty: {item.quantity}</p>
                  </div>
                  <span className="font-mono text-[11px] font-bold">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            {/* Financial balance */}
            <div className="pt-2 text-xs text-zinc-650 space-y-2 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <span>Sub-total</span>
                <span className="font-mono">₹{cartTotal.toLocaleString()}</span>
              </div>
              {activeCoupon && (
                <div className="flex items-center justify-between text-gold-600">
                  <span>Coupon {activeCoupon.code}</span>
                  <span className="font-mono">-₹{Math.round(discountAmount).toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span>Direct Delivery</span>
                <span className="text-gold-600 font-bold uppercase text-[10px]">Free</span>
              </div>
              <div className="flex items-baseline justify-between font-serif text-sm font-bold text-zinc-900 border-t pt-2 dark:text-zinc-50 my-2">
                <span>Total Due</span>
                <span className="text-md text-gold-600">₹{finalAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* Safe trust banner */}
            <div className="flex items-center gap-1.5 text-zinc-400 text-[10px] leading-none pt-2">
              <ShieldCheck className="h-5 w-5 text-gold-500 flex-shrink-0" />
              <span>SSL 256-Bit Razorpay Authorized Payment System.</span>
            </div>
          </div>
        </div>

      </div>


      {/* RAZORPAY BILL MODAL SIMULATION */}
      {showRazorpayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-lg bg-white overflow-hidden shadow-2xl animate-scale-up text-left flex flex-col font-sans">
            
            {/* Header: Razorpay design */}
            <div className="bg-[#121c27] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded bg-sky-500 flex items-center justify-center font-bold text-md text-white">
                  R
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-none tracking-wide">Razorpay Checkout</h4>
                  <span className="text-[9px] text-[#42bbf3] tracking-wide font-sans font-semibold">KARUVATI FASHIONS ATELIER</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-zinc-400">Amount due</p>
                <p className="text-xs font-bold font-mono text-[#42bbf3]">₹{finalAmount.toLocaleString()}</p>
              </div>
            </div>

            {/* Content screen */}
            {razorpayStep === 'options' && (
              <div className="p-5 space-y-4 divide-y divide-zinc-100">
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Select simulated credential</p>
                  <button
                    id="btn-rpy-mock-card"
                    type="button"
                    onClick={handleRazorpayPayment}
                    className="w-full p-3 border rounded border-zinc-200 hover:border-sky-500 bg-slate-50 flex items-center gap-3 text-left transition"
                  >
                    <CreditCard className="h-5 w-5 text-zinc-600" />
                    <div>
                      <p className="text-xs font-bold">Simulate Card Settlement</p>
                      <p className="text-[9px] text-zinc-400">Authorize transactions using simulated payment sandbox</p>
                    </div>
                  </button>
                </div>

                <div className="pt-4 text-center">
                  <button
                    id="btn-rpy-cancel"
                    type="button"
                    onClick={() => setShowRazorpayModal(false)}
                    className="text-[11px] font-bold text-rose-500 uppercase tracking-widest hover:underline"
                  >
                    Abort Payment
                  </button>
                </div>
              </div>
            )}

            {razorpayStep === 'processing' && (
              <div className="p-8 text-center flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="h-10 w-10 text-sky-500 animate-spin" />
                <div>
                  <h4 className="text-xs font-bold text-zinc-800">Reviewing with Razorpay Vault...</h4>
                  <p className="text-[10px] text-zinc-400 mt-1">Please do not refresh nor navigate away from the billing terminal.</p>
                </div>
              </div>
            )}

            {razorpayStep === 'otp' && (
              <div className="p-5 space-y-4 text-left">
                <div className="rounded border border-yellow-200 bg-yellow-50 p-2.5 text-[10px] text-yellow-800 flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                  <span>Razorpay Mock Sandbox demands transactional authorization code. Enter any 4 digit code (e.g. <strong>0000</strong>) to approve the payment.</span>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase">Interactive OTP Code</label>
                  <input
                    id="rpy-otp-input"
                    type="text"
                    maxLength={6}
                    placeholder="Enter 4-6 digit OTP"
                    value={otpField}
                    onChange={(e) => setOtpField(e.target.value)}
                    className="w-full border rounded p-2 text-center text-md font-mono font-bold focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="flex gap-2.5">
                  <button
                    id="btn-rpy-submit-otp"
                    type="button"
                    onClick={handleVerifyOtp}
                    className="flex-1 bg-sky-600 hover:bg-sky-700 rounded py-2 text-xs font-bold text-white uppercase text-center"
                  >
                    Verify OTP
                  </button>
                  <button
                    id="btn-rpy-cancel-otp"
                    type="button"
                    onClick={() => setShowRazorpayModal(false)}
                    className="border rounded py-2 px-3 text-xs text-zinc-650"
                  >
                    Abort
                  </button>
                </div>
              </div>
            )}

            {razorpayStep === 'success' && (
              <div className="p-10 text-center flex flex-col items-center justify-center space-y-3 bg-[#e8f5e9]">
                <div className="h-12 w-12 rounded-full bg-green-500 flex items-center justify-center text-white">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-green-800">Transaction Successful!</h4>
                  <p className="text-[10px] text-green-700 mt-1">Razorpay verified funds capture. Recording invoice details...</p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
