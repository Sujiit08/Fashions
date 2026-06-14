/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Heart, User, Sun, Moon, Menu, X, ShieldAlert, LogOut } from 'lucide-react';

export const Navigation: React.FC = () => {
  const { 
    activeTab, 
    setTab, 
    cart, 
    wishlist, 
    currentUser, 
    darkMode, 
    toggleDarkMode, 
    logOutUser 
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Boutique' },
    { id: 'cart', label: 'Bag' },
    { id: 'dashboard', label: 'My Lounge' }
  ] as const;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Mobile menu button */}
        <button
          id="btn-mobile-menu-toggle"
          type="button"
          className="rounded-md p-2 text-neutral-400 hover:bg-neutral-900 hover:text-amber-500 md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Brand Logo - Cinzel Serif */}
        <div 
          id="brand-logo"
          className="flex cursor-pointer flex-col items-center justify-center p-2"
          onClick={() => setTab('home')}
        >
          <span className="font-serif text-xl font-bold tracking-widest text-amber-500 sm:text-2xl lg:text-3xl">
            KARUVATI
          </span>
          <span className="mt-0.5 font-sans text-[9px] font-semibold tracking-[0.3em] text-neutral-400">
            FASHIONS
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden space-x-10 md:flex">
          {navItems.map((item) => (
            <button
              id={`nav-tab-${item.id}`}
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`relative font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-200 py-2 hover:text-amber-400 ${
                activeTab === item.id 
                  ? 'text-amber-500' 
                  : 'text-neutral-300'
              }`}
            >
              {item.label}
              {activeTab === item.id && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full bg-amber-500 rounded-full" />
              )}
            </button>
          ))}

          {/* Admin Tab (Shown only to administrators) */}
          {currentUser?.role === 'admin' && (
            <button
              id="nav-tab-admin"
              onClick={() => setTab('admin')}
              className={`relative flex items-center gap-1.5 font-sans text-xs font-semibold tracking-widest uppercase transition-all duration-200 py-2 hover:text-white ${
                activeTab === 'admin' 
                  ? 'text-amber-500' 
                  : 'text-neutral-400'
              }`}
            >
              <ShieldAlert className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
              Atelier Admin
              {activeTab === 'admin' && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full bg-amber-500 rounded-full" />
              )}
            </button>
          )}
        </nav>

        {/* Action Controls Icons */}
        <div className="flex items-center space-x-3 sm:space-x-5">
          {/* Theme Lever */}
          <button
            id="btn-theme-toggle"
            onClick={toggleDarkMode}
            className="rounded-full p-2 text-neutral-400 hover:bg-neutral-900 hover:text-amber-500 transition-all duration-200"
            title={darkMode ? 'Light Theme' : 'Imperial Night'}
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Wishlist triggers Lounge */}
          <button
            id="btn-navigation-wishlist"
            onClick={() => setTab('dashboard')}
            className="relative p-2 text-neutral-400 hover:bg-neutral-900 hover:text-amber-500 transition-all duration-200"
            title="Lounge Wishlist"
          >
            <Heart className={`h-5 w-5 ${wishlist.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart item Bag trigger */}
          <button
            id="btn-navigation-cart"
            onClick={() => setTab('cart')}
            className="relative p-2 text-neutral-400 hover:bg-neutral-900 hover:text-amber-500 transition-all duration-200"
            title="Shopping bag"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-neutral-950">
                {cartCount}
              </span>
            )}
          </button>

          {/* User Lounge Portal */}
          <div className="flex items-center gap-1 border-l border-neutral-800 pl-3">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <button
                  id="btn-nav-to-profile"
                  onClick={() => setTab('dashboard')}
                  className="hidden flex-col text-right sm:flex"
                >
                  <span className="text-[10px] font-bold text-neutral-205">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span className="text-[8px] font-semibold text-amber-500 font-sans tracking-wide uppercase">
                    {currentUser.role}
                  </span>
                </button>
                <button
                  id="btn-nav-logout"
                  onClick={logOutUser}
                  className="rounded-full p-2 text-neutral-400 hover:bg-rose-950/40 hover:text-rose-450"
                  title="Sign Out"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                id="btn-nav-login"
                onClick={() => setTab('dashboard')}
                className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-semibold tracking-widest text-white uppercase hover:bg-amber-500 hover:text-neutral-950 transition-all duration-300"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Lounge</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="border-t border-neutral-800 bg-neutral-950 px-4 py-4 md:hidden animate-fade-in">
          <div className="flex flex-col space-y-4">
            {navItems.map((item) => (
              <button
                id={`mobile-nav-${item.id}`}
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`py-2 text-left font-sans text-xs font-semibold tracking-widest uppercase cursor-pointer ${
                  activeTab === item.id 
                    ? 'text-amber-500' 
                    : 'text-neutral-300'
                }`}
              >
                {item.label}
              </button>
            ))}
            
            {currentUser?.role === 'admin' && (
              <button
                id="mobile-nav-admin"
                onClick={() => {
                  setTab('admin');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 py-2 text-left font-sans text-xs font-semibold tracking-widest uppercase cursor-pointer ${
                  activeTab === 'admin' 
                    ? 'text-amber-500' 
                    : 'text-neutral-400'
                }`}
              >
                <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
                Atelier Admin Panel
              </button>
            )}
            
            {currentUser && (
              <div className="border-t border-neutral-800 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">{currentUser.name}</p>
                    <p className="text-[10px] text-neutral-400 font-sans">{currentUser.email}</p>
                  </div>
                  <button
                    id="mobile-btn-logout"
                    onClick={() => {
                      logOutUser();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-1 rounded-md border border-rose-900/30 bg-rose-950/20 px-3 py-1.5 text-xs font-semibold text-rose-450 hover:bg-rose-900/40 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
