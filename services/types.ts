/**
 * Core Application Types — CareSakhi Partner
 *
 * Single source of truth for all shared TypeScript interfaces and type aliases
 * used across services, contexts, and UI components.
 *
 * Naming convention:
 * - Interfaces use PascalCase (e.g., `User`, `OrderItem`)
 * - Union type aliases use PascalCase (e.g., `OrderStatus`, `UserRole`)
 * - Fields use snake_case to match Supabase column names directly,
 *   except in the `User` interface which uses camelCase (mapped in AuthContext).
 */

// ─── User Types ──────────────────────────────────────────────────────────────

/** The two roles available in the app; determines which tab group the user sees. */
export type UserRole = 'pharmacy' | 'distributor';

/** KYC verification status — drives badge display and feature gating. */
export type KycStatus = 'pending' | 'verified' | 'rejected';

/**
 * Canonical user profile shape used throughout the app.
 * Mapped from Supabase `profiles` table (snake_case → camelCase) in AuthContext.
 */
export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: UserRole;
    address?: string;
    city?: string;
    state?: string;
    shopName?: string;                 // Pharmacy's shop name or distributor's business name
    partnerId?: string;                // Auto-generated unique partner identifier (e.g., "DCAT6QE0C")
    linkedDistributorId?: string;      // For pharmacies: the distributor they order from
    gstNumber?: string;                // Optional — required for some business operations
    licenseNumber?: string;            // Drug license number (optional)
    couponCode?: string;               // Referral/promo coupon code
    kycStatus?: KycStatus;
    ecoCoins?: number;                 // Sustainability reward balance
    createdAt?: string;
}

// ─── Product Types ───────────────────────────────────────────────────────────

/** Sustainability badges shown on product cards to promote eco-friendly choices. */
export type EcoBadgeType =
    | 'reusable'
    | 'recyclable'
    | 'carbon-neutral'
    | 'water-safe'
    | 'cruelty-free'
    | 'organic';

/** Product catalog item — fields match the `products` Supabase table. */
export interface Product {
    id: string;
    name: string;
    brand: string;
    category: string;
    description: string;
    price: number;                     // Selling price (discounted)
    mrp: number;                       // Maximum retail price (used to show savings)
    unit: string;                      // e.g., "strip", "bottle", "pack"
    min_order_qty: number;             // Minimum quantity per order
    in_stock: boolean;
    stock_qty: number;
    image: string;                     // URL or asset path
    tags: string[];
    sustainabilityScore?: number;      // 0–100, higher = greener
    ecoBadges?: EcoBadgeType[];
    isReusable?: boolean;
    plasticFree?: boolean;
}

/** A product combined with its selected quantity in the shopping cart. */
export interface CartItem {
    product: Product;
    quantity: number;
}

/** Product category for filtering in the catalog. */
export interface Category {
    id: string;
    name: string;
    icon: string;                      // Lucide icon name
}

// ─── Order Types ─────────────────────────────────────────────────────────────

/**
 * Order lifecycle statuses — ordered by progression.
 * UI uses this sequence to render the order timeline stepper.
 */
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

/** A single step in the order's progression timeline. */
export interface OrderTimelineEvent {
    status: OrderStatus;
    timestamp: string;
    note?: string;                     // Optional remark (e.g., "Out for delivery")
}

/** Individual line item within an order. */
export interface OrderItem {
    id?: string;
    order_id?: string;
    product_id: string;
    product_name: string;
    quantity: number;
    fulfilled_qty: number;             // How many units actually shipped (may differ from ordered)
    price: number;                     // Per-unit price at time of order
    total: number;                     // quantity × price
}

/**
 * Complete order record — includes pharmacy info, distributor info,
 * line items, total, status, and full timeline.
 */
export interface Order {
    id: string;
    order_number: string;              // Human-readable order reference (e.g., "CS-20260213-0001")
    pharmacy_id: string;
    pharmacy_name: string;
    pharmacy_address?: string;
    pharmacy_phone?: string;
    pharmacy_city?: string;
    pharmacy_shop_name?: string;
    distributor_id: string;            // May be null for admin-routed orders
    distributor_name: string;
    items: OrderItem[];
    total_amount: number;
    status: OrderStatus;
    priority: OrderPriority;
    created_at: string;
    updated_at: string;
    timeline: OrderTimelineEvent[];    // Chronological list of status changes
    notes?: string;                    // Free-text notes from distributor
}

// ─── Notification Types ──────────────────────────────────────────────────────

/** Categories of push/in-app notifications. */
export type NotificationType = 'order' | 'reward' | 'stock' | 'system' | 'promo';

export interface Notification {
    id: string;
    user_id?: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    action_type?: string;              // Deep-link target (e.g., "order")
    action_id?: string;                // ID of the linked entity
    created_at: string;
}

// ─── Stock Types ─────────────────────────────────────────────────────────────

/** Distributor's inventory record for a single product. */
export interface StockItem {
    id: string;
    distributor_id: string;
    product_id: string;
    product_name: string;
    category: string;
    current_stock: number;
    min_stock: number;                 // Reorder threshold — shown as warning when current < min
    max_stock: number;
    unit: string;
    last_updated: string;
}

// ─── Eco/Rewards Types ───────────────────────────────────────────────────────

/** Direction of an eco-coin transaction. */
export type EcoTransactionType = 'earned' | 'redeemed';

/** A single eco-coin ledger entry (earned from orders or redeemed for rewards). */
export interface EcoTransaction {
    id: string;
    user_id?: string;
    type: EcoTransactionType;
    amount: number;                    // Positive for earned, positive for redeemed (direction via `type`)
    description: string;               // Human-readable reason
    order_id?: string;                 // Linked order, if any
    created_at: string;
}

// ─── Chat Types ──────────────────────────────────────────────────────────────

/** A conversation thread between one pharmacy and one distributor. */
export interface Conversation {
    id: string;
    pharmacy_id: string;
    distributor_id: string;
    last_message: string | null;
    last_message_at: string | null;
    created_at: string;
    /** Joined from profiles — the other participant's display name. */
    other_user_name?: string;
    /** Joined from profiles — the other participant's shop/business name. */
    other_user_shop?: string;
    /** Role of the other participant. */
    other_user_role?: UserRole;
}

/** A single chat message inside a conversation. */
export interface Message {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string;
    created_at: string;
}

// ─── Database Types (Supabase) ───────────────────────────────────────────────
/**
 * Supabase-generated DB schema type for the `profiles` table.
 * Used for type-safe RPC calls and direct table operations.
 * Fields use snake_case to match actual Postgres column names.
 */
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string;
                    name: string;
                    role: UserRole;
                    phone: string;
                    email: string;
                    address: string;
                    city: string;
                    state: string;
                    shop_name: string;
                    partner_id: string;
                    linked_distributor_id: string | null;
                    gst_number: string | null;
                    license_number: string | null;
                    coupon_code: string | null;
                    referral_code: string | null;
                    kyc_status: KycStatus | null;
                    eco_coins: number;
                    created_at: string;
                };
                Insert: Partial<Database['public']['Tables']['profiles']['Row']> & { id: string; name: string; role: UserRole };
                Update: Partial<Omit<Database['public']['Tables']['profiles']['Row'], 'id'>>;
            };
        };
    };
}
