/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc,
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  getDocFromServer 
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { db, auth } from './firebase';
import { Product, UserProfile, Order, OrderItem, Address, Coupon } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

// Global hook to format and log Firestore permission errors
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.warn('Firestore Operation Warn (falling back to Local Storage if offline/unconfigured):', JSON.stringify(errInfo));
  // We do not throw to crash the user interface, instead we leverage Local Web Storage to maintain seamless performance in preview mode.
}

// Pre-seeded luxury fashion catalog matching Karuvati Fashions
const SEEDED_PRODUCTS: Product[] = [
  {
    id: "prod-kanchipuram-silk",
    name: "Kanchipuram Silk Bridal Saree",
    description: "An absolute masterpiece of traditional elegance. This exquisite Kanchipuram silk saree is hand-woven by master craftsmen with authentic silk mark certified pure mulberry silk thread and 2G golden zari. Features intricate floral jaal motifs throughout the body and a heavy pallu portraying detailed temple chariot carvings. Complete with a matching pure silk blouse piece.",
    price: 14500,
    originalPrice: 19500,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Traditional Wear",
    sizes: ["S", "M", "L", "XL"],
    colors: ["#800020", "#D4AF37", "#4A0E17"], // Deep burgundy, Gold, Crimson
    rating: 4.9,
    reviewsCount: 42,
    reviews: [
      {
        id: "rev-1",
        author: "Pragati Sharma",
        rating: 5,
        title: "Pure Perfection!",
        content: "The shine of the golden zari and heaviness of the silk feels so premium. Perfect bridal attire that is worthy of a family heirloom. Highly recommend Karuvati Fashions!",
        date: "2026-05-12"
      },
      {
        id: "rev-2",
        author: "Ananya Iyer",
        rating: 5,
        title: "Incredible Weaving Craft",
        content: "The temple details in the pallu are absolutely breath-taking. Got dozens of compliments at my brother's wedding.",
        date: "2026-06-02"
      }
    ],
    isNewArrival: false,
    isFeatured: true,
    stock: 12,
    createdAt: "2026-01-10T10:00:00Z"
  },
  {
    id: "prod-anarkali-gown",
    name: "Royal Emerald Georgette Anarkali Suit",
    description: "Step into royalty with this floor-skimming designer Anarkali Gown in exquisite emerald green. Styled from sheer high-grade georgette overlaying a smooth satin liner. Detailed with meticulously handcrafted gota-patti embroidery, sequined border trims, and resham thread panels. Accompanied by a coordinating sheer dupatta and fitted churidar bottoms.",
    price: 8990,
    originalPrice: 11000,
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Anarkalis & Gowns",
    sizes: ["M", "L", "XL"],
    colors: ["#022D15", "#1A3D24"], // Emerald
    rating: 4.8,
    reviewsCount: 18,
    reviews: [
      {
        id: "rev-3",
        author: "Meenakshi Sen",
        rating: 5,
        title: "Magnificent fit",
        content: "Perfect length and flowing fall. The flare is extremely huge and looks hypnotic when you spin. Authentic fabric!",
        date: "2026-04-18"
      }
    ],
    isNewArrival: true,
    isFeatured: true,
    stock: 8,
    createdAt: "2026-05-20T08:30:00Z"
  },
  {
    id: "prod-banarasi-lehenga",
    name: "Crimson Banarasi Silk Lehenga Set",
    description: "A breathtaking bridal story painted in crimson red. Crafted using centuries-old Banarasi brocade weaving techniques, this lehenga showcases classic floral motifs interwoven with fine gold-capped threads. Includes a heavily-worked silk choli blouse and an organza dupatta adorned with hand-embroidered scalloped margins.",
    price: 24500,
    originalPrice: 32000,
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Lehengas & Bridal",
    sizes: ["S", "M", "L"],
    colors: ["#990000", "#FF4D4D"], // Red
    rating: 5.0,
    reviewsCount: 15,
    reviews: [
      {
        id: "rev-4",
        author: "Samyuktha R.",
        rating: 5,
        title: "My Dream Wedding Banarasi",
        content: "I wore this for my engagement and everyone was stunned. It feels extremely heavy, luxurious, yet comfortable to carry around.",
        date: "2026-05-29"
      }
    ],
    isNewArrival: true,
    isFeatured: false,
    stock: 5,
    createdAt: "2026-05-01T09:12:00Z"
  },
  {
    id: "prod-indigo-kurti",
    name: "Modern Indigo Printed Cotton Kurti",
    description: "Effortless casual elegance for the modern woman. Handcrafted from pure 100% fine cotton with azo-free traditional indigo block-printing. Designed with a structured mandarin neck collar, curved hem margins, and useful side seam pockets. Lightweight, moisture-wicking and exceptionally stylish for daily ethnic attire.",
    price: 1890,
    originalPrice: 2890,
    images: [
      "https://images.unsplash.com/photo-1608748010899-18f300247112?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Kurtas & Tunics",
    sizes: ["S", "M", "L", "XL"],
    colors: ["#002FA7", "#1C39BB"], // Indigo Blue
    rating: 4.5,
    reviewsCount: 54,
    reviews: [
      {
        id: "rev-5",
        author: "Kritika Nair",
        rating: 4,
        title: "Very soft cotton",
        content: "Love the casual print and pockets. Great for long office meetings in the summers. Color didn't bleed during washing.",
        date: "2026-05-05"
      }
    ],
    isNewArrival: false,
    isFeatured: true,
    stock: 45,
    createdAt: "2026-02-15T07:15:00Z"
  },
  {
    id: "prod-ivory-sherwani",
    name: "Ivory Raw Silk Designer Sherwani Suit",
    description: "Designed for key occasions in a groom's life. Cut from rich raw silk in pristine ivory white, this sherwani is punctuated by luxurious subtle self-on-self embroidery, hand-threaded buttons, a high keyhole neck collar, and dynamic tailored cuffs. Accompanied by silk churidar trousers and a contrast maroon pocket square.",
    price: 18900,
    originalPrice: 25000,
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Men's Ethnic",
    sizes: ["M", "L", "XL"],
    colors: ["#FDFBF7", "#EFECE6"], // Ivory
    rating: 4.7,
    reviewsCount: 12,
    reviews: [
      {
        id: "rev-6",
        author: "Aditya Verma",
        rating: 5,
        title: "Breathtaking premium suit",
        content: "Fit is exceptionally sharp and tailored. The fabric has that distinctive raw silk texture and subtle shine. Simply stellar packaging from Karuvati.",
        date: "2026-03-24"
      }
    ],
    isNewArrival: false,
    isFeatured: true,
    stock: 7,
    createdAt: "2026-03-10T12:00:00Z"
  },
  {
    id: "prod-teal-kurta",
    name: "Teal Blue Minimalist Linen Kurta",
    description: "Contemporary comfort meets traditional shape in this clean teal blue kurta for men. Woven from breathable eco-friendly blended French linen and premium cotton. This minimal kurta is styled with a simple band collar, roll-up sleeve locks, and a half-button placket.",
    price: 2490,
    originalPrice: 3490,
    images: [
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Men's Ethnic",
    sizes: ["S", "M", "L", "XL"],
    colors: ["#005F73", "#0A9396"], // Teal Blue
    rating: 4.4,
    reviewsCount: 22,
    reviews: [
      {
        id: "rev-7",
        author: "Rahul Dev",
        rating: 4,
        title: "Very comfortable for festivals",
        content: "Breathable and cozy. The teal shade is vibrant and looks very stylish when paired with beige pathani bottom.",
        date: "2026-06-01"
      }
    ],
    isNewArrival: true,
    isFeatured: false,
    stock: 32,
    createdAt: "2026-05-15T09:00:00Z"
  },
  {
    id: "prod-velvet-gown",
    name: "Midnight Velvet Royal Cocktail Gown",
    description: "A mesmerizing formal selection. This midnight royal blue gown features a plush imported velvet bodice coupled with an elegant side slits element that cascades in fine gathers. Designed with standard embroidery frames around the scoop back and shoulders to draw awe at first sight.",
    price: 12000,
    originalPrice: 16000,
    images: [
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Anarkalis & Gowns",
    sizes: ["S", "M", "L"],
    colors: ["#0B1B3D", "#000814"], // Midnight Blue
    rating: 4.9,
    reviewsCount: 9,
    reviews: [],
    isNewArrival: true,
    isFeatured: false,
    stock: 4,
    createdAt: "2026-06-01T14:00:00Z"
  },
   {
    id: "prod-chanderi-saree",
    name: "Classic Temple-Border Chanderi Saree",
    description: "Exquisite hand-woven Chanderi cotton saree from central India. Famous for its light weight, sheer sheer texture, and glossy finish. Adorned with beautiful traditional golden temple zari borders and intricate hand-block geometric printed body panels.",
    price: 3200,
    originalPrice: 4800,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1608748010899-18f300247112?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Traditional Wear",
    sizes: ["S", "M", "L", "XL"],
    colors: ["#EAD790", "#1A1A1A"], // Mustard Yellow, Black
    rating: 4.6,
    reviewsCount: 31,
    reviews: [
      {
        id: "rev-8",
        author: "Devika Sen",
        rating: 5,
        title: "In love with Chanderi",
        content: "So lightweight and easy to drape! Feels absolutely airy. Authentic quality material from Karuvati.",
        date: "2026-05-18"
      }
    ],
    isNewArrival: false,
    isFeatured: false,
    stock: 20,
    createdAt: "2026-02-28T09:00:00Z"
  }
];

const STATIC_COUPONS: Coupon[] = [
  { code: "FESTIVE25", discountType: "percentage", value: 25, minSpend: 3000 },
  { code: "KARUVATI10", discountType: "percentage", value: 10, minSpend: 1000 },
  { code: "GOLDREWARD", discountType: "fixed", value: 500, minSpend: 5000 }
];

const PRE_INIT_ORDERS: Order[] = [
  {
    id: "ord-87421",
    userId: "mock-uid-customer",
    customerEmail: "customer@gmail.com",
    customerName: "Siddharth Malhotra",
    items: [
      {
        productId: "prod-teal-kurta",
        name: "Teal Blue Minimalist Linen Kurta",
        price: 2490,
        selectedSize: "L",
        selectedColor: "Teal Blue",
        quantity: 1,
        image: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=200&q=80"
      }
    ],
    totalAmount: 2490,
    shippingAddress: {
      fullName: "Siddharth Malhotra",
      addressLine1: "Flat 405, Prestige Boulevard",
      addressLine2: "Whitefield",
      city: "Bengaluru",
      state: "Karnataka",
      zipCode: "560066",
      country: "India",
      phone: "9876543210"
    },
    paymentMethod: "rpy_upi",
    paymentStatus: "completed",
    trackingStatus: "shipped",
    createdAt: "2026-06-12T10:40:00Z"
  }
];

// Helper to initialize local storage
function getLocalItem<T>(key: string, val: T): T {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(val));
    return val;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return val;
  }
}

function setLocalItem<T>(key: string, val: T) {
  localStorage.setItem(key, JSON.stringify(val));
}

// Test Connection to Firestore as per the firebase-integration skill policy
export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'test/connection');
  }
}

export class AppStore {
  static getProducts(): Product[] {
    return getLocalItem('store_products', SEEDED_PRODUCTS);
  }

  static getCoupons(): Coupon[] {
    return STATIC_COUPONS;
  }

  static saveProducts(prods: Product[]) {
    setLocalItem('store_products', prods);
  }

  static async syncWithFirebase() {
    try {
      // Sync seeded products to firestore if they don't exist
      const prodsRef = collection(db, 'products');
      const snapshot = await getDocs(prodsRef);
      if (snapshot.empty) {
        for (const p of SEEDED_PRODUCTS) {
          await setDoc(doc(db, 'products', p.id), p);
        }
        console.log('Firebase Firestore pre-seeded successfully.');
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'products');
    }
  }

  // --- Products Service ---
  static async fetchProducts(): Promise<Product[]> {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const list: Product[] = [];
        snapshot.forEach(doc => {
          list.push(doc.data() as Product);
        });
        this.saveProducts(list);
        return list;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'products');
    }
    return this.getProducts();
  }

  static async saveProduct(product: Product): Promise<void> {
    const prods = this.getProducts();
    const idx = prods.findIndex(p => p.id === product.id);
    if (idx !== -1) {
      prods[idx] = product;
    } else {
      prods.unshift(product);
    }
    this.saveProducts(prods);

    try {
      await setDoc(doc(db, 'products', product.id), product);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `products/${product.id}`);
    }
  }

  static async deleteProduct(productId: string): Promise<void> {
    const prods = this.getProducts().filter(p => p.id !== productId);
    this.saveProducts(prods);

    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `products/${productId}`);
    }
  }

  // --- Orders Service ---
  static getOrders(): Order[] {
    return getLocalItem('store_orders', PRE_INIT_ORDERS);
  }

  static saveOrders(orders: Order[]) {
    setLocalItem('store_orders', orders);
  }

  static async fetchOrders(userId?: string): Promise<Order[]> {
    try {
      let q = collection(db, 'orders');
      let snapshot;
      if (userId) {
        const qUser = query(q, where('userId', '==', userId));
        snapshot = await getDocs(qUser);
      } else {
        snapshot = await getDocs(q);
      }
      if (!snapshot.empty) {
        const list: Order[] = [];
        snapshot.forEach(doc => {
          list.push(doc.data() as Order);
        });
        const currentOrders = this.getOrders();
        // Sync local order items that correspond to requested query
        const merged = [
          ...list,
          ...currentOrders.filter(curr => !list.some(ol => ol.id === curr.id))
        ];
        this.saveOrders(merged);
        return userId ? merged.filter(o => o.userId === userId) : merged;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'orders');
    }
    const local = this.getOrders();
    return userId ? local.filter(o => o.userId === userId) : local;
  }

  static async placeOrder(order: Order): Promise<void> {
    const orders = this.getOrders();
    orders.unshift(order);
    this.saveOrders(orders);

    // Adjust catalog stock levels locally
    const prods = this.getProducts();
    order.items.forEach(itm => {
      const p = prods.find(item => item.id === itm.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - itm.quantity);
      }
    });
    this.saveProducts(prods);

    try {
      await setDoc(doc(db, 'orders', order.id), order);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `orders/${order.id}`);
    }
  }

  static async updateOrderStatus(orderId: string, updates: Partial<Order>): Promise<void> {
    const orders = this.getOrders();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx !== -1) {
      orders[idx] = { ...orders[idx], ...updates };
      this.saveOrders(orders);
    }

    try {
      await updateDoc(doc(db, 'orders', orderId), updates);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  }

  // --- Users Service ---
  static getUsers(): UserProfile[] {
    const defaultUsers: UserProfile[] = [
      {
        uid: "mock-uid-customer",
        email: "customer@gmail.com",
        name: "Siddharth Malhotra",
        role: "customer",
        addresses: [
          {
            id: "addr-1",
            fullName: "Siddharth Malhotra",
            addressLine1: "Flat 405, Prestige Boulevard",
            addressLine2: "Whitefield",
            city: "Bengaluru",
            state: "Karnataka",
            zipCode: "560066",
            country: "India",
            phone: "9876543210",
            isDefault: true
          }
        ],
        wishlist: ["prod-kanchipuram-silk"],
        createdAt: "2026-06-12T05:00:00Z"
      },
      {
        uid: "mock-uid-admin",
        email: "admin@gmail.com",
        name: "Karuvati Admin Panel",
        role: "admin",
        addresses: [],
        wishlist: [],
        createdAt: "2026-06-10T05:00:00Z"
      },
      {
        uid: "kvs.sujit@gmail.com",
        email: "kvs.sujit@gmail.com",
        name: "Sujit Kumar",
        role: "admin",
        addresses: [],
        wishlist: [],
        createdAt: "2026-06-11T05:00:00Z"
      }
    ];
    return getLocalItem('store_users', defaultUsers);
  }

  static saveUsers(users: UserProfile[]) {
    setLocalItem('store_users', users);
  }

  static async fetchUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const profile = userDoc.data() as UserProfile;
        const users = this.getUsers();
        const otherUsers = users.filter(u => u.uid !== uid);
        this.saveUsers([...otherUsers, profile]);
        return profile;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, `users/${uid}`);
    }
    const local = this.getUsers().find(u => u.uid === uid);
    return local || null;
  }

  static async saveUserProfile(profile: UserProfile): Promise<void> {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.uid === profile.uid);
    if (idx !== -1) {
      users[idx] = profile;
    } else {
      users.push(profile);
    }
    this.saveUsers(users);

    try {
      await setDoc(doc(db, 'users', profile.uid), profile);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${profile.uid}`);
    }
  }
}
