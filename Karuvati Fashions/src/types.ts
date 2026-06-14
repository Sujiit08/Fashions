/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  content: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  images: string[];
  category: string;
  sizes: string[]; // ['S', 'M', 'L', 'XL']
  colors: string[]; // Hex codes or descriptive names e.g. ['#1A1A1A', '#C5A880']
  rating: number;
  reviewsCount: number;
  reviews: Review[];
  isNewArrival: boolean;
  isFeatured: boolean;
  stock: number;
  createdAt: string;
}

export interface Address {
  id: string;
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  addresses: Address[];
  wishlist: string[]; // product IDs
  createdAt: string;
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  paymentMethod: 'rpy_card' | 'rpy_upi' | 'rpy_netbanking' | 'cod';
  paymentStatus: 'pending' | 'completed' | 'failed';
  trackingStatus: 'pending' | 'processing' | 'shipped' | 'delivered';
  couponCode?: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
}
