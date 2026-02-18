/**
 * API Endpoints and Supabase Table Names
 * Centralized to ensure consistency and easy maintenance
 */

// Supabase Table Names
export const TABLES = {
    PROFILES: 'profiles',
    PRODUCTS: 'products',
    CATEGORIES: 'categories',
    ORDERS: 'orders',
    ORDER_ITEMS: 'order_items',
    NOTIFICATIONS: 'notifications',
    STOCK_ITEMS: 'stock_items',
    ECO_TRANSACTIONS: 'eco_transactions',
    BANNERS: 'banners',
} as const;

// Supabase Storage Buckets
export const STORAGE_BUCKETS = {
    AVATARS: 'avatars',
    PRODUCTS: 'products',
    DOCUMENTS: 'documents',
    BANNERS: 'banners',
} as const;

// External API Endpoints (if any)
export const EXTERNAL_APIS = {
    MAPS: 'https://maps.googleapis.com/maps/api',
    ANALYTICS: 'https://analytics.caresakhi.com',
} as const;

// Realtime Channels
export const REALTIME_CHANNELS = {
    NOTIFICATIONS: 'notifications',
    ORDERS: 'orders',
    STOCK: 'stock',
} as const;

export type TableName = typeof TABLES[keyof typeof TABLES];
export type StorageBucket = typeof STORAGE_BUCKETS[keyof typeof STORAGE_BUCKETS];
