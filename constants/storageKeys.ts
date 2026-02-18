/**
 * AsyncStorage keys used throughout the application
 * Centralized here to avoid magic strings and ensure consistency
 */
export const STORAGE_KEYS = {
    // Authentication
    USER: '@caresakhi_user',
    ONBOARDED: '@caresakhi_onboarded',
    AUTH_TOKEN: '@caresakhi_auth_token',
    REFRESH_TOKEN: '@caresakhi_refresh_token',

    // User Preferences
    THEME: '@caresakhi_theme',
    LANGUAGE: '@caresakhi_language',
    NOTIFICATIONS_ENABLED: '@caresakhi_notifications_enabled',

    // Cart
    CART_ITEMS: '@caresakhi_cart_items',

    // Cache
    PRODUCTS_CACHE: '@caresakhi_products_cache',
    CATEGORIES_CACHE: '@caresakhi_categories_cache',

    // Session
    LAST_SYNC: '@caresakhi_last_sync',
    SESSION_ID: '@caresakhi_session_id',
} as const;

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS];
