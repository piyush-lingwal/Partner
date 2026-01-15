import { useEffect, useState, useCallback } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { realtimeSubscriptions } from '../services/supabase';
import { orderApi, notificationApi, stockApi } from '../services/api';
import { Order, Notification, StockItem, UserRole } from '../services/types';

interface UseRealtimeOrdersResult {
    orders: Order[];
    isLoading: boolean;
    refetch: () => Promise<void>;
}

interface UseRealtimeNotificationsResult {
    notifications: Notification[];
    unreadCount: number;
    isLoading: boolean;
    refetch: () => Promise<void>;
    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
}

interface UseRealtimeStockResult {
    stockItems: StockItem[];
    isLoading: boolean;
    refetch: () => Promise<void>;
    updateStock: (stockId: string, quantity: number) => Promise<boolean>;
}

// Hook for realtime order updates
export function useRealtimeOrders(userId: string | undefined, role: UserRole | undefined): UseRealtimeOrdersResult {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        if (!userId || !role) return;

        setIsLoading(true);
        try {
            const data = await orderApi.getOrders(userId, role);
            setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    }, [userId, role]);

    useEffect(() => {
        if (!userId || !role) return;

        fetchOrders();

        // Subscribe to realtime updates
        const channel = realtimeSubscriptions.subscribeToOrders(
            userId,
            role,
            (payload) => {
                console.log('Order update received:', payload);
                // Refetch orders when any change occurs
                fetchOrders();
            }
        );

        return () => {
            realtimeSubscriptions.unsubscribe(channel);
        };
    }, [userId, role, fetchOrders]);

    return {
        orders,
        isLoading,
        refetch: fetchOrders,
    };
}

// Hook for realtime notification updates
export function useRealtimeNotifications(userId: string | undefined): UseRealtimeNotificationsResult {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = useCallback(async () => {
        if (!userId) return;

        setIsLoading(true);
        try {
            const data = await notificationApi.getNotifications(userId);
            setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (!userId) return;

        fetchNotifications();

        // Subscribe to realtime updates
        const channel = realtimeSubscriptions.subscribeToNotifications(
            userId,
            (payload) => {
                console.log('New notification received:', payload);
                // Add new notification to the top
                if (payload.new) {
                    setNotifications(prev => [payload.new as Notification, ...prev]);
                }
            }
        );

        return () => {
            realtimeSubscriptions.unsubscribe(channel);
        };
    }, [userId, fetchNotifications]);

    const markAsRead = async (id: string) => {
        await notificationApi.markAsRead(id);
        setNotifications(prev =>
            prev.map(n => (n.id === id ? { ...n, read: true } : n))
        );
    };

    const markAllAsRead = async () => {
        if (!userId) return;
        await notificationApi.markAllAsRead(userId);
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return {
        notifications,
        unreadCount,
        isLoading,
        refetch: fetchNotifications,
        markAsRead,
        markAllAsRead,
    };
}

// Hook for realtime stock updates (distributors only)
export function useRealtimeStock(distributorId: string | undefined): UseRealtimeStockResult {
    const [stockItems, setStockItems] = useState<StockItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchStock = useCallback(async () => {
        if (!distributorId) return;

        setIsLoading(true);
        try {
            const data = await stockApi.getStockItems(distributorId);
            setStockItems(data);
        } catch (error) {
            console.error('Error fetching stock:', error);
        } finally {
            setIsLoading(false);
        }
    }, [distributorId]);

    useEffect(() => {
        if (!distributorId) return;

        fetchStock();

        // Subscribe to realtime updates
        const channel = realtimeSubscriptions.subscribeToStock(
            distributorId,
            (payload) => {
                console.log('Stock update received:', payload);
                fetchStock();
            }
        );

        return () => {
            realtimeSubscriptions.unsubscribe(channel);
        };
    }, [distributorId, fetchStock]);

    const updateStock = async (stockId: string, quantity: number): Promise<boolean> => {
        const result = await stockApi.updateStock(stockId, quantity);
        if (result.success) {
            // Optimistically update local state
            setStockItems(prev =>
                prev.map(s => (s.id === stockId ? { ...s, current_stock: quantity, last_updated: new Date().toISOString() } : s))
            );
        }
        return result.success;
    };

    return {
        stockItems,
        isLoading,
        refetch: fetchStock,
        updateStock,
    };
}
