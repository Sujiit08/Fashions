/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, Order, UserProfile } from '../types';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  DollarSign, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  Truck, 
  Settings, 
  ShieldCheck, 
  X, 
  Image,
  RefreshCw
} from 'lucide-react';

export const Admin: React.FC = () => {
  const { 
    products, 
    allOrders, 
    addNewProduct, 
    updateProductDetails, 
    removeProductItem, 
    updateOrderStatusState,
    showAlert 
  } = useStore();

  // Selected sub tab
  const [adminSection, setAdminSection] = useState<'analytics' | 'products' | 'orders' | 'users'>('analytics');

  // Product editor modal states
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCategory, setProdCategory] = useState('Traditional Wear');
  const [prodPrice, setProdPrice] = useState<number>(2000);
  const [prodOriginalPrice, setProdOriginalPrice] = useState<number>(3000);
  const [prodImage, setProdImage] = useState('');
  const [prodStock, setProdStock] = useState<number>(10);
  const [prodSizes, setProdSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [prodColors, setProdColors] = useState<string[]>(['#1a1a1a', '#c5a880']);

  // Fetch users list
  const usersList: UserProfile[] = useMemo(() => {
    // Collect from local users database
    const raw = localStorage.getItem('store_users');
    return raw ? JSON.parse(raw) : [];
  }, [adminSection]);

  // Derived dashboard analytics values
  const totalRevenue = useMemo(() => {
    return allOrders
      .filter(o => o.paymentStatus === 'completed')
      .reduce((sum, o) => sum + o.totalAmount, 0);
  }, [allOrders]);

  const categoryShare = useMemo(() => {
    const counts: { [cat: string]: number } = {};
    products.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [products]);

  // Form helper resetters
  const resetFormFields = () => {
    setProdName('');
    setProdDesc('');
    setProdCategory('Traditional Wear');
    setProdPrice(2000);
    setProdOriginalPrice(3000);
    setProdImage('');
    setProdStock(10);
    setProdSizes(['S', 'M', 'L', 'XL']);
    setProdColors(['#1a1a1a', '#c5a880']);
    setEditingProduct(null);
  };

  const handleEditTrigger = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdDesc(prod.description);
    setProdCategory(prod.category);
    setProdPrice(prod.price);
    setProdOriginalPrice(prod.originalPrice);
    setProdImage(prod.images[0]);
    setProdStock(prod.stock);
    setProdSizes(prod.sizes);
    setProdColors(prod.colors);
    setShowProductForm(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodDesc || !prodImage) {
      showAlert('error', 'Please fill all core product details.');
      return;
    }

    const imgArray = [prodImage.trim()];
    const newProduct: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: prodName.trim(),
      description: prodDesc.trim(),
      category: prodCategory,
      price: Number(prodPrice),
      originalPrice: Number(prodOriginalPrice),
      images: imgArray,
      sizes: prodSizes,
      colors: prodColors,
      rating: editingProduct ? editingProduct.rating : 4.5,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 0,
      reviews: editingProduct ? editingProduct.reviews : [],
      isNewArrival: editingProduct ? editingProduct.isNewArrival : true,
      isFeatured: editingProduct ? editingProduct.isFeatured : false,
      stock: Number(prodStock),
      createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString()
    };

    if (editingProduct) {
      await updateProductDetails(newProduct);
    } else {
      await addNewProduct(newProduct);
    }

    resetFormFields();
    setShowProductForm(false);
  };

  const handlePromoteUser = (userId: string) => {
    // Quick role toggle
    const raw = localStorage.getItem('store_users');
    if (!raw) return;
    const list: UserProfile[] = JSON.parse(raw);
    const idx = list.findIndex(u => u.uid === userId);
    if (idx !== -1) {
      list[idx].role = list[idx].role === 'admin' ? 'customer' : 'admin';
      localStorage.setItem('store_users', JSON.stringify(list));
      showAlert('success', `Patron role updated successfully to: ${list[idx].role.toUpperCase()}.`);
    }
  };


  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 text-left">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-neutral-800 pb-6 mb-8 gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-amber-500 block">INTERNAL AFFAIRS TERMINAL</span>
          <h1 className="font-serif text-3xl font-light tracking-wide text-white uppercase animate-fade-in">
            ATELIER ADMIN CONSOLE
          </h1>
          <p className="text-xs text-neutral-400">Preside over inventory drapes, change tracking states, and review financials.</p>
        </div>

        <div className="flex gap-2">
          {['analytics', 'products', 'orders', 'users'].map((sec) => (
            <button
              id={`btn-admin-nav-${sec}`}
              key={sec}
              onClick={() => setAdminSection(sec as any)}
              className={`px-3 py-1.5 text-xs font-bold tracking-widest uppercase border rounded transition-all cursor-pointer ${
                adminSection === sec 
                  ? 'bg-amber-500 border-amber-500 text-neutral-950' 
                  : 'bg-transparent border-neutral-805 text-neutral-405 hover:text-white hover:border-neutral-700'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>


      {/* SECTION CONTENT SWITCHCASE */}

      {/* A. GENERAL ANALYTICS AREA (Pure SVG Charts) */}
      {adminSection === 'analytics' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Card stats summaries */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
            <div className="bg-neutral-900 p-5 rounded-md border border-neutral-805 flex items-center gap-4 shadow-md">
              <div className="h-10 w-10 text-amber-500 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none mb-1">Total Revenue</p>
                <p className="font-serif text-lg font-bold text-white">₹{totalRevenue.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-neutral-900 p-5 rounded-md border border-neutral-805 flex items-center gap-4 shadow-md">
              <div className="h-10 w-10 text-amber-500 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none mb-1">Total Orders</p>
                <p className="font-serif text-lg font-bold text-white">{allOrders.length}</p>
              </div>
            </div>

            <div className="bg-neutral-900 p-5 rounded-md border border-neutral-850 flex items-center gap-4 shadow-md">
              <div className="h-10 w-10 text-amber-500 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none mb-1">Designs in Catalog</p>
                <p className="font-serif text-lg font-bold text-white">{products.length}</p>
              </div>
            </div>

            <div className="bg-neutral-900 p-5 rounded-md border border-neutral-850 flex items-center gap-4 shadow-md">
              <div className="h-10 w-10 text-amber-500 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider leading-none mb-1">Registered users</p>
                <p className="font-serif text-lg font-bold text-white">{usersList.length}</p>
              </div>
            </div>
          </div>

          {/* Visual SVGs */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            
            {/* Sales performance trend (Pure SVG Chart) */}
            <div className="bg-neutral-900 p-6 rounded-md border border-neutral-805 text-left space-y-4 shadow-md">
              <h3 className="font-serif text-xs font-bold tracking-widest text-amber-500 uppercase">Sales Performance Trend (Weekly)</h3>
              
              <div className="h-64 w-full">
                <svg className="h-full w-full" viewBox="0 0 500 200">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="#1f1f1f" strokeDasharray="4 4" />
                  <line x1="40" y1="70" x2="480" y2="70" stroke="#1f1f1f" strokeDasharray="4 4" />
                  <line x1="40" y1="120" x2="480" y2="120" stroke="#1f1f1f" strokeDasharray="4 4" />
                  <line x1="40" y1="170" x2="480" y2="170" stroke="#333333" />

                  {/* SVG Area spline */}
                  <path
                    d="M 40,170 C 110,130 180,140 250,80 C 320,85 390,30 480,10 L 480,170 Z"
                    fill="url(#grad-rev-svg)"
                    opacity="0.1"
                  />
                  {/* SVG Linear spline */}
                  <path
                    d="M 40,170 C 110,130 180,140 250,80 C 320,85 390,30 480,10"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Bullet Coordinates points */}
                  <circle cx="40" cy="170" r="4.5" fill="#f59e0b" />
                  <circle cx="110" cy="130" r="4.5" fill="#f59e0b" />
                  <circle cx="215" cy="115" r="4.5" fill="#f59e0b" />
                  <circle cx="290" cy="83" r="4.5" fill="#f59e0b" />
                  <circle cx="390" cy="30" r="4.5" fill="#f59e0b" />
                  <circle cx="480" cy="10" r="4.5" fill="#111" stroke="#f59e0b" strokeWidth="2" />

                  {/* SVG Grad Defs */}
                  <defs>
                    <linearGradient id="grad-rev-svg" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#0a0a0a" />
                    </linearGradient>
                  </defs>

                  {/* Timestamps */}
                  <text x="40" y="190" fontSize="8" fill="#525252" textAnchor="middle">Mon</text>
                  <text x="110" y="190" fontSize="8" fill="#525252" textAnchor="middle">Tue</text>
                  <text x="180" y="190" fontSize="8" fill="#525252" textAnchor="middle">Wed</text>
                  <text x="250" y="190" fontSize="8" fill="#525252" textAnchor="middle">Thu</text>
                  <text x="320" y="190" fontSize="8" fill="#525252" textAnchor="middle">Fri</text>
                  <text x="390" y="190" fontSize="8" fill="#525252" textAnchor="middle">Sat</text>
                  <text x="480" y="190" fontSize="8" fill="#525252" textAnchor="right">Sun</text>
                </svg>
              </div>
            </div>

            {/* Popular Catalog category split bar nodes */}
            <div className="bg-neutral-900 p-6 rounded-md border border-neutral-805 text-left space-y-4 shadow-md">
              <h3 className="font-serif text-xs font-bold tracking-widest text-amber-500 uppercase">Aesthetic category shares</h3>
              
              <div className="space-y-4 pt-2">
                {categoryShare.map((entry, index) => {
                  const maxCount = Math.max(...categoryShare.map(e => e.count), 1);
                  const percentage = (entry.count / maxCount) * 100;
                  return (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-sans font-semibold text-neutral-200">{entry.name}</span>
                        <span className="font-mono text-neutral-405">{entry.count} lines</span>
                      </div>
                      <div className="h-2 w-full rounded bg-neutral-950 border border-neutral-850 overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 rounded"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      )}


      {/* B. MANAGE PRODUCTS CRUDS */}
      {adminSection === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 uppercase">Atelier Inventory Lineups</h3>
            <button
              id="btn-admin-add-product"
              onClick={() => {
                resetFormFields();
                setShowProductForm(true);
              }}
              className="flex items-center gap-1 bg-zinc-901 hover:bg-gold-600 px-3 py-2 rounded text-xs font-bold tracking-widest text-white uppercase transition"
            >
              <Plus className="h-4.5 w-4.5" /> Tailor New Design
            </button>
          </div>

          {/* Form Create / Edit product modal */}
          {showProductForm && (
            <form 
              onSubmit={handleProductSubmit}
              className="p-5 border rounded-lg border-gold-100 bg-white dark:bg-zinc-900 dark:border-zinc-805 shadow-md space-y-4 animate-fade-in text-left"
            >
              <div className="flex items-center justify-between border-b pb-1 dark:border-zinc-800">
                <h4 className="font-serif text-xs font-bold tracking-widest text-zinc-900 dark:text-gold-200 uppercase">
                  {editingProduct ? `Edit ${editingProduct.name}` : 'Blueprint New Outer garment'}
                </h4>
                <button 
                  id="btn-close-prod-form"
                  onClick={() => setShowProductForm(false)} 
                  className="text-zinc-400 hover:text-red-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Loom Category *</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-250 border-zinc-200"
                  >
                    <option value="Traditional Wear">Traditional Silk Wear</option>
                    <option value="Anarkalis & Gowns">Anarkalis & Cocktail Gowns</option>
                    <option value="Lehengas & Bridal">Lehengas & Bridal Wear</option>
                    <option value="Kurtas & Tunics">Kurtas & Tunics</option>
                    <option value="Men's Ethnic">Men's Premium Ethnic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Store Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Original Price (Strikeoff ₹)</label>
                  <input
                    type="number"
                    value={prodOriginalPrice}
                    onChange={(e) => setProdOriginalPrice(Number(e.target.value))}
                    className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Active Loom Stock *</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(Number(e.target.value))}
                    className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Unsplash Product Photo Link *</label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-500 uppercase mb-1">Weave & Thread Characteristics description *</label>
                <textarea
                  rows={4}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full border rounded p-2 text-xs focus:outline-none focus:border-gold-500 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-50 border-zinc-205"
                />
              </div>

              <div className="flex gap-4">
                <button
                  id="btn-admin-prod-submit"
                  type="submit"
                  className="rounded bg-zinc-900 hover:bg-gold-600 p-2 px-6 text-xs font-bold text-white uppercase tracking-wider transition"
                >
                  {editingProduct ? 'Finalize Cuts' : 'Incorporate Catalog'}
                </button>
                <button
                  id="btn-admin-prod-clear"
                  type="button"
                  onClick={resetFormFields}
                  className="border rounded p-2 px-4 text-xs font-bold text-zinc-500 uppercase hover:bg-zinc-50"
                >
                  Clear Fields
                </button>
              </div>
            </form>
          )}

          {/* Table display */}
          <div className="overflow-x-auto rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm text-left">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-zinc-200 text-[10px] font-bold text-zinc-500 uppercase tracking-wider dark:bg-zinc-950 dark:border-zinc-805">
                  <th className="py-3 px-4">Garment Shape</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Remaining Inventory</th>
                  <th className="py-3 px-4">Rating Index</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 text-xs dark:divide-zinc-800">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gold-50/10 transition">
                    <td className="py-3 px-4 flex items-center gap-3">
                      <div className="h-10 w-8 overflow-hidden rounded bg-slate-50 flex-shrink-0">
                        <img src={p.images[0]} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <p className="font-serif font-bold text-zinc-950 dark:text-zinc-100">{p.name}</p>
                        <p className="text-[10px] text-zinc-400 capitalize">{p.category}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-zinc-900 dark:text-zinc-50">₹{p.price.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      {p.stock <= 0 ? (
                        <span className="text-[9px] bg-red-100 text-red-700 font-bold tracking-widest uppercase rounded px-2 py-0.5">Sold Out</span>
                      ) : p.stock <= 5 ? (
                        <span className="text-[10px] text-yellow-600 font-bold font-sans">⚠️ Only {p.stock} left</span>
                      ) : (
                        <span className="text-zinc-650 dark:text-zinc-350">{p.stock} units stocked</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-sans font-semibold">★ {p.rating} / 5 ({p.reviewsCount})</td>
                    <td className="py-3 px-4 text-right flex justify-end gap-1.5 h-16 items-center">
                      <button
                        id={`btn-admin-inventory-edit-${p.id}`}
                        onClick={() => handleEditTrigger(p)}
                        className="rounded hover:bg-gold-50 p-1.5 text-gold-600"
                        title="Edit design specifications"
                      >
                        <Edit3 className="h-4.5 w-4.5" />
                      </button>
                      <button
                        id={`btn-admin-inventory-delete-${p.id}`}
                        onClick={() => removeProductItem(p.id)}
                        className="rounded hover:bg-rose-50 p-1.5 text-zinc-400 hover:text-red-500"
                        title="Prune garment from store"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* C. MANAGE CUSTOMER ORDERS */}
      {adminSection === 'orders' && (
        <div className="space-y-6">
          <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 border-b border-gold-50 pb-2 mb-4 uppercase">
            Atelier Checkout Transactions
          </h3>

          <div className="overflow-x-auto rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm text-left">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-zinc-200 text-[10px] font-bold text-zinc-500 uppercase tracking-wider dark:bg-zinc-950 dark:border-zinc-805">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4">Date Placed</th>
                  <th className="py-3 px-4">Balance Paid</th>
                  <th className="py-3 px-4">Shipping Status</th>
                  <th className="py-3 px-4 text-right">Transition Tracking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 text-xs dark:divide-zinc-800">
                {allOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gold-50/10 transition">
                    <td className="py-3 px-4 font-mono font-bold text-gold-600">{o.id}</td>
                    <td className="py-3 px-4 scale-95">
                      <p className="font-bold">{o.customerName}</p>
                      <p className="text-[10px] text-zinc-400 font-mono">{o.customerEmail}</p>
                    </td>
                    <td className="py-3 px-4 text-zinc-400">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4 font-serif font-bold text-zinc-950 dark:text-zinc-50">₹{o.totalAmount.toLocaleString()}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {o.trackingStatus === 'pending' && <span className="text-[9px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded uppercase font-bold tracking-widest">Pending details</span>}
                      {o.trackingStatus === 'processing' && <span className="text-[9px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded uppercase font-bold tracking-widest">Processing loom</span>}
                      {o.trackingStatus === 'shipped' && <span className="text-[9px] bg-sky-100 text-sky-800 px-2 py-0.5 rounded uppercase font-bold tracking-widest">Shipped out</span>}
                      {o.trackingStatus === 'delivered' && <span className="text-[9px] bg-green-100 text-green-800 px-2 py-0.5 rounded uppercase font-bold tracking-widest">Delivered secure</span>}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1 flex justify-end h-14 items-center">
                      <button
                        id={`btn-admin-order-proc-${o.id}`}
                        onClick={() => updateOrderStatusState(o.id, 'processing')}
                        disabled={o.trackingStatus === 'processing'}
                        className="border border-indigo-200 text-indigo-600 hover:bg-indigo-50 px-2 py-1 text-[10px] font-bold rounded uppercase disable-style tracking-wider"
                      >
                        Weave
                      </button>
                      <button
                        id={`btn-admin-order-ship-${o.id}`}
                        onClick={() => updateOrderStatusState(o.id, 'shipped')}
                        disabled={o.trackingStatus === 'shipped'}
                        className="border border-sky-200 text-sky-600 hover:bg-sky-50 px-2 py-1 text-[10px] font-bold rounded uppercase disable-style tracking-wider"
                      >
                        Courier
                      </button>
                      <button
                        id={`btn-admin-order-deliv-${o.id}`}
                        onClick={() => updateOrderStatusState(o.id, 'delivered')}
                        disabled={o.trackingStatus === 'delivered'}
                        className="border border-green-200 text-green-600 hover:bg-green-50 px-2 py-1 text-[10px] font-bold rounded uppercase disable-style tracking-wider"
                      >
                        Arrived
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* D. PATRON PRIVILEGES MANAGER */}
      {adminSection === 'users' && (
        <div className="space-y-6">
          <h3 className="font-serif text-lg font-light tracking-wide text-zinc-950 dark:text-zinc-50 border-b border-gold-50 pb-2 mb-4 uppercase">
            Patron Ledger Management
          </h3>

          <div className="overflow-x-auto rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm text-left">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-zinc-200 text-[10px] font-bold text-zinc-500 uppercase tracking-wider dark:bg-zinc-950 dark:border-zinc-805">
                  <th className="py-3 px-4">Patron Name</th>
                  <th className="py-3 px-4">Email Coordinates</th>
                  <th className="py-3 px-4">Active Addresses</th>
                  <th className="py-3 px-4">Role Privileges Rank</th>
                  <th className="py-3 px-4 text-right">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 text-xs dark:divide-zinc-800">
                {usersList.map((usr) => (
                  <tr key={usr.uid} className="hover:bg-gold-50/10 transition">
                    <td className="py-3 px-4 font-serif font-bold text-rose-950 dark:text-zinc-100">{usr.name}</td>
                    <td className="py-3 px-4 font-mono text-zinc-400">{usr.email}</td>
                    <td className="py-3 px-4">{usr.addresses?.length || 0} delivery points</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {usr.role === 'admin' ? (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-gold-600 tracking-wider uppercase bg-gold-50 px-2 py-0.5 rounded w-max dark:bg-zinc-820"><ShieldCheck className="h-4 w-4 text-gold-500" /> Executive Board</span>
                      ) : (
                        <span className="text-[9px] font-bold text-zinc-500 tracking-wider uppercase bg-zinc-100 px-2 py-0.5 rounded w-max dark:bg-zinc-800 dark:text-zinc-400">Patron Client</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {usr.email !== 'kvs.sujit@gmail.com' ? (
                        <button
                          id={`btn-admin-promote-user-${usr.uid}`}
                          onClick={() => handlePromoteUser(usr.uid)}
                          className="text-[10px] font-bold tracking-widest text-[#a88a47] hover:underline uppercase whitespace-nowrap flex items-center justify-end gap-1.5"
                        >
                          <Settings className="h-3.5 w-3.5" /> Toggle Rank Role
                        </button>
                      ) : (
                        <span className="text-[10px] text-zinc-400 uppercase font-mono">Immutable System Master</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
