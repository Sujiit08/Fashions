/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Address } from '../types';
import { 
  User, 
  MapPin, 
  Heart, 
  History, 
  Plus, 
  Trash2, 
  Unlock, 
  ChevronRight, 
  Package, 
  CheckCircle2, 
  Truck, 
  Clock, 
  Activity 
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    currentUser, 
    orders, 
    wishlist, 
    products, 
    signUpUser, 
    logInUser, 
    logOutUser, 
    updateUserAddresses, 
    toggleWishlist, 
    setTab, 
    viewProductDetails,
    showAlert 
  } = useStore();

  // Auth local states
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState<'customer' | 'admin'>('customer');
  const [otpSent, setOtpSent] = useState(false);

  // Profile lounge tab states
  const [loungeTab, setLoungeTab] = useState<'orders' | 'wishlist' | 'addresses' | 'profile'>('orders');

  // Address editing states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [phone, setPhone] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    if (authMode === 'login') {
      await logInUser(emailInput);
    } else if (authMode === 'signup') {
      if (!nameInput.trim()) {
        showAlert('error', 'Please enter your full name.');
        return;
      }
      await signUpUser(nameInput, emailInput, roleInput);
    } else {
      // Forgot password modal
      setOtpSent(true);
      showAlert('success', 'Password reset instructions dispatched to your email.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !addressLine1 || !city || !state || !zipCode || !phone) {
      showAlert('error', 'Please fill all required address fields.');
      return;
    }

    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      fullName: fullName.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      country: 'India',
      phone: phone.trim(),
      isDefault: isDefault || (currentUser?.addresses.length === 0)
    };

    let updatedAddresses = currentUser ? [...currentUser.addresses] : [];
    if (newAddr.isDefault) {
      updatedAddresses = updatedAddresses.map(a => ({ ...a, isDefault: false }));
    }
    updatedAddresses.push(newAddr);

    await updateUserAddresses(updatedAddresses);

    // Reset address forms
    setFullName('');
    setAddressLine1('');
    setAddressLine2('');
    setCity('');
    setState('');
    setZipCode('');
    setPhone('');
    setIsDefault(false);
    setShowAddressForm(false);
  };

  const handleDeleteAddress = async (id: string) => {
    if (!currentUser) return;
    const filtered = currentUser.addresses.filter(a => a.id !== id);
    // If deleted default, flag the next one as default if present
    if (filtered.length > 0 && !filtered.some(a => a.isDefault)) {
      filtered[0].isDefault = true;
    }
    await updateUserAddresses(filtered);
  };

  // Helper to resolve wishlist products catalog records
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  // Visual tracking stepper for current orders
  const getTrackingStepIndex = (status: string) => {
    switch (status) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  // Tracking details
  const steps = [
    { label: 'Pending', icon: Clock, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { label: 'Processing', icon: Activity, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' },
    { label: 'Shipped', icon: Truck, color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/20' },
    { label: 'Delivered', icon: CheckCircle2, color: 'text-green-500 bg-green-50 dark:bg-green-950/20' }
  ];


  // --- 1. UNAUTHENTICATED LOUNGE PORTAL ---
  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-left">
        <div className="bg-white p-8 rounded-lg border border-gold-100 dark:bg-zinc-900 dark:border-zinc-800 shadow-lg space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-gold-600 font-sans block">WELCOME TO COUTURE</span>
            <h2 className="font-serif text-2xl font-light tracking-widest text-zinc-900 dark:text-gold-200">
              THE PATRON LOUNGE
            </h2>
            <p className="text-xs text-zinc-400">Unlock custom sizing indices, invoice archives, and saved wishlists.</p>
          </div>

          {/* Tab selectors for Login / Signup */}
          {authMode !== 'forgot' && (
            <div className="flex border-b border-gold-50 dark:border-zinc-805">
              <button
                id="btn-lounge-auth-login"
                onClick={() => setAuthMode('login')}
                className={`flex-1 text-center py-2 text-xs font-bold tracking-widest uppercase transition ${
                  authMode === 'login' ? 'text-gold-600 border-b-2 border-gold-500' : 'text-zinc-400'
                }`}
              >
                Sign In
              </button>
              <button
                id="btn-lounge-auth-signup"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 text-center py-2 text-xs font-bold tracking-widest uppercase transition ${
                  authMode === 'signup' ? 'text-gold-600 border-b-2 border-gold-500' : 'text-zinc-400'
                }`}
              >
                Register Patron
              </button>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            
            {authMode === 'signup' && (
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sabyasachi Mukherjee"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="patron@gmail.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
              />
            </div>

            {authMode === 'signup' && (
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Account Role</label>
                <select
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value as any)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-250 border-zinc-200"
                >
                  <option value="customer">Standard Patron</option>
                  <option value="admin">Atelier Admin (Access to Sales Graphs / Order states)</option>
                </select>
              </div>
            )}

            {authMode === 'forgot' && otpSent ? (
              <div className="rounded border border-gold-200 bg-gold-50/50 p-3 text-[11px] text-gold-800 font-medium">
                Verify OTP details in your registered email console. Enter arbitrary code on login to proceed.
              </div>
            ) : null}

            {authMode !== 'forgot' && (
              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Secret Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  required
                  defaultValue="123456"
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-10 border-zinc-200"
                />
              </div>
            )}

            {/* Submit */}
            <button
              id="btn-lounge-auth-submit"
              type="submit"
              className="w-full rounded bg-zinc-900 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-gold-600 transition"
            >
              {authMode === 'login' ? 'Proceed to Lounge Room' : authMode === 'signup' ? 'Create Luxury Credentials' : 'Request Token Reset'}
            </button>
          </form>

          {/* Footers forgot password */}
          <div className="pt-2 text-center text-xs">
            {authMode === 'login' ? (
              <button
                id="btn-auth-forgot"
                onClick={() => setAuthMode('forgot')}
                className="text-zinc-400 hover:text-gold-600 underline font-sans"
              >
                Forgot your credentials?
              </button>
            ) : (
              <button
                id="btn-auth-back-login"
                onClick={() => {
                  setAuthMode('login');
                  setOtpSent(false);
                }}
                className="text-zinc-400 hover:text-gold-600 underline font-sans"
              >
                Back to Sign-In
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }


  // --- 2. AUTHENTICATED PATRON LOUNGE ---
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 text-left">
      
      {/* Welcome Board */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gold-100 pb-6 dark:border-zinc-800 mb-8 gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-gold-600 block">PATRON DOCKING ARCHIVE</span>
          <h1 className="font-serif text-3xl font-light tracking-wide text-zinc-900 dark:text-zinc-50 uppercase">
            {currentUser.name}'S LOUNGEROOM
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">Welcome to your boutique dashboard. Track coordinates, orders, and favorites.</p>
        </div>
        
        <button
          id="btn-dasboard-signout"
          onClick={logOutUser}
          className="rounded border border-red-200 hover:bg-rose-50 hover:text-rose-600 px-4 py-2 text-xs font-bold tracking-widest text-zinc-500 uppercase transition duration-300 dark:border-zinc-800 dark:hover:bg-rose-950/20"
        >
          Sign Out of Lounge
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Navigation Sidebar (3/12) */}
        <div className="lg:col-span-3 space-y-1">
          {[
            { id: 'orders', label: 'My Chronicles (Orders)', icon: History },
            { id: 'wishlist', label: 'Saved Designs (Wishlist)', icon: Heart },
            { id: 'addresses', label: 'Sanctuaries (Addresses)', icon: MapPin },
            { id: 'profile', label: 'Patron Card (Profile)', icon: User }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                id={`btn-lounge-tab-${tab.id}`}
                key={tab.id}
                onClick={() => setLoungeTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-bold tracking-wide uppercase rounded transition-all text-left ${
                  loungeTab === tab.id 
                    ? 'bg-zinc-900 text-white dark:bg-gold-500 dark:text-zinc-950' 
                    : 'text-zinc-650 hover:bg-gold-50 hover:text-gold-600 dark:hover:bg-zinc-900'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {tab.label}
              </button>
            );
          })}
        </div>


        {/* Main Content Area (9/12) */}
        <div className="lg:col-span-9">
          
          {/* A. MY ORDERS LIST */}
          {loungeTab === 'orders' && (
            <div className="space-y-6">
              <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 border-b border-gold-50 pb-2 mb-4 uppercase">
                Direct Purchase Chronicles
              </h3>

              {orders.length === 0 ? (
                <div className="text-center p-12 border border-dashed rounded text-zinc-400 text-xs font-light">
                  No orders found in your Patrons history ledger. Place any e-commerce bag check and experience handloom care!
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => {
                    const activeStepIdx = getTrackingStepIndex(order.trackingStatus);
                    return (
                      <div
                        key={order.id}
                        className="p-5 border rounded-md border-gold-100 bg-white dark:bg-zinc-900 dark:border-zinc-805 space-y-6 shadow-xs"
                      >
                        {/* Header card details */}
                        <div className="flex flex-col sm:flex-row justify-between border-b pb-4 border-zinc-100 dark:border-zinc-800 gap-2">
                          <div className="text-left">
                            <span className="font-mono text-xs font-bold block">Order ID: <span className="text-gold-600">{order.id}</span></span>
                            <span className="text-[10px] text-zinc-400 font-sans tracking-wide">Placed on {new Date(order.createdAt).toLocaleString().split(',')[0]}</span>
                          </div>
                          <div className="text-left sm:text-right text-xs font-semibold">
                            <p className="text-zinc-400">Invoice Amount</p>
                            <span className="font-serif text-[13px] font-bold text-zinc-900 dark:text-zinc-50">₹{order.totalAmount.toLocaleString()}</span>
                            <span className="text-[9px] block text-green-600 tracking-wider font-mono">Paid via {order.paymentMethod.replace('rpy_', '').toUpperCase()}</span>
                          </div>
                        </div>

                        {/* List products ordered */}
                        <div className="divide-y divide-zinc-50 dark:divide-zinc-800">
                          {order.items.map((itm, idx) => (
                            <div key={idx} className="flex gap-4 py-2 text-xs text-left">
                              <div className="h-16 w-14 overflow-hidden rounded bg-zinc-50 flex-shrink-0">
                                <img src={itm.image} className="h-full w-full object-cover" />
                              </div>
                              <div>
                                <h4 className="font-serif font-bold text-zinc-700 dark:text-zinc-200">{itm.name}</h4>
                                <p className="text-[10px] text-zinc-400">Size: {itm.selectedSize} • Color: {itm.selectedColor} • Qty: {itm.quantity}</p>
                                <span className="font-mono font-bold font-serif text-[11px]">₹{(itm.price * itm.quantity).toLocaleString()}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Visual tracking timeline */}
                        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-left mb-6">Deliveries Stepper Tracking</p>
                          
                          <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                            {steps.map((step, idx) => {
                              const StepIcon = step.icon;
                              const isCompleted = idx <= activeStepIdx;
                              const isCurrent = idx === activeStepIdx;

                              return (
                                <div key={idx} className="relative flex flex-col items-center group">
                                  {/* Color ball */}
                                  <div className={`h-8 w-8 rounded-full mb-2 flex items-center justify-center transition-all ${
                                    isCompleted 
                                      ? 'bg-gold-500 text-black scale-110' 
                                      : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800'
                                  }`}>
                                    <StepIcon className="h-4.5 w-4.5" />
                                  </div>

                                  <span className={`font-sans font-bold uppercase tracking-wider ${
                                    isCurrent 
                                      ? 'text-gold-600' 
                                      : isCompleted 
                                        ? 'text-zinc-800 dark:text-zinc-100' 
                                        : 'text-zinc-400'
                                  }`}>
                                    {step.label}
                                  </span>
                                  
                                  {isCurrent && (
                                    <span className="absolute -top-3 px-1.5 py-0.5 rounded bg-zinc-900 text-white font-mono text-[7px] tracking-widest uppercase">Active</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}


          {/* B. MY WISHLIST TAB */}
          {loungeTab === 'wishlist' && (
            <div className="space-y-6">
              <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 border-b border-gold-50 pb-2 mb-4 uppercase">
                Treasured Clothing Designs
              </h3>

              {wishlistProducts.length === 0 ? (
                <div className="text-center p-12 border border-dashed rounded text-zinc-400 text-xs font-light">
                  Your personal wishlist treasure is pristine. Bookmark products during inspections to load them here!
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 text-left">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="group relative flex flex-col justify-between bg-white p-3 rounded border border-gold-50 dark:bg-zinc-900 dark:border-zinc-800"
                    >
                      <div 
                        className="relative h-[220px] overflow-hidden rounded bg-zinc-50 cursor-pointer"
                        onClick={() => viewProductDetails(p.id)}
                      >
                        <img src={p.images[0]} className="h-full w-full object-cover" />
                        <button
                          id={`btn-lounge-wishlist-delete-${p.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(p.id);
                          }}
                          className="absolute top-2 right-2 rounded-full bg-white/85 p-1.5 text-zinc-400 hover:text-red-500 hover:scale-110"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 text-left">
                        <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest block">{p.category}</span>
                        <h4 
                          onClick={() => viewProductDetails(p.id)}
                          className="font-serif text-xs font-semibold hover:text-gold-600 transition cursor-pointer truncate mt-0.5"
                        >
                          {p.name}
                        </h4>
                        <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-zinc-50 dark:border-zinc-800">
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-50">₹{p.price.toLocaleString()}</span>
                          <button
                            id={`btn-lounge-wishlist-detail-${p.id}`}
                            onClick={() => viewProductDetails(p.id)}
                            className="text-[9px] font-bold text-gold-600 hover:underline uppercase tracking-widest"
                          >
                            Explore Cuttings
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}


          {/* C. MY ADDRESS BOOK TAB */}
          {loungeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2 mb-4 border-gold-50">
                <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 uppercase">
                  Sanctuaries (Weave Delivery Addresses)
                </h3>
                <button
                  id="btn-lounge-addresses-form-toggle"
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="rounded bg-zinc-900 hover:bg-gold-600 px-3 py-1.5 text-xs font-bold tracking-widest text-white uppercase transition"
                >
                  {showAddressForm ? 'Cancel Form' : 'Register Address'}
                </button>
              </div>

              {/* Address Form */}
              {showAddressForm && (
                <form 
                  onSubmit={handleAddAddress}
                  className="p-5 border rounded-lg border-gold-100 bg-white dark:bg-zinc-900 dark:border-zinc-805 shadow-sm space-y-4 max-w-xl animate-fade-in text-left"
                >
                  <h4 className="font-serif text-xs font-bold tracking-widest text-zinc-900 dark:text-gold-200 uppercase">Deliveries registry form</h4>
                  
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Receiver Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Address coordinates line 1 *</label>
                    <input
                      type="text"
                      required
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Address line 2</label>
                    <input
                      type="text"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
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
                        className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">State *</label>
                      <input
                        type="text"
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Zip Code *</label>
                      <input
                        type="text"
                        required
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold select-none">
                    <input
                      type="checkbox"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="accent-gold-500 h-4 w-4"
                    />
                    Flag as my default delivery coordinates
                  </label>

                  <button
                    id="btn-addresses-addresses-submit"
                    type="submit"
                    className="rounded bg-zinc-900 px-5 py-2 text-xs font-bold text-white uppercase tracking-wider hover:bg-gold-600 transition"
                  >
                    Enroll Coordinates
                  </button>
                </form>
              )}

              {/* Display existing ones */}
              {currentUser.addresses.length === 0 ? (
                <div className="text-center p-12 border border-dashed rounded text-zinc-400 text-xs font-light">
                  No addresses registered yet. Add coordinates to expedite checkout during bag completions!
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-left">
                  {currentUser.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-5 border rounded-md border-gold-100 bg-white dark:bg-zinc-900 dark:border-zinc-805 space-y-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-serif font-bold text-sm text-rose-950 dark:text-zinc-100">{addr.fullName}</p>
                          {addr.isDefault && (
                            <span className="text-[8px] bg-gold-600 font-mono text-white rounded px-2 py-0.5 ml-0 uppercase block w-max mt-1 tracking-wider">
                              Default Deliveries Destination
                            </span>
                          )}
                        </div>

                        <button
                          id={`btn-addresses-delete-address-${addr.id}`}
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="text-zinc-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-xs text-zinc-650 space-y-0.5 dark:text-zinc-300">
                        <p>{addr.addressLine1}</p>
                        {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                        <p>{addr.city}, {addr.state} - {addr.zipCode}</p>
                        <p className="text-zinc-400 text-[10px] pt-1">Cell: {addr.phone}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}


          {/* D. PATRON PROFILE TAB */}
          {loungeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 border-b border-gold-50 pb-2 mb-4 uppercase">
                Patron Memoir Card
              </h3>

              <div className="max-w-md bg-gradient-to-tr from-[#141a22] to-[#24303e] rounded-lg p-6 text-white text-left shadow-lg border border-gold-900/50 space-y-6 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 translate-y-6 translate-x-6 text-zinc-800 font-serif font-bold text-5xl opacity-20 pointer-events-none uppercase">
                  KARUVATI
                </div>
                
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-serif text-lg tracking-widest font-bold text-stone-100 uppercase">KARUVATI FASHIONS</h4>
                    <span className="text-[8px] font-sans text-gold-500 tracking-[0.2em] font-semibold uppercase">ELITE PATRON LEDGER</span>
                  </div>
                  <User className="h-8 w-8 text-gold-500" />
                </div>

                <div className="space-y-1">
                  <p className="text-[9px] text-zinc-400 font-sans uppercase tracking-widest">Patron Profile Name</p>
                  <p className="text-md font-serif tracking-wide text-gold-100 uppercase">{currentUser.name}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[9px] text-zinc-400 font-sans uppercase tracking-widest">Lounge Account Email</p>
                    <p className="text-xs font-mono text-stone-100">{currentUser.email}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-zinc-400 font-sans uppercase tracking-widest">Patron Rank</p>
                    <p className="text-xs font-sans text-gold-500 font-semibold tracking-wider font-bold uppercase">{currentUser.role === 'admin' ? 'Atelier Director' : 'Venerable Patron'}</p>
                  </div>
                </div>

                <p className="text-[8px] text-zinc-500 mt-2 font-mono">Registered coordinates index: {new Date(currentUser.createdAt).toLocaleString().split(',')[0]}</p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
