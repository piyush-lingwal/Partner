import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import { Database } from './types';

// Supabase configuration
const supabaseUrl = 'https://khcwocevmhhaeyiwrnoy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtoY3dvY2V2bWhoYWV5aXdybm95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyNDQ0NTQsImV4cCI6MjA4MzgyMDQ1NH0.vkIqtfnQM0VfrfMQ_kHXgedZ2w6-WhKrppHA48C1SFs';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

// Auth helper functions
export const supabaseAuth = {
    // Sign up with email and password
    signUp: async (email: string, password: string, metadata?: Record<string, any>) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: metadata,
            },
        });
        return { data, error };
    },

    // Sign in with email and password
    signInWithPassword: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        return { data, error };
    },

    // Sign in with phone OTP
    signInWithOtp: async (phone: string) => {
        const { data, error } = await supabase.auth.signInWithOtp({
            phone: phone.startsWith('+') ? phone : `+91${phone}`,
        });
        return { data, error };
    },

    // Verify phone OTP
    verifyOtp: async (phone: string, token: string) => {
        const { data, error } = await supabase.auth.verifyOtp({
            phone: phone.startsWith('+') ? phone : `+91${phone}`,
            token,
            type: 'sms',
        });
        return { data, error };
    },

    // Sign out
    signOut: async () => {
        const { error } = await supabase.auth.signOut();
        return { error };
    },

    // Get current session
    getSession: async () => {
        const { data, error } = await supabase.auth.getSession();
        return { data, error };
    },

    // Get current user
    getUser: async () => {
        const { data, error } = await supabase.auth.getUser();
        return { data, error };
    },

    // Listen for auth state changes
    onAuthStateChange: (callback: (event: string, session: any) => void) => {
        return supabase.auth.onAuthStateChange(callback);
    },
};

// Realtime subscription helpers
export const realtimeSubscriptions = {
    // Subscribe to order updates
    subscribeToOrders: (
        userId: string,
        role: 'pharmacy' | 'distributor',
        callback: (payload: any) => void
    ): RealtimeChannel => {
        const column = role === 'pharmacy' ? 'pharmacy_id' : 'distributor_id';

        return supabase
            .channel('orders-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'orders',
                    filter: `${column}=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },

    // Subscribe to notification updates
    subscribeToNotifications: (
        userId: string,
        callback: (payload: any) => void
    ): RealtimeChannel => {
        return supabase
            .channel('notifications-changes')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${userId}`,
                },
                callback
            )
            .subscribe();
    },

    // Subscribe to stock updates (for distributors)
    subscribeToStock: (
        distributorId: string,
        callback: (payload: any) => void
    ): RealtimeChannel => {
        return supabase
            .channel('stock-changes')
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

    // Unsubscribe from a channel
    unsubscribe: async (channel: RealtimeChannel) => {
        await supabase.removeChannel(channel);
    },
};
