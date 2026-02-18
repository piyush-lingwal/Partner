/**
 * Order API — CRUD, status transitions, fulfillment, eco-coin rewards.
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { Order, OrderItem, OrderStatus, UserRole, CartItem } from './types';
import { logger } from '../utils/logger';

export const orderApi = {
    /**
     * Fetch all orders for a user, with related items + pharmacy/distributor names.
     * The `role` param determines which FK column to filter on.
     */
    getOrders: async (userId: string, role: UserRole): Promise<Order[]> => {
        try {
            const column = role === 'pharmacy' ? 'pharmacy_id' : 'distributor_id';

            const { data: orders, error } = await supabase
                .from('orders')
                .select(`
          *,
          order_items (*),
          pharmacy:profiles!orders_pharmacy_id_fkey (name),
          distributor:profiles!orders_distributor_id_fkey (name)
        `)
                .eq(column, userId)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Orders error:', error);
                throw error;
            }

            return (orders || []).map(o => ({
                id: o.id,
                order_number: o.order_number,
                pharmacy_id: o.pharmacy_id,
                pharmacy_name: (o.pharmacy as Record<string, string> | null)?.name || '',
                distributor_id: o.distributor_id,
                distributor_name: (o.distributor as Record<string, string> | null)?.name || '',
                items: (o.order_items || []).map((item: Record<string, unknown>) => ({
                    id: item.id,
                    order_id: item.order_id,
                    product_id: item.product_id,
                    product_name: item.product_name,
                    quantity: item.quantity,
                    fulfilled_qty: item.fulfilled_qty,
                    price: item.price,
                    total: item.total,
                })),
                total_amount: o.total_amount,
                status: o.status as OrderStatus,
                priority: o.priority,
                created_at: o.created_at,
                updated_at: o.updated_at,
                timeline: o.timeline || [],
                notes: o.notes,
            })) as Order[];
        } catch (error) {
            console.error('Error fetching orders:', error);
            return [];
        }
    },

    /**
     * Fetch orders placed BY this user (as buyer).
     * Unlike `getOrders` which filters by role-specific column,
     * this always queries `pharmacy_id` — because `createOrder` stores
     * the ordering user's ID there regardless of their role.
     * Used by the distributor "My Orders" screen.
     */
    getMyOrders: async (userId: string): Promise<Order[]> => {
        try {
            const { data: orders, error } = await supabase
                .from('orders')
                .select(`
          *,
          order_items (*),
          pharmacy:profiles!orders_pharmacy_id_fkey (name),
          distributor:profiles!orders_distributor_id_fkey (name)
        `)
                .eq('pharmacy_id', userId)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('My orders error:', error);
                throw error;
            }

            return (orders || []).map(o => ({
                id: o.id,
                order_number: o.order_number,
                pharmacy_id: o.pharmacy_id,
                pharmacy_name: (o.pharmacy as Record<string, string> | null)?.name || '',
                distributor_id: o.distributor_id,
                distributor_name: (o.distributor as Record<string, string> | null)?.name || '',
                items: (o.order_items || []).map((item: Record<string, unknown>) => ({
                    id: item.id,
                    order_id: item.order_id,
                    product_id: item.product_id,
                    product_name: item.product_name,
                    quantity: item.quantity,
                    fulfilled_qty: item.fulfilled_qty,
                    price: item.price,
                    total: item.total,
                })),
                total_amount: o.total_amount,
                status: o.status as OrderStatus,
                priority: o.priority,
                created_at: o.created_at,
                updated_at: o.updated_at,
                timeline: o.timeline || [],
                notes: o.notes,
            })) as Order[];
        } catch (error) {
            console.error('Error fetching my orders:', error);
            return [];
        }
    },

    /** Fetch a single order with full pharmacy details (for the order detail screen). */
    getOrder: async (orderId: string): Promise<Order | null> => {
        try {
            const { data, error } = await supabase
                .from('orders')
                .select(`
          *,
          order_items (*),
          pharmacy:profiles!orders_pharmacy_id_fkey (name, address, phone, city, shop_name),
          distributor:profiles!orders_distributor_id_fkey (name)
        `)
                .eq('id', orderId)
                .single();

            if (error) {
                console.error('Order error:', error);
                throw error;
            }

            if (!data) return null;

            return {
                id: data.id,
                order_number: data.order_number,
                pharmacy_id: data.pharmacy_id,
                pharmacy_name: (data.pharmacy as Record<string, string> | null)?.name || '',
                pharmacy_address: (data.pharmacy as Record<string, string> | null)?.address || '',
                pharmacy_phone: (data.pharmacy as Record<string, string> | null)?.phone || '',
                pharmacy_city: (data.pharmacy as Record<string, string> | null)?.city || '',
                pharmacy_shop_name: (data.pharmacy as Record<string, string> | null)?.shop_name || '',
                distributor_id: data.distributor_id,
                distributor_name: (data.distributor as Record<string, string> | null)?.name || '',
                items: (data.order_items || []).map((item: Record<string, unknown>) => ({
                    id: item.id,
                    order_id: item.order_id,
                    product_id: item.product_id,
                    product_name: item.product_name,
                    quantity: item.quantity,
                    fulfilled_qty: item.fulfilled_qty,
                    price: item.price,
                    total: item.total,
                })),
                total_amount: data.total_amount,
                status: data.status as OrderStatus,
                priority: data.priority,
                created_at: data.created_at,
                updated_at: data.updated_at,
                timeline: data.timeline || [],
                notes: data.notes,
            } as Order;
        } catch (error) {
            console.error('Error fetching order:', error);
            return null;
        }
    },

    /**
     * Place a new order. Steps:
     * 1. Generate a unique order number (CS-YYYY-<timestamp><random>)
     * 2. Insert the `orders` row with initial 'pending' status
     * 3. Insert all `order_items` with fulfilled_qty = 0
     * 4. Create a notification for the distributor
     */
    createOrder: async (
        pharmacyId: string,
        items: CartItem[],
        distributorId: string
    ): Promise<{ success: boolean; order?: Order; message: string }> => {
        try {
            // Use timestamp + random suffix for uniqueness (avoids collisions from Math.random() alone)
            const timestamp = Date.now().toString(36).toUpperCase();
            const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
            const orderNumber = `CS-${new Date().getFullYear()}-${timestamp}${rand}`;
            const totalAmount = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
            const timeline = [{ status: 'pending', timestamp: new Date().toISOString() }];

            // Create order
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert({
                    order_number: orderNumber,
                    pharmacy_id: pharmacyId,
                    distributor_id: distributorId,
                    total_amount: totalAmount,
                    status: 'pending',
                    priority: 'normal',
                    timeline,
                })
                .select()
                .single();

            if (orderError) {
                console.error('Create order error:', orderError);
                throw orderError;
            }

            // Create order items
            const orderItems = items.map(item => ({
                order_id: order.id,
                product_id: item.product.id,
                product_name: item.product.name,
                quantity: item.quantity,
                fulfilled_qty: 0,
                price: item.product.price,
                total: item.product.price * item.quantity,
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) {
                console.error('Create order items error:', itemsError);
                throw itemsError;
            }

            // Create notification for distributor (only if order is routed to one)
            if (distributorId) {
                await supabase.from('notifications').insert({
                    user_id: distributorId,
                    type: 'order',
                    title: 'New Order Received',
                    message: `New order ${orderNumber} received for ₹${totalAmount.toFixed(2)}`,
                    action_type: 'order',
                    action_id: order.id,
                });
            }

            return {
                success: true,
                order: {
                    ...order,
                    items: orderItems,
                    pharmacy_name: '',
                    distributor_name: '',
                } as Order,
                message: 'Order placed successfully'
            };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to create order';
            logger.error('Error creating order:', error);
            return { success: false, message };
        }
    },

    /**
     * Advance (or reject/cancel) an order's status.
     *
     * Business rules:
     * - Forward-only transitions: pending → accepted → processing → packed → dispatched → delivered
     * - 'rejected' and 'cancelled' can be set from any state
     * - Backward transitions are blocked
     * - On 'delivered': awards 2% eco-coin commission to the distributor
     * - Always appends an entry to the order's timeline array
     * - Always notifies the pharmacy about the status change
     */
    updateOrderStatus: async (
        orderId: string,
        status: OrderStatus,
        note?: string
    ): Promise<{ success: boolean; message: string }> => {
        try {
            // Valid status progression order
            const statusOrder: OrderStatus[] = ['pending', 'accepted', 'processing', 'packed', 'dispatched', 'delivered'];

            // Get current order to update timeline
            const { data: currentOrder } = await supabase
                .from('orders')
                .select('status, timeline, pharmacy_id, distributor_id, order_number, total_amount')
                .eq('id', orderId)
                .single();

            if (!currentOrder) {
                return { success: false, message: 'Order not found' };
            }

            // Prevent backwards transitions (except 'rejected' which can come from any state)
            if (status !== 'rejected' && status !== 'cancelled') {
                const currentIndex = statusOrder.indexOf(currentOrder.status as OrderStatus);
                const newIndex = statusOrder.indexOf(status);
                if (currentIndex >= 0 && newIndex >= 0 && newIndex <= currentIndex) {
                    return { success: false, message: `Order is already at '${currentOrder.status}' status` };
                }
            }

            const timeline = currentOrder?.timeline || [];
            timeline.push({ status, timestamp: new Date().toISOString(), note });

            const { error } = await supabase
                .from('orders')
                .update({
                    status,
                    timeline,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', orderId);

            if (error) {
                console.error('Update order status error:', error);
                throw error;
            }

            // Award 2% eco coins commission to distributor on delivery
            if (status === 'delivered' && currentOrder.distributor_id && currentOrder.total_amount) {
                const commission = Math.round(currentOrder.total_amount * 0.02);
                if (commission > 0) {
                    await supabase.rpc('add_eco_coins', {
                        p_user_id: currentOrder.distributor_id,
                        p_amount: commission,
                        p_description: `2% commission on order ${currentOrder.order_number}`,
                        p_order_id: orderId,
                    });
                }
            }

            // ── Stock auto-update on delivery ──────────────────────────
            // When a distributor places an order (they're stored as pharmacy_id)
            // and it's delivered, auto-increase their stock levels.
            // Uses upsert: increment existing stock_item or create a new one.
            if (status === 'delivered') {
                try {
                    // Check if the buyer is a distributor (their ID is in pharmacy_id)
                    const { data: buyerProfile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', currentOrder.pharmacy_id)
                        .single();

                    if (buyerProfile?.role === 'distributor') {
                        // Fetch order items to know which products and quantities to update
                        const { data: orderItems } = await supabase
                            .from('order_items')
                            .select('product_id, product_name, quantity')
                            .eq('order_id', orderId);

                        if (orderItems && orderItems.length > 0) {
                            for (const item of orderItems) {
                                // Check if stock_item already exists for this distributor + product
                                const { data: existingStock } = await supabase
                                    .from('stock_items')
                                    .select('id, current_stock')
                                    .eq('distributor_id', currentOrder.pharmacy_id)
                                    .eq('product_id', item.product_id)
                                    .single();

                                if (existingStock) {
                                    // Increment existing stock
                                    await supabase
                                        .from('stock_items')
                                        .update({
                                            current_stock: existingStock.current_stock + item.quantity,
                                            last_updated: new Date().toISOString(),
                                        })
                                        .eq('id', existingStock.id);
                                } else {
                                    // Create new stock entry — fetch product details for metadata
                                    const { data: product } = await supabase
                                        .from('products')
                                        .select('name, category, unit')
                                        .eq('id', item.product_id)
                                        .single();

                                    await supabase.from('stock_items').insert({
                                        distributor_id: currentOrder.pharmacy_id,
                                        product_id: item.product_id,
                                        product_name: product?.name || item.product_name,
                                        category: product?.category || 'General',
                                        current_stock: item.quantity,
                                        min_stock: 10,
                                        max_stock: 500,
                                        unit: product?.unit || 'units',
                                    });
                                }
                            }
                        }
                    }
                } catch (stockError) {
                    // Stock update failure should NOT block order delivery
                    // Log it but let the order status change succeed
                    logger.error('Stock auto-update failed (non-blocking):', stockError);
                }
            }

            // Create notification for pharmacy
            if (currentOrder?.pharmacy_id) {
                await supabase.from('notifications').insert({
                    user_id: currentOrder.pharmacy_id,
                    type: 'order',
                    title: `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
                    message: `Your order ${currentOrder.order_number} has been ${status}`,
                    action_type: 'order',
                    action_id: orderId,
                });
            }

            return { success: true, message: `Order ${status}` };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to update order';
            logger.error('Error updating order status:', error);
            return { success: false, message };
        }
    },

    /**
     * Update the fulfilled quantities for items in an order.
     * Called by the distributor when packing — may partially fulfill items
     * if stock is insufficient.
     */
    fulfillOrder: async (
        orderId: string,
        fulfilledItems: { productId: string; quantity: number }[]
    ): Promise<{ success: boolean; message: string }> => {
        try {
            for (const fi of fulfilledItems) {
                const { error } = await supabase
                    .from('order_items')
                    .update({ fulfilled_qty: fi.quantity })
                    .eq('order_id', orderId)
                    .eq('product_id', fi.productId);

                if (error) {
                    console.error('Fulfill item error:', error);
                    throw error;
                }
            }
            return { success: true, message: 'Order fulfillment updated' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to update fulfillment';
            logger.error('Error fulfilling order:', error);
            return { success: false, message };
        }
    },
};
