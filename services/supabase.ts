/**
 * Supabase Client & Helper Services
 *
 * Initializes the Supabase client with React Native–compatible storage
 * (AsyncStorage) and exposes thin wrappers around Auth and Realtime APIs.
 *
 * Architecture note: A singleton `supabase` instance is created at module load.
 * All other modules import from here, ensuring one shared client, one shared
 * auth session, and one connection pool for Realtime channels.
 */

import 'react-native-url-polyfill/auto'; // Required: Supabase JS uses URL class, which isn't available natively in RN
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import { env } from '../config/env';

// ─── Singleton Supabase Client ───────────────────────────────────────────────
// `env` values are validated at import time (see config/env.ts).
const supabaseUrl = env.SUPABASE_URL;
const supabaseAnonKey = env.SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,        // Persist session tokens across app restarts
        autoRefreshToken: true,       // Automatically refresh JWT before expiry
        persistSession: true,         // Write session to storage on every change
        detectSessionInUrl: false,    // Disabled — not needed for mobile (no OAuth redirect URLs)
    },
});

// ─── Auth Helper Functions ───────────────────────────────────────────────────
// Thin wrappers around supabase.auth for convenience and consistent return shape.
// These are NOT used in the main app flow (AuthContext uses supabase.auth directly),
// but are available for utility scripts or testing.
export const supabaseAuth = {
    signUp: async (email: string, password: string, metadata?: Record<string, any>) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: metadata, // Stored in auth.users.raw_user_meta_data
            },
        });
        return { data, error };
    },

    signInWithPassword: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        return { data, error };
    },

    signOut: async () => {
        const { error } = await supabase.auth.signOut();
        return { error };
    },

    getSession: async () => {
        const { data, error } = await supabase.auth.getSession();
        return { data, error };
    },

    getUser: async () => {
        const { data, error } = await supabase.auth.getUser();
        return { data, error };
    },

    onAuthStateChange: (callback: (event: string, session: unknown) => void) => {
        return supabase.auth.onAuthStateChange(callback);
    },
};

// ─── Realtime Subscription Helpers ───────────────────────────────────────────
// Each helper creates a Postgres Changes subscription, filtering rows by user/role.
// Callers MUST unsubscribe when the component unmounts to avoid memory leaks.
export const realtimeSubscriptions = {
    /**
     * Subscribe to order changes for a specific user.
     * Filters using the role-appropriate column (pharmacy_id or distributor_id)
     * so each user only receives events for their own orders.
     */
    subscribeToOrders: (
        userId: string,
        role: 'pharmacy' | 'distributor',
        callback: (payload: any) => void
    ): RealtimeChannel => {
        // Pharmacies own orders via pharmacy_id, distributors via distributor_id
        const column = role === 'pharmacy' ? 'pharmacy_id' : 'distributor_id';

        return supabase
            .channel(`orders-changes-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',           // Listen for INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'orders',
                    filter: `${column}=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },

    /**
     * Subscribe to new notifications for a user.
     * Only listens for INSERT events — notifications are append-only.
     */
    subscribeToNotifications: (
        userId: string,
        callback: (payload: any) => void
    ): RealtimeChannel => {
        return supabase
            .channel(`notifications-changes-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',      // Only new notifications, not updates
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },

    /**
     * Subscribe to stock item changes for a distributor.
     * Useful for real-time inventory dashboards.
     */
    subscribeToStock: (
        distributorId: string,
        callback: (payload: any) => void
    ): RealtimeChannel => {
        return supabase
            .channel(`stock-changes-${distributorId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'stock_items',
                    filter: `distributor_id=eq.${distributorId}`,
                },
                callback
            )
            .subscribe();
    },

    /** Remove a Realtime channel and free server resources. */
    unsubscribe: async (channel: RealtimeChannel) => {
        await supabase.removeChannel(channel);
    },

    /**
     * Subscribe to new messages in a specific conversation.
     * Only listens for INSERT events — messages are append-only.
     */
    subscribeToMessages: (
        conversationId: string,
        callback: (payload: any) => void
    ): RealtimeChannel => {
        return supabase
            .channel(`messages-${conversationId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `conversation_id=eq.${conversationId}`,
                },
                callback
            )
            .subscribe();
    },

    /**
     * Subscribe to conversation updates for a user (last_message changes).
     * Listens for UPDATE events on conversations where the user is a participant.
     * Note: Supabase Realtime filters on a single column, so we subscribe to
     * two channels — one for pharmacy_id and one for distributor_id.
     */
    subscribeToConversationUpdates: (
        userId: string,
        role: 'pharmacy' | 'distributor',
        callback: (payload: any) => void
    ): RealtimeChannel => {
        const column = role === 'pharmacy' ? 'pharmacy_id' : 'distributor_id';
        return supabase
            .channel(`conversations-updates-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'conversations',
                    filter: `${column}=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },
};
