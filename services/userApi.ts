/**
 * User API — profile CRUD, distributor listing, ID generation.
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { User } from './types';
import { toDbUpdates } from './profileMapper';
import { logger } from '../utils/logger';

export const userApi = {
    getUser: async (userId: string): Promise<User | null> => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;
            return data as User;
        } catch (error) {
            console.error('Error fetching user:', error);
            return null;
        }
    },

    updateUser: async (userId: string, updates: Partial<User>): Promise<{ success: boolean; user?: User }> => {
        try {
            // Convert camelCase keys to snake_case for the database
            const dbUpdates = toDbUpdates(updates);

            const { data, error } = await supabase
                .from('profiles')
                .update(dbUpdates)
                .eq('id', userId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, user: data as unknown as User };
        } catch (error) {
            logger.error('Error updating user:', error);
            return { success: false };
        }
    },

    /** Fetch all verified distributors — used by pharmacies during linking. */
    getDistributors: async (): Promise<User[]> => {
        try {
            // Only select fields needed for linking/display — not everything
            const { data, error } = await supabase
                .from('profiles')
                .select('id, name, partner_id, phone, email, address, city, state')
                .eq('role', 'distributor')
                .eq('kyc_status', 'verified');

            if (error) throw error;
            return (data || []) as unknown as User[];
        } catch (error) {
            logger.error('Error fetching distributors:', error);
            return [];
        }
    },

    /** Generate an 8-character alphanumeric referral/coupon code. */
    generateCouponCode: (): string => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    },

    /** Generate a role-prefixed partner ID (e.g., "D1A2B3C4D" for distributors). */
    generatePartnerId: (role: 'distributor' | 'pharmacy'): string => {
        const prefix = role === 'distributor' ? 'D' : 'P';
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const suffix = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        return `${prefix}${suffix}`;
    },
};
