// TypeScript types for CareSakhi app
// Extracted from mockData.ts for use with Supabase

export type UserRole = 'pharmacy' | 'distributor';

export type KycStatus = 'pending' | 'verified' | 'rejected';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'processing'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'rejected'
  | 'cancelled';

export type OrderPriority = 'normal' | 'urgent' | 'critical';

export type NotificationType = 'order' | 'reward' | 'stock' | 'system' | 'promo';

export type EcoTransactionType = 'earned' | 'redeemed';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  address: string;
  city: string;
  gst_number?: string;
  license_number?: string;
  coupon_code?: string;
  kyc_status?: KycStatus;
  eco_coins: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  mrp: number;
  unit: string;
  min_order_qty: number;
  in_stock: boolean;
  stock_qty: number;
  image: string;
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  product_name: string;
  quantity: number;
  fulfilled_qty: number;
  price: number;
  total: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  order_number: string;
  pharmacy_id: string;
  pharmacy_name?: string;
  distributor_id: string;
  distributor_name?: string;
  items: OrderItem[];
  total_amount: number;
  status: OrderStatus;
  priority: OrderPriority;
  created_at: string;
  updated_at: string;
  timeline: OrderTimelineEvent[];
  notes?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  action_type?: string;
  action_id?: string;
}

export interface StockItem {
  id: string;
  distributor_id: string;
  product_id: string;
  product_name?: string;
  category?: string;
  current_stock: number;
  min_stock: number;
  max_stock: number;
  unit?: string;
  last_updated: string;
}

export interface EcoTransaction {
  id: string;
  user_id: string;
  type: EcoTransactionType;
  amount: number;
  description: string;
  order_id?: string;
  created_at: string;
}

// Database types for Supabase (generated from schema)
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: User;
        Insert: Omit<User, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<User, 'id'>>;
      };
      products: {
        Row: Product;
        Insert: Omit<Product, 'id'> & { id?: string };
        Update: Partial<Omit<Product, 'id'>>;
      };
      categories: {
        Row: Category;
        Insert: Omit<Category, 'id'> & { id?: string };
        Update: Partial<Omit<Category, 'id'>>;
      };
      orders: {
        Row: Order;
        Insert: Omit<Order, 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Omit<Order, 'id'>>;
      };
      order_items: {
        Row: OrderItem;
        Insert: Omit<OrderItem, 'id'> & { id?: string };
        Update: Partial<Omit<OrderItem, 'id'>>;
      };
      notifications: {
        Row: Notification;
        Insert: Omit<Notification, 'id' | 'created_at'> & { id?: string };
        Update: Partial<Omit<Notification, 'id'>>;
      };
      stock_items: {
        Row: StockItem;
        Insert: Omit<StockItem, 'id'> & { id?: string };
        Update: Partial<Omit<StockItem, 'id'>>;
      };
      eco_transactions: {
        Row: EcoTransaction;
        Insert: Omit<EcoTransaction, 'id' | 'created_at'> & { id?: string };
        Update: Partial<Omit<EcoTransaction, 'id'>>;
      };
    };
  };
}
