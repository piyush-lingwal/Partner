/**
 * Rewards API — eco-coin balance, transaction history, atomic coin operations.
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { EcoTransaction } from './types';
import { logger } from '../utils/logger';

export const rewardsApi = {
    /** Fetch the user's current eco-coin balance from their profile. */
    getEcoBalance: async (userId: string): Promise<number> => {
        try {
            const { data: profile, error } = await supabase
                .from('profiles')
                .select('eco_coins')
                .eq('id', userId)
                .maybeSingle();

            if (error) throw error;
            return profile?.eco_coins || 0;
        } catch (error) {
            console.error('Error fetching eco balance:', error);
            return 0;
        }
    },

    getTransactions: async (userId: string): Promise<EcoTransaction[]> => {
        try {
            const { data, error } = await supabase
                .from('eco_transactions')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return (data || []) as EcoTransaction[];
        } catch (error) {
            console.error('Error fetching transactions:', error);
            return [];
        }
    },

    /**
     * Award eco-coins to a user via the `add_eco_coins` RPC function.
     * The RPC atomically increments the balance and creates a transaction
     * record, preventing race conditions from concurrent awards.
     */
    addEcoCoins: async (
        userId: string,
        amount: number,
        description: string,
        orderId?: string
    ): Promise<{ success: boolean }> => {
        try {
            // Use RPC for atomic balance update to prevent race conditions
            const { error: rpcError } = await supabase.rpc('add_eco_coins', {
                p_user_id: userId,
                p_amount: amount,
                p_description: description,
                p_order_id: orderId || null,
            });

            if (rpcError) {
                logger.error('Error in add_eco_coins RPC:', rpcError);
                return { success: false };
            }

            return { success: true };
        } catch (error) {
            logger.error('Error adding eco coins:', error);
            return { success: false };
        }
    },
};
