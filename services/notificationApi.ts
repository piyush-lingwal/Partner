/**
 * Notification API — in-app notifications (order alerts, promos, etc.).
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { Notification } from './types';

export const notificationApi = {
    getNotifications: async (userId: string): Promise<Notification[]> => {
        try {
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Notifications error:', error);
                throw error;
            }
            return (data || []).map((n: any) => ({
                ...n,
                read: n.is_read ?? false,
            })) as Notification[];
        } catch (error) {
            console.error('Error fetching notifications:', error);
            return [];
        }
    },

    markAsRead: async (notificationId: string): Promise<{ success: boolean }> => {
        try {
            const { error } = await supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('id', notificationId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error marking notification as read:', error);
            return { success: false };
        }
    },

    markAllAsRead: async (userId: string): Promise<{ success: boolean }> => {
        try {
            const { error } = await supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('user_id', userId)
                .eq('is_read', false);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return { success: false };
        }
    },
};
