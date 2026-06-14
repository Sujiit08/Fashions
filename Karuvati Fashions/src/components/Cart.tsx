/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, ArrowRight, Trash2, Tag, Percent, X, RefreshCw } from 'lucide-react';

export const Cart: React.FC = () => {
  const { 
    cart, 
    updateCartQty, 
    removeFromCart, 
    setTab, 
    applyCoupon, 
    removeCoupon, 
    activeCoupon, 
    showAlert 
  } = useStore();

  const [couponField, setCouponField] = useState('');

  const cartTotal = cart.reduce((acc, itm) => acc + (itm.product.price * itm.quantity), 0);
  const itemsCount = cart.reduce((acc, itm) => acc + itm.quantity, 0);

  // Apply Coupon Calculations
  let discountAmount = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === 'percentage') {
      discountAmount = cartTotal * (activeCoupon.value / 100);
    } else {
      discountAmount = activeCoupon.value;
    }
  }

  const handleCouponApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponField.trim()) return;
    const success = applyCoupon(couponField);
    if (success) {
      setCouponField('');
    }
  };

  const finalSum = Math.max(0, cartTotal - discountAmount);

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center space-y-4">
        <div className="mx-auto h-16 w-16 items-center justify-center rounded-full bg-gold-50 flex text-gold-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="font-serif text-xl font-light tracking-widest text-zinc-900 uppercase dark:text-zinc-50">
          Your Collection Bag is Empty
        </h2>
        <p className="text-xs text-zinc-400 max-w-xs mx-auto">
          Explore our premier looms, custom kurtas, and traditional hand-woven silks to find your perfect fit.
        </p>
        <button
          id="btn-empty-bag-to-shop"
          onClick={() => setTab('shop')}
          className="rounded bg-zinc-900 px-6 py-2.5 text-xs font-semibold tracking-widest text-white uppercase hover:bg-gold-600 transition"
        >
          Explore Catalog Lounge
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 text-left">
      
      {/* Title */}
      <div className="text-left space-y-1 mb-8">
        <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-gold-600 font-sans block">YOUR BOUTIQUE SELECTIONS</span>
        <h1 className="font-serif text-3xl font-light tracking-wide text-zinc-900 dark:text-zinc-50 uppercase">
          SHOPPING COLLECTION BAG ({itemsCount})
        </h1>
        <div className="h-0.5 w-16 bg-gold-500 mt-1" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* LEFT COLUMN: LIST OF APPAREL IN BAG (8/12) */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item, index) => (
            <div
              key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
              className="flex gap-4 p-4 rounded-md border border-gold-50 bg-white hover:border-gold-500/20 shadow-xs transition-all dark:bg-zinc-900 dark:border-zinc-805"
            >
              {/* Product Sibling image */}
              <div 
                className="h-24 w-20 overflow-hidden rounded bg-zinc-50 flex-shrink-0 cursor-pointer"
                onClick={() => {
                  setTab('shop');
                  // Trigger view details directly (the ID is stored in selectedProductId state)
                  showAlert('info', `Redirecting to ${item.product.name}`);
                  setTimeout(() => {
                    window.location.reload(); // Fallback trigger
                  }, 100);
                }}
              >
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="h-full w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Central description */}
              <div className="flex-1 flex flex-col justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-serif text-sm font-semibold tracking-wide text-zinc-900 dark:text-zinc-50">
                      {item.product.name}
                    </h3>
                    <button
                      id={`btn-cart-delete-item-${index}`}
                      onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                      className="text-zinc-400 hover:text-red-500 p-1"
                      title="Remove product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-[10px] text-zinc-405 font-medium tracking-wide uppercase">
                    Category: {item.product.category}
                  </p>
                  
                  {/* Selected traits tags */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="text-[9px] font-bold text-gold-700 bg-gold-50 pixel-b font-mono rounded px-1.5 py-0.5 uppercase tracking-wider dark:bg-zinc-800">
                      Size: {item.selectedSize}
                    </span>
                    <span 
                      className="inline-flex items-center gap-1 text-[9px] font-bold text-zinc-700 bg-zinc-150 rounded px-1.5 py-0.5 uppercase tracking-wider dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      Color: 
                      <span 
                        className="h-2 w-2 rounded-full border border-black/10 inline-block" 
                        style={{ backgroundColor: item.selectedColor }}
                      />
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  {/* Quantity manager */}
                  <div className="flex items-center gap-2 border border-zinc-100 rounded bg-zinc-50 px-2 py-1 dark:border-zinc-800 dark:bg-zinc-850">
                    <button
                      id={`btn-cart-qty-minus-${index}`}
                      onClick={() => updateCartQty(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                      className="text-zinc-500 hover:text-zinc-800 font-bold px-1.5"
                    >
                      -
                    </button>
                    <span className="font-mono text-xs font-bold leading-none">{item.quantity}</span>
                    <button
                      id={`btn-cart-qty-plus-${index}`}
                      onClick={() => updateCartQty(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                      className="text-zinc-500 hover:text-zinc-800 font-bold px-1.5"
                    >
                      +
                    </button>
                  </div>

                  {/* Calculations price */}
                  <span className="font-serif text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                    ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {/* Prompt rewards hint */}
          <div className="rounded border border-dashed border-gold-500 bg-gold-50/10 p-4 text-[11px] text-gold-600 font-sans tracking-wide">
            💡 Pro-Tip: Enter coupon code <strong className="font-mono text-xs bg-gold-100 dark:bg-zinc-800 text-gold-900 px-1 py-0.5 rounded">FESTIVE25</strong> to enjoy 25% off wedding and luxury bridal wear collections! (Valid on spends over ₹3,000)
          </div>
        </div>


        {/* RIGHT COLUMN: COSTING DETAILS & PROMO (4/12) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Order Summary box */}
          <div className="bg-white p-6 rounded-md border border-gold-100/50 text-left space-y-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
            <h3 className="font-serif text-sm font-semibold tracking-widest text-zinc-900 dark:text-gold-200 border-b border-gold-50 pb-3 uppercase dark:border-zinc-850">
              Bag Invoice Balance
            </h3>

            {/* Calculations items */}
            <div className="space-y-3.5 text-xs text-zinc-600 dark:text-zinc-350">
              <div className="flex items-center justify-between">
                <span>Sub-total ({itemsCount} items)</span>
                <span className="font-mono">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              
              {/* If active coupon discount */}
              {activeCoupon && (
                <div className="flex items-center justify-between text-gold-600 font-semibold bg-gold-50/50 p-2.5 rounded dark:bg-zinc-800/40">
                  <span className="flex items-center gap-1.5">
                    <Percent className="h-4 w-4" /> Code {activeCoupon.code} ({activeCoupon.value}{activeCoupon.discountType === 'percentage' ? '%' : '₹'} off)
                  </span>
                  <span className="font-mono flex items-center gap-1">
                    -₹{Math.round(discountAmount).toLocaleString('en-IN')}
                    <button 
                      id="btn-remove-coupon"
                      onClick={removeCoupon} 
                      className="text-zinc-400 hover:text-red-500 ml-1.5"
                    >
                      <X className="h-3.5 w-3.5 border rounded-full bg-zinc-200 text-zinc-650" />
                    </button>
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span>Delivery Logistics</span>
                <span className="text-gold-600 font-sans font-bold tracking-wide uppercase">Free Shipping</span>
              </div>
              
              <div className="mx-auto h-[1px] bg-gold-100 dark:bg-zinc-800 my-4" />
              
              <div className="flex items-baseline justify-between font-serif text-md text-zinc-901 dark:text-zinc-50 font-semibold">
                <span>Grand Total</span>
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  ₹{Math.round(finalSum).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Coupon Entry Form */}
            {!activeCoupon && (
              <form onSubmit={handleCouponApply} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code (FESTIVE25)"
                  value={couponField}
                  onChange={(e) => setCouponField(e.target.value)}
                  className="flex-1 rounded border border-zinc-200 px-3 py-2 text-xs focus:outline-none focus:border-gold-500 uppercase font-mono dark:bg-zinc-801 dark:border-zinc-800"
                />
                <button
                  id="btn-apply-coupon"
                  type="submit"
                  className="rounded bg-zinc-900 px-4 py-2 text-[10px] font-bold tracking-widest text-white uppercase hover:bg-gold-600 transition"
                >
                  Apply
                </button>
              </form>
            )}

            {/* Main CTA */}
            <button
              id="btn-goto-checkout"
              onClick={() => setTab('dashboard')} // Will prompt login, and if logged in we can trigger Checkout!
              // Wait, let's look at the flow: inside our main parent controller, if logged in, we render checkout, else login overlay.
              className="w-full group flex items-center justify-center gap-2 rounded bg-zinc-901 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-gold-600 transition duration-300 dark:bg-gold-500 dark:hover:bg-gold-600"
            >
              Proceed to checkout <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
