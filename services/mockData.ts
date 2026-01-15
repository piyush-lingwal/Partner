export type UserRole = 'pharmacy' | 'distributor';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  address: string;
  city: string;
  gstNumber?: string;
  licenseNumber?: string;
  couponCode?: string;
  kycStatus?: 'pending' | 'verified' | 'rejected';
  ecoCoins?: number;
  createdAt: string;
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
  minOrderQty: number;
  inStock: boolean;
  stockQty: number;
  image: string;
  tags: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  pharmacyId: string;
  pharmacyName: string;
  distributorId: string;
  distributorName: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  priority: 'normal' | 'urgent' | 'critical';
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineEvent[];
  notes?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  fulfilledQty: number;
  price: number;
  total: number;
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'processing'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'rejected'
  | 'cancelled';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Notification {
  id: string;
  type: 'order' | 'reward' | 'stock' | 'system' | 'promo';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionType?: string;
  actionId?: string;
}

export interface StockItem {
  id: string;
  productId: string;
  productName: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  lastUpdated: string;
}

export interface EcoTransaction {
  id: string;
  type: 'earned' | 'redeemed';
  amount: number;
  description: string;
  orderId?: string;
  createdAt: string;
}

export const mockUsers: Record<string, User> = {
  pharmacy1: {
    id: 'pharmacy1',
    name: 'MedPlus Pharmacy',
    role: 'pharmacy',
    phone: '9876543210',
    email: 'medplus@example.com',
    address: '123 Health Street, Medical Complex',
    city: 'Mumbai',
    licenseNumber: 'DL-MH-2024-12345',
    ecoCoins: 50,
    createdAt: '2024-01-15T10:30:00Z',
  },
  distributor1: {
    id: 'distributor1',
    name: 'HealthFirst Distributors',
    role: 'distributor',
    phone: '9876543211',
    email: 'healthfirst@example.com',
    address: '456 Supply Road, Warehouse District',
    city: 'Mumbai',
    gstNumber: 'GST27AABCU9603R1ZM',
    couponCode: 'CARE-DIST-8F3K2',
    kycStatus: 'verified',
    ecoCoins: 102,
    createdAt: '2023-11-20T08:00:00Z',
  },
};

export const mockCategories = [
  { id: 'menstrual', name: 'Menstrual Care', icon: 'heart' },
  { id: 'otc', name: 'OTC Medicines', icon: 'pill' },
  { id: 'personal', name: 'Personal Care', icon: 'sparkles' },
  { id: 'baby', name: 'Baby Care', icon: 'baby' },
  { id: 'nutrition', name: 'Nutrition', icon: 'apple' },
  { id: 'wellness', name: 'Wellness', icon: 'activity' },
];

export const mockProducts: Product[] = [
  {
    id: 'prod1',
    name: 'Whisper Ultra Clean XL+',
    brand: 'Whisper',
    category: 'menstrual',
    description: 'Ultra thin sanitary pads with 40% better absorption',
    price: 185,
    mrp: 220,
    unit: 'Pack of 30',
    minOrderQty: 5,
    inStock: true,
    stockQty: 150,
    image: 'https://images.pexels.com/photos/6941884/pexels-photo-6941884.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['bestseller', 'menstrual'],
  },
  {
    id: 'prod2',
    name: 'Stayfree Secure XL',
    brand: 'Stayfree',
    category: 'menstrual',
    description: 'Cottony soft cover for ultimate comfort',
    price: 165,
    mrp: 195,
    unit: 'Pack of 40',
    minOrderQty: 5,
    inStock: true,
    stockQty: 200,
    image: 'https://images.pexels.com/photos/5938258/pexels-photo-5938258.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['popular', 'menstrual'],
  },
  {
    id: 'prod3',
    name: 'Sofy Bodyfit Overnight',
    brand: 'Sofy',
    category: 'menstrual',
    description: 'Extra long for overnight protection',
    price: 210,
    mrp: 250,
    unit: 'Pack of 28',
    minOrderQty: 3,
    inStock: true,
    stockQty: 80,
    image: 'https://images.pexels.com/photos/7722858/pexels-photo-7722858.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['overnight', 'menstrual'],
  },
  {
    id: 'prod4',
    name: 'Crocin Advance',
    brand: 'GSK',
    category: 'otc',
    description: 'Fast relief from headache, body ache & fever',
    price: 28,
    mrp: 32,
    unit: 'Strip of 15',
    minOrderQty: 20,
    inStock: true,
    stockQty: 500,
    image: 'https://images.pexels.com/photos/3683098/pexels-photo-3683098.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['essential', 'otc'],
  },
  {
    id: 'prod5',
    name: 'Dettol Hand Sanitizer',
    brand: 'Dettol',
    category: 'personal',
    description: 'Kills 99.9% germs without water',
    price: 85,
    mrp: 99,
    unit: '200ml',
    minOrderQty: 10,
    inStock: true,
    stockQty: 300,
    image: 'https://images.pexels.com/photos/4099467/pexels-photo-4099467.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['hygiene', 'personal'],
  },
  {
    id: 'prod6',
    name: 'Himalaya Baby Lotion',
    brand: 'Himalaya',
    category: 'baby',
    description: 'Gentle daily moisturizer for baby skin',
    price: 145,
    mrp: 175,
    unit: '400ml',
    minOrderQty: 6,
    inStock: true,
    stockQty: 120,
    image: 'https://images.pexels.com/photos/6476808/pexels-photo-6476808.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['baby', 'gentle'],
  },
  {
    id: 'prod7',
    name: 'Ensure Nutrition Drink',
    brand: 'Abbott',
    category: 'nutrition',
    description: 'Complete balanced nutrition for adults',
    price: 720,
    mrp: 850,
    unit: '400g',
    minOrderQty: 4,
    inStock: true,
    stockQty: 60,
    image: 'https://images.pexels.com/photos/4033325/pexels-photo-4033325.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['nutrition', 'health'],
  },
  {
    id: 'prod8',
    name: 'Revital H Multivitamin',
    brand: 'Sun Pharma',
    category: 'wellness',
    description: 'Daily health supplement with ginseng',
    price: 320,
    mrp: 380,
    unit: 'Pack of 30',
    minOrderQty: 5,
    inStock: false,
    stockQty: 0,
    image: 'https://images.pexels.com/photos/3683056/pexels-photo-3683056.jpeg?auto=compress&cs=tinysrgb&w=300',
    tags: ['wellness', 'vitamins'],
  },
];

export const mockOrders: Order[] = [
  {
    id: 'order1',
    orderNumber: 'CS-2024-001234',
    pharmacyId: 'pharmacy1',
    pharmacyName: 'MedPlus Pharmacy',
    distributorId: 'distributor1',
    distributorName: 'HealthFirst Distributors',
    items: [
      { productId: 'prod1', productName: 'Whisper Ultra Clean XL+', quantity: 10, fulfilledQty: 10, price: 185, total: 1850 },
      { productId: 'prod4', productName: 'Crocin Advance', quantity: 50, fulfilledQty: 50, price: 28, total: 1400 },
    ],
    totalAmount: 3250,
    status: 'delivered',
    priority: 'normal',
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-12T14:30:00Z',
    timeline: [
      { status: 'pending', timestamp: '2024-01-10T09:00:00Z' },
      { status: 'accepted', timestamp: '2024-01-10T10:30:00Z' },
      { status: 'processing', timestamp: '2024-01-10T14:00:00Z' },
      { status: 'packed', timestamp: '2024-01-11T08:00:00Z' },
      { status: 'dispatched', timestamp: '2024-01-11T11:00:00Z' },
      { status: 'delivered', timestamp: '2024-01-12T14:30:00Z', note: 'Delivered successfully' },
    ],
  },
  {
    id: 'order2',
    orderNumber: 'CS-2024-001235',
    pharmacyId: 'pharmacy1',
    pharmacyName: 'MedPlus Pharmacy',
    distributorId: 'distributor1',
    distributorName: 'HealthFirst Distributors',
    items: [
      { productId: 'prod2', productName: 'Stayfree Secure XL', quantity: 15, fulfilledQty: 0, price: 165, total: 2475 },
      { productId: 'prod5', productName: 'Dettol Hand Sanitizer', quantity: 20, fulfilledQty: 0, price: 85, total: 1700 },
    ],
    totalAmount: 4175,
    status: 'processing',
    priority: 'urgent',
    createdAt: '2024-01-14T11:00:00Z',
    updatedAt: '2024-01-14T15:00:00Z',
    timeline: [
      { status: 'pending', timestamp: '2024-01-14T11:00:00Z' },
      { status: 'accepted', timestamp: '2024-01-14T12:00:00Z' },
      { status: 'processing', timestamp: '2024-01-14T15:00:00Z' },
    ],
  },
  {
    id: 'order3',
    orderNumber: 'CS-2024-001236',
    pharmacyId: 'pharmacy1',
    pharmacyName: 'MedPlus Pharmacy',
    distributorId: 'distributor1',
    distributorName: 'HealthFirst Distributors',
    items: [
      { productId: 'prod6', productName: 'Himalaya Baby Lotion', quantity: 12, fulfilledQty: 0, price: 145, total: 1740 },
    ],
    totalAmount: 1740,
    status: 'pending',
    priority: 'normal',
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
    timeline: [
      { status: 'pending', timestamp: '2024-01-15T08:00:00Z' },
    ],
  },
];

export const mockNotifications: Notification[] = [
  {
    id: 'notif1',
    type: 'order',
    title: 'Order Delivered',
    message: 'Your order #CS-2024-001234 has been delivered successfully',
    read: false,
    createdAt: '2024-01-12T14:30:00Z',
    actionType: 'order',
    actionId: 'order1',
  },
  {
    id: 'notif2',
    type: 'reward',
    title: 'EcoCoins Earned!',
    message: 'You earned 32 EcoCoins for your recent order',
    read: false,
    createdAt: '2024-01-12T14:35:00Z',
  },
  {
    id: 'notif3',
    type: 'stock',
    title: 'Low Stock Alert',
    message: 'Whisper Ultra Clean XL+ is running low. Reorder soon!',
    read: true,
    createdAt: '2024-01-11T10:00:00Z',
  },
  {
    id: 'notif4',
    type: 'promo',
    title: 'Special Offer',
    message: 'Get 15% off on all menstrual care products this week',
    read: true,
    createdAt: '2024-01-10T09:00:00Z',
  },
  {
    id: 'notif5',
    type: 'system',
    title: 'Welcome to CareSakhi!',
    message: 'Start ordering from trusted distributors today',
    read: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
];

export const mockStockItems: StockItem[] = [
  { id: 'stock1', productId: 'prod1', productName: 'Whisper Ultra Clean XL+', category: 'Menstrual Care', currentStock: 150, minStock: 50, maxStock: 300, unit: 'Packs', lastUpdated: '2024-01-14T10:00:00Z' },
  { id: 'stock2', productId: 'prod2', productName: 'Stayfree Secure XL', category: 'Menstrual Care', currentStock: 200, minStock: 75, maxStock: 400, unit: 'Packs', lastUpdated: '2024-01-14T10:00:00Z' },
  { id: 'stock3', productId: 'prod3', productName: 'Sofy Bodyfit Overnight', category: 'Menstrual Care', currentStock: 25, minStock: 40, maxStock: 200, unit: 'Packs', lastUpdated: '2024-01-14T10:00:00Z' },
  { id: 'stock4', productId: 'prod4', productName: 'Crocin Advance', category: 'OTC Medicines', currentStock: 500, minStock: 100, maxStock: 800, unit: 'Strips', lastUpdated: '2024-01-14T10:00:00Z' },
  { id: 'stock5', productId: 'prod5', productName: 'Dettol Hand Sanitizer', category: 'Personal Care', currentStock: 45, minStock: 50, maxStock: 300, unit: 'Units', lastUpdated: '2024-01-14T10:00:00Z' },
  { id: 'stock6', productId: 'prod6', productName: 'Himalaya Baby Lotion', category: 'Baby Care', currentStock: 120, minStock: 30, maxStock: 200, unit: 'Units', lastUpdated: '2024-01-14T10:00:00Z' },
];

export const mockEcoTransactions: EcoTransaction[] = [
  { id: 'eco1', type: 'earned', amount: 32, description: 'Order #CS-2024-001234 completed', orderId: 'order1', createdAt: '2024-01-12T14:30:00Z' },
  { id: 'eco2', type: 'earned', amount: 15, description: 'Referral bonus - New pharmacy joined', createdAt: '2024-01-10T09:00:00Z' },
  { id: 'eco3', type: 'earned', amount: 50, description: 'Monthly performance bonus', createdAt: '2024-01-01T00:00:00Z' },
  { id: 'eco4', type: 'redeemed', amount: 20, description: 'Redeemed for cashback', createdAt: '2024-01-05T15:00:00Z' },
  { id: 'eco5', type: 'earned', amount: 25, description: 'Order #CS-2024-001200 completed', orderId: 'order0', createdAt: '2023-12-28T12:00:00Z' },
];
