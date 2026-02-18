/**
 * Application-wide configuration constants
 */

// App Information
export const APP_CONFIG = {
    NAME: 'CareSakhi Partner',
    VERSION: '1.0.0',
    BUNDLE_ID: 'com.caresakhi.partner',
    SUPPORT_EMAIL: 'support@caresakhi.com',
    SUPPORT_PHONE: '+91-1800-XXX-XXXX',
    WEBSITE: 'https://caresakhi.com',
} as const;

// Pagination
export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
    INITIAL_PAGE: 1,
} as const;

// Timeouts & Durations (in milliseconds)
export const TIMEOUTS = {
    API_REQUEST: 30000,        // 30 seconds
    DEBOUNCE_SEARCH: 300,      // 300ms
    TOAST_DURATION: 3000,      // 3 seconds
    OTP_RESEND_COOLDOWN: 60000, // 60 seconds
    SESSION_TIMEOUT: 3600000,  // 1 hour
    CACHE_DURATION: 300000,    // 5 minutes
} as const;

// Validation Rules
export const VALIDATION = {
    PHONE: {
        MIN_LENGTH: 10,
        MAX_LENGTH: 10,
        PATTERN: /^[6-9]\d{9}$/,
    },
    OTP: {
        LENGTH: 6,
        PATTERN: /^\d{6}$/,
    },
    GST: {
        LENGTH: 15,
        PATTERN: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
    },
    LICENSE: {
        MIN_LENGTH: 5,
        MAX_LENGTH: 20,
    },
    PASSWORD: {
        MIN_LENGTH: 8,
        MAX_LENGTH: 128,
    },
    NAME: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 100,
    },
} as const;

// Order Configuration
export const ORDER_CONFIG = {
    MIN_ORDER_VALUE: 500,
    FREE_DELIVERY_THRESHOLD: 2000,
    DELIVERY_CHARGE: 50,
    MAX_ITEMS_PER_ORDER: 50,
} as const;

// Eco Coins Configuration
export const ECO_COINS_CONFIG = {
    COINS_PER_ORDER: 10,
    COINS_PER_RUPEE: 0.01, // 1 coin per 100 rupees
    MIN_REDEEM_COINS: 100,
    MAX_REDEEM_PERCENTAGE: 20, // Max 20% of order value
} as const;
