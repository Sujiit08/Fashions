/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, UserProfile, CartItem, Order, Address, Coupon, OrderItem } from '../types';
import { AppStore, testFirestoreConnection } from '../services/store';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

interface StoreContextType {
  products: Product[];
  categories: string[];
  cart: CartItem[];
  wishlist: string[];
  currentUser: UserProfile | null;
  orders: Order[];
  allOrders: Order[]; // For admin
  activeTab: 'home' | 'shop' | 'cart' | 'dashboard' | 'admin';
  selectedProductId: string | null;
  searchQuery: string;
  selectedCategory: string;
  darkMode: boolean;
  activeCoupon: Coupon | null;
  alert: { type: 'success' | 'error' | 'info'; message: string } | null;
  
  // Tab/Navigation Controls
  setTab: (tab: 'home' | 'shop' | 'cart' | 'dashboard' | 'admin') => void;
  viewProductDetails: (productId: string) => void;
  setSearch: (query: string) => void;
  setCategory: (category: string) => void;
  toggleDarkMode: () => void;
  showAlert: (type: 'success' | 'error' | 'info', message: string) => void;
  clearAlert: () => void;

  // Cart Operations
  addToCart: (product: Product, size: string, color: string, qty?: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateCartQty: (productId: string, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Wishlist Operations
  toggleWishlist: (productId: string) => void;

  // Checkout Operations
  checkout: (address: Omit<Address, 'id' | 'isDefault'>, paymentMethod: Order['paymentMethod']) => Promise<Order>;

  // Auth Operations
  signUpUser: (name: string, email: string, role?: 'customer' | 'admin') => Promise<void>;
  logInUser: (email: string) => Promise<void>;
  logOutUser: () => Promise<void>;
  updateUserAddresses: (addresses: Address[]) => Promise<void>;

  // Admin Actions
  addNewProduct: (product: Product) => Promise<void>;
  updateProductDetails: (product: Product) => Promise<void>;
  removeProductItem: (id: string) => Promise<void>;
  updateOrderStatusState: (id: string, status: Order['trackingStatus']) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return context;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // UI and general states
  const [activeTab, setActiveTabState] = useState<'home' | 'shop' | 'cart' | 'dashboard' | 'admin'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('karuvati_dark');
    return saved === null ? true : saved === 'true';
  });
  const [alert, setAlertState] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Business entities
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    return JSON.parse(localStorage.getItem('karuvati_cart') || '[]');
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('karuvati_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]); // Admin view
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);

  // Load and pre-seed catalog
  useEffect(() => {
    const loadCatalog = async () => {
      // Test firestore connection on initial boot
      await testFirestoreConnection();
      // Pre-add to Firebase Firestore if online
      await AppStore.syncWithFirebase();
      const items = await AppStore.fetchProducts();
      setProducts(items);
    };
    loadCatalog();
  }, []);

  // Sync Firebase Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Authenticated
        const profile = await AppStore.fetchUserProfile(firebaseUser.uid);
        if (profile) {
          setCurrentUser(profile);
          localStorage.setItem('karuvati_user', JSON.stringify(profile));
        } else {
          // Auto-migrate user if not found in Database
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || 'customer@gmail.com',
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Premium Patron',
            role: firebaseUser.email === 'kvs.sujit@gmail.com' ? 'admin' : 'customer',
            addresses: [],
            wishlist: [],
            createdAt: new Date().toISOString()
          };
          await AppStore.saveUserProfile(newProfile);
          setCurrentUser(newProfile);
          localStorage.setItem('karuvati_user', JSON.stringify(newProfile));
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Persistent States Syncer
  useEffect(() => {
    localStorage.setItem('karuvati_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('karuvati_dark', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load orders when user changes or admin mode triggers
  useEffect(() => {
    const loadOrders = async () => {
      if (currentUser) {
        if (currentUser.role === 'admin') {
          const admOrders = await AppStore.fetchOrders();
          setAllOrders(admOrders);
        }
        const userOrders = await AppStore.fetchOrders(currentUser.uid);
        setOrders(userOrders);
      } else {
        setOrders([]);
        setAllOrders([]);
      }
    };
    loadOrders();
  }, [currentUser]);

  // Derived unique categories
  const categories = ['All', ...new Set(products.map(p => p.category))];

  // Wishlist list
  const wishlist = currentUser ? currentUser.wishlist : [];

  // Tab navigations
  const setTab = (tab: 'home' | 'shop' | 'cart' | 'dashboard' | 'admin') => {
    setActiveTabState(tab);
    setSelectedProductId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewProductDetails = (productId: string) => {
    setSelectedProductId(productId);
    setActiveTabState('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setSearch = (query: string) => {
    setSearchQuery(query);
  };

  const setCategory = (cat: string) => {
    setSelectedCategory(cat);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const showAlert = (type: 'success' | 'error' | 'info', message: string) => {
    setAlertState({ type, message });
    setTimeout(() => {
      setAlertState(prev => prev && prev.message === message ? null : prev);
    }, 4500);
  };

  const clearAlert = () => {
    setAlertState(null);
  };

  // Cart operations
  const addToCart = (product: Product, size: string, color: string, qty: number = 1) => {
    if (product.stock <= 0) {
      showAlert('error', 'Select item out of stock.');
      return;
    }
    
    setCart(prev => {
      const idx = prev.findIndex(item => 
        item.product.id === product.id && 
        item.selectedSize === size && 
        item.selectedColor === color
      );
      if (idx !== -1) {
        const updatedQty = prev[idx].quantity + qty;
        if (updatedQty > product.stock) {
          showAlert('error', `Only ${product.stock} items available in stock.`);
          return prev;
        }
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updatedQty };
        showAlert('success', `Added another ${product.name} to your cart.`);
        return updated;
      } else {
        showAlert('success', `${product.name} (${size}) added to your cart.`);
        return [...prev, { product, selectedSize: size, selectedColor: color, quantity: qty }];
      }
    });
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart(prev => {
      const removed = prev.filter(item => 
        !(item.product.id === productId && 
          item.selectedSize === size && 
          item.selectedColor === color)
      );
      showAlert('info', 'Item removed from cart.');
      return removed;
    });
  };

  const updateCartQty = (productId: string, size: string, color: string, qty: number) => {
    setCart(prev => {
      const idx = prev.findIndex(item => 
        item.product.id === productId && 
        item.selectedSize === size && 
        item.selectedColor === color
      );
      if (idx === -1) return prev;
      
      const stockLimit = prev[idx].product.stock;
      if (qty > stockLimit) {
        showAlert('error', `Only ${stockLimit} items available in stock.`);
        return prev;
      }
      
      const updated = [...prev];
      if (qty <= 0) {
        return updated.filter((_, i) => i !== idx);
      }
      updated[idx] = { ...updated[idx], quantity: qty };
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    setActiveCoupon(null);
  };

  const applyCoupon = (code: string): boolean => {
    const uppercaseCode = code.toUpperCase().trim();
    const c = AppStore.getCoupons().find(cp => cp.code === uppercaseCode);
    
    if (!c) {
      showAlert('error', 'Invalid promotion coupon code.');
      return false;
    }

    // Check minimum spend
    const cartTotal = cart.reduce((acc, itm) => acc + (itm.product.price * itm.quantity), 0);
    if (c.minSpend && cartTotal < c.minSpend) {
      showAlert('error', `Coupon requires a minimum purchase of ₹${c.minSpend}.`);
      return false;
    }

    setActiveCoupon(c);
    showAlert('success', `Coupon ${c.code} applied successfully!`);
    return true;
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
    showAlert('info', 'Coupon removed.');
  };

  // Wishlist operations
  const toggleWishlist = async (productId: string) => {
    if (!currentUser) {
      showAlert('info', 'Authenticate to unlock personal wishlist saves.');
      setTab('dashboard');
      return;
    }

    const currentList = [...currentUser.wishlist];
    const idx = currentList.indexOf(productId);
    let updatedList: string[];
    const product = products.find(p => p.id === productId);

    if (idx !== -1) {
      updatedList = currentList.filter(id => id !== productId);
      if (product) showAlert('info', `Removed ${product.name} from your wishlist.`);
    } else {
      updatedList = [...currentList, productId];
      if (product) showAlert('success', `Saved ${product.name} to your wishlist.`);
    }

    const updatedProfile = { ...currentUser, wishlist: updatedList };
    setCurrentUser(updatedProfile);
    localStorage.setItem('karuvati_user', JSON.stringify(updatedProfile));
    await AppStore.saveUserProfile(updatedProfile);
  };

  // Checkout operations
  const checkout = async (
    shippingAddress: Omit<Address, 'id' | 'isDefault'>, 
    paymentMethod: Order['paymentMethod']
  ): Promise<Order> => {
    if (!currentUser) {
      throw new Error('User registration required to complete purchases.');
    }

    const cartTotal = cart.reduce((acc, itm) => acc + (itm.product.price * itm.quantity), 0);
    let subtotal = cartTotal;
    if (activeCoupon) {
      if (activeCoupon.discountType === 'percentage') {
        subtotal = subtotal * (1 - activeCoupon.value / 100);
      } else {
        subtotal = Math.max(0, subtotal - activeCoupon.value);
      }
    }

    const orderItems: OrderItem[] = cart.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      quantity: item.quantity,
      image: item.product.images[0]
    }));

    const newOrder: Order = {
      id: `ord-${Math.floor(10000 + Math.random() * 90000)}`,
      userId: currentUser.uid,
      customerEmail: currentUser.email,
      customerName: currentUser.name,
      items: orderItems,
      totalAmount: Math.round(subtotal),
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'completed',
      trackingStatus: 'pending',
      couponCode: activeCoupon?.code,
      createdAt: new Date().toISOString()
    };

    await AppStore.placeOrder(newOrder);
    
    // Sync React states
    setOrders(prev => [newOrder, ...prev]);
    if (currentUser.role === 'admin') {
      setAllOrders(prev => [newOrder, ...prev]);
    }
    
    // Refresh products catalog with new stock counts
    const updatedProducts = await AppStore.fetchProducts();
    setProducts(updatedProducts);
    
    clearCart();
    showAlert('success', `Order ${newOrder.id} placed successfully! Thank you for purchasing.`);
    return newOrder;
  };

  // Auth operations
  const signUpUser = async (name: string, email: string, role: 'customer' | 'admin' = 'customer') => {
    // We register in our mock system and local storage instantly to run seamlessly
    const mockUid = `uid-${Date.now()}`;
    const newProfile: UserProfile = {
      uid: mockUid,
      email: email.trim(),
      name: name.trim(),
      role: email.trim() === 'kvs.sujit@gmail.com' ? 'admin' : role,
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString()
    };

    await AppStore.saveUserProfile(newProfile);
    setCurrentUser(newProfile);
    localStorage.setItem('karuvati_user', JSON.stringify(newProfile));
    showAlert('success', `Welcome to Karuvati Fashions, ${name}!`);
    setTab('home');
  };

  const logInUser = async (email: string) => {
    const users = AppStore.getUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (found) {
      setCurrentUser(found);
      localStorage.setItem('karuvati_user', JSON.stringify(found));
      showAlert('success', `Welcome back, ${found.name}!`);
      setTab('home');
    } else {
      // Create user automatically
      const name = email.split('@')[0];
      await signUpUser(name.toUpperCase(), email, email === 'kvs.sujit@gmail.com' ? 'admin' : 'customer');
    }
  };

  const logOutUser = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Firebase SignOut not configured/applicable.');
    }
    setCurrentUser(null);
    localStorage.removeItem('karuvati_user');
    showAlert('info', 'Logged out successfully.');
    setTab('home');
  };

  const updateUserAddresses = async (addresses: Address[]) => {
    if (!currentUser) return;
    const updatedProfile = { ...currentUser, addresses };
    setCurrentUser(updatedProfile);
    localStorage.setItem('karuvati_user', JSON.stringify(updatedProfile));
    await AppStore.saveUserProfile(updatedProfile);
    showAlert('success', 'Addresses synchronized successfully.');
  };

  // Admin Actions
  const addNewProduct = async (product: Product) => {
    await AppStore.saveProduct(product);
    setProducts(prev => [product, ...prev]);
    showAlert('success', `Product "${product.name}" created successfully.`);
  };

  const updateProductDetails = async (product: Product) => {
    await AppStore.saveProduct(product);
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    showAlert('success', `Product "${product.name}" modified successfully.`);
  };

  const removeProductItem = async (id: string) => {
    await AppStore.deleteProduct(id);
    setProducts(prev => prev.filter(p => p.id !== id));
    showAlert('info', 'Product removed successfully.');
  };

  const updateOrderStatusState = async (id: string, status: Order['trackingStatus']) => {
    const orderToUpdate = allOrders.find(o => o.id === id) || orders.find(o => o.id === id);
    if (!orderToUpdate) return;
    
    const paymentStatus = status === 'delivered' ? 'completed' : orderToUpdate.paymentStatus;
    
    await AppStore.updateOrderStatus(id, { trackingStatus: status, paymentStatus });
    
    // Refresh lists
    const updatedAll = allOrders.map(o => o.id === id ? { ...o, trackingStatus: status, paymentStatus } : o);
    setAllOrders(updatedAll);
    const updatedUser = orders.map(o => o.id === id ? { ...o, trackingStatus: status, paymentStatus } : o);
    setOrders(updatedUser);
    
    showAlert('success', `Order ${id} status moved to: ${status.toUpperCase()}.`);
  };

  return (
    <StoreContext.Provider value={{
      products,
      categories,
      cart,
      wishlist,
      currentUser,
      orders,
      allOrders,
      activeTab,
      selectedProductId,
      searchQuery,
      selectedCategory,
      darkMode,
      activeCoupon,
      alert,
      
      setTab,
      viewProductDetails,
      setSearch,
      setCategory,
      toggleDarkMode,
      showAlert,
      clearAlert,

      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      applyCoupon,
      removeCoupon,

      toggleWishlist,
      checkout,

      signUpUser,
      logInUser,
      logOutUser,
      updateUserAddresses,

      addNewProduct,
      updateProductDetails,
      removeProductItem,
      updateOrderStatusState
    }}>
      {children}
    </StoreContext.Provider>
  );
};
