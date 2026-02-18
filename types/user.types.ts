/**
 * User & Authentication Types
 *
 * Defines two parallel interfaces for user data:
 * - `User` (camelCase) — used throughout React components and contexts
 * - `UserDB` (snake_case) — mirrors the Supabase `profiles` table schema
 *
 * The `mapUserFromDB()` function converts between the two, ensuring the
 * DB schema can evolve independently from the UI contract.
 */

// ─── App-facing types (camelCase) ────────────────────────────────────────────

/** Determines which tab group and feature set the user accesses after login. */
export type UserRole = 'pharmacy' | 'distributor';

/** KYC verification status — affects badge display and feature access. */
export type KycStatus = 'pending' | 'verified' | 'rejected';

/**
 * App-level user profile. All components consume this shape.
 * Mapped from `UserDB` via `mapUserFromDB()`.
 */
export interface User {
    id: string;
    name: string;
    role: UserRole;
    phone?: string;
    email: string;
    address?: string;
    city?: string;
    state?: string;
    shopName?: string;                 // Pharmacy or distributor business name
    partnerId?: string;                // Auto-generated unique ID shown on identity card
    linkedDistributorId?: string;      // Pharmacy → Distributor relationship
    gstNumber?: string;
    licenseNumber?: string;
    couponCode?: string;               // Referral/promo code used during signup
    kycStatus?: KycStatus;
    ecoCoins: number;                  // Current eco-coin balance
    createdAt?: string;
}

// ─── Database types (snake_case — matches Supabase `profiles` table) ─────────

/**
 * Raw profile row from Supabase. Fields use snake_case to match Postgres columns.
 * Never used directly in UI — always converted to `User` first.
 */
export interface UserDB {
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
    linked_distributor_id?: string;
    referral_code?: string;            // Unique code this user can share for referrals
    gst_number?: string;
    license_number?: string;
    coupon_code?: string;
    kyc_status?: KycStatus;
    eco_coins: number;
    created_at: string;
}

// ─── Auth-related DTOs ───────────────────────────────────────────────────────

/** Shape of the AuthContext state. */
export interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isOnboarded: boolean;
}

/** Data required to create a new account (collected across signup screens). */
export interface SignUpData {
    email: string;
    password: string;
    role: UserRole;
    name: string;
    phone: string;
    gstNumber?: string;
    licenseNumber?: string;
    address?: string;
    city?: string;
}

/** Fields that can be updated on the profile screen. */
export interface ProfileUpdateData {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    gstNumber?: string;
    licenseNumber?: string;
}

// ─── Mapper ──────────────────────────────────────────────────────────────────

/**
 * Converts a Supabase `profiles` row (snake_case) to the app's `User` shape (camelCase).
 * Centralizes the mapping so column renames only need updating in one place.
 */
export function mapUserFromDB(dbUser: UserDB): User {
    return {
        id: dbUser.id,
        name: dbUser.name,
        role: dbUser.role,
        phone: dbUser.phone,
        email: dbUser.email,
        address: dbUser.address,
        city: dbUser.city,
        state: dbUser.state,
        shopName: dbUser.shop_name,
        partnerId: dbUser.partner_id,
        linkedDistributorId: dbUser.linked_distributor_id,
        gstNumber: dbUser.gst_number,
        licenseNumber: dbUser.license_number,
        couponCode: dbUser.coupon_code,
        kycStatus: dbUser.kyc_status,
        ecoCoins: dbUser.eco_coins,
        createdAt: dbUser.created_at,
    };
}
