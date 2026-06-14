/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navigation } from './components/Navigation';
import { Home } from './components/Home';
import { Catalog } from './components/Catalog';
import { ProductDetail } from './components/ProductDetail';
import { Cart } from './components/Cart';
import { Checkout } from './components/Checkout';
import { Dashboard } from './components/Dashboard';
import { Admin } from './components/Admin';
import { Sparkles, CheckCircle, Info, X, ShoppingBag } from 'lucide-react';

const AppContent: React.FC = () => {
  const { 
    activeTab, 
    selectedProductId, 
    darkMode, 
    alert, 
    clearAlert, 
    cart, 
    currentUser,
    setTab
  } = useStore();

  // Local state to toggle between active checkout form and regular dashboard
  const [checkingOut, setCheckingOut] = useState(false);

  const handleOrderComplete = () => {
    setCheckingOut(false);
    setTab('dashboard');
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 bg-neutral-950 text-neutral-200`}>
      
      {/* Dynamic Security & Alert Center */}
      {alert && (
        <div className="fixed top-6 right-6 z-50 animate-scale-up text-left">
          <div className={`flex items-center gap-3 rounded-lg p-4 shadow-xl border ${
            alert.type === 'success' 
              ? 'bg-[#0f172a] border-emerald-500/30 text-emerald-400' 
              : alert.type === 'error' 
                ? 'bg-[#1c1917] border-rose-900/40 text-rose-400' 
                : 'bg-neutral-900 border-neutral-800 text-white'
          }`}>
            {alert.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0" />}
            {alert.type === 'error' && <X className="h-5 w-5 text-rose-500 flex-shrink-0" />}
            {alert.type === 'info' && <Info className="h-5 w-5 text-amber-500 flex-shrink-0" />}
            
            <p className="text-xs font-semibold pr-4 leading-relaxed font-sans">{alert.message}</p>
            
            <button
              id="btn-alert-close"
              onClick={clearAlert}
              className="text-neutral-500 hover:text-neutral-200 p-0.5 rounded-full hover:bg-white/5"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Frame */}
      <Navigation />

      {/* Persistent Checkout Banner */}
      {cart.length > 0 && currentUser && activeTab === 'dashboard' && !checkingOut && (
        <div className="bg-neutral-900 border-y border-neutral-800 py-3 text-center">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-amber-500 text-xs tracking-wide font-medium">
              <Sparkles className="h-4 w-4 text-amber-500" />
              You have {cart.reduce((s, i) => s + i.quantity, 0)} handloom designs waiting in your Shopping Bag.
            </span>
            <button
              id="btn-banner-checkout-trigger"
              onClick={() => setCheckingOut(true)}
              className="rounded bg-amber-500 hover:bg-amber-600 px-4 py-1.5 text-[10px] font-bold tracking-widest text-neutral-950 uppercase transition"
            >
              Secure Order Checkout
            </button>
          </div>
        </div>
      )}

      {/* Primary Page Layout Dispatcher */}
      <main className="py-8">
        {(() => {
          // If explicitly checking out (and authenticated with items)
          if (checkingOut && currentUser && cart.length > 0 && activeTab === 'dashboard') {
            return <Checkout onOrderComplete={handleOrderComplete} />;
          }

          switch (activeTab) {
            case 'home':
              return <Home />;
            
            case 'shop':
              // If selectedProductId exists, detail page holds highest precedent
              if (selectedProductId) {
                return <ProductDetail />;
              }
              return <Catalog />;

            case 'cart':
              return <Cart />;

            case 'dashboard':
              return <Dashboard />;

            case 'admin':
              return <Admin />;

            default:
              return <Home />;
          }
        })()}
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-12 text-center text-xs text-neutral-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <h3 className="font-serif text-sm tracking-[0.4em] text-amber-500 font-bold uppercase">
            KARUVATI FASHIONS
          </h3>
          <p className="max-w-md mx-auto leading-relaxed text-[11px] font-light text-neutral-400">
            Every thread of Karuvati is laced with generations of weaver heritage, crafted in modern style silhouettes. Thank you for supporting global sustainable weaver communities.
          </p>
          <div className="mx-auto h-[1px] w-12 bg-amber-500/50" />
          <p className="text-[10px] text-neutral-500">&copy; {new Date().getFullYear()} Karuvati Fashions. Crafted for Discerning Clientele.</p>
        </div>
      </footer>

    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
