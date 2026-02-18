/**
 * Profile Key Mapper — shared camelCase ↔ snake_case conversion utilities.
 *
 * Centralises the mapping logic previously duplicated in api.ts,
 * AuthContext.tsx, and relationshipApi.ts.  Every service that reads
 * or writes to the `profiles` table should import from here.
 *
 * Only keys whose names differ between JS (camelCase) and DB (snake_case)
 * are listed.  Identical keys (name, email, phone, etc.) pass through
 * unchanged.
 */

import { User } from './types';

// ─── Mapping Tables ──────────────────────────────────────────────────────────

export const CAMEL_TO_SNAKE: Record<string, string> = {
    shopName: 'shop_name',
    partnerId: 'partner_id',
    linkedDistributorId: 'linked_distributor_id',
    gstNumber: 'gst_number',
    licenseNumber: 'license_number',
    couponCode: 'coupon_code',
    kycStatus: 'kyc_status',
    ecoCoins: 'eco_coins',
    createdAt: 'created_at',
};

export const SNAKE_TO_CAMEL: Record<string, string> = {
    shop_name: 'shopName',
    partner_id: 'partnerId',
    linked_distributor_id: 'linkedDistributorId',
    gst_number: 'gstNumber',
    license_number: 'licenseNumber',
    coupon_code: 'couponCode',
    kyc_status: 'kycStatus',
    eco_coins: 'ecoCoins',
    created_at: 'createdAt',
};

// ─── Conversion Functions ────────────────────────────────────────────────────

/** Transform a raw Supabase `profiles` row (snake_case) into an app-level User (camelCase). */
export function toAppUser(dbRow: any): User {
    const user: any = {};
    for (const [key, value] of Object.entries(dbRow)) {
        const appKey = SNAKE_TO_CAMEL[key] || key;
        user[appKey] = value;
    }
    return user as User;
}

/** Convert a Partial<User> update payload into snake_case for Supabase UPDATE. Strips `id`. */
export function toDbUpdates(updates: Partial<User>): Record<string, unknown> {
    const dbUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
        if (key === 'id') continue; // Never overwrite the primary key
        const dbKey = CAMEL_TO_SNAKE[key] || key;
        dbUpdates[dbKey] = value;
    }
    return dbUpdates;
}
