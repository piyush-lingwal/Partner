/**
 * Order Types
 *
 * Follows the same dual-interface pattern as user.types.ts:
 * - `Order` / `OrderItem` (camelCase) — used in UI components
 * - `OrderDB` / `OrderItemDB` (snake_case) — Supabase `orders` table schema
 *
 * Orders flow through a defined lifecycle: pending → accepted → processing →
 * packed → dispatched → delivered (or rejected/cancelled at any stage).
 */

// ─── App-facing types ────────────────────────────────────────────────────────

/**
 * Order lifecycle statuses, listed in progression order.
 * The timeline stepper UI renders these sequentially.
 * `rejected` and `cancelled` are terminal states.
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

/** A single line item within an order. */
export interface OrderItem {
    id?: string;
    orderId?: string;
    productId: string;
    productName: string;
    quantity: number;
    fulfilledQty: number;              // Actual shipped qty — may differ if stock was insufficient
    price: number;                     // Per-unit price at time of ordering
    total: number;                     // quantity × price
}

/** A single status-change event in the order's history. */
export interface OrderTimelineEvent {
    status: OrderStatus;
    timestamp: string;
    note?: string;                     // Optional remark (e.g., "Partial fulfillment")
}

/** Complete order record used throughout the app. */
export interface Order {
    id: string;
    orderNumber: string;               // Human-readable reference (e.g., "CS-20260213-0001")
    pharmacyId: string;
    pharmacyName?: string;
    distributorId: string;
    distributorName?: string;
    items: OrderItem[];
    totalAmount: number;
    status: OrderStatus;
    priority: OrderPriority;
    createdAt: string;
    updatedAt: string;
    timeline: OrderTimelineEvent[];    // Chronological log of all status changes
    notes?: string;
}

// ─── Database types (snake_case — matches Supabase `orders` table) ───────────

export interface OrderDB {
    id: string;
    order_number: string;
    pharmacy_id: string;
    pharmacy_name?: string;
    distributor_id: string;
    distributor_name?: string;
    items: OrderItemDB[];
    total_amount: number;
    status: OrderStatus;
    priority: OrderPriority;
    created_at: string;
    updated_at: string;
    timeline: OrderTimelineEvent[];
    notes?: string;
}

export interface OrderItemDB {
    id?: string;
    order_id?: string;
    product_id: string;
    product_name: string;
    quantity: number;
    fulfilled_qty: number;
    price: number;
    total: number;
}

// ─── DTOs for creating/updating orders ───────────────────────────────────────

/** Payload for placing a new order. */
export interface CreateOrderData {
    pharmacyId: string;
    distributorId: string;
    items: Omit<OrderItem, 'id' | 'orderId'>[];   // id and orderId are server-generated
    priority?: OrderPriority;
    notes?: string;
}

/** Fields that can be updated on an existing order (by distributor). */
export interface UpdateOrderData {
    status?: OrderStatus;
    priority?: OrderPriority;
    notes?: string;
}

/** Filters for the order list screen. Supports multi-status filtering. */
export interface OrderFilters {
    status?: OrderStatus | OrderStatus[];
    priority?: OrderPriority;
    startDate?: string;
    endDate?: string;
    searchQuery?: string;
}

// ─── Mappers ─────────────────────────────────────────────────────────────────

/** Converts a Supabase order row to the app's camelCase Order shape. */
export function mapOrderFromDB(dbOrder: OrderDB): Order {
    return {
        id: dbOrder.id,
        orderNumber: dbOrder.order_number,
        pharmacyId: dbOrder.pharmacy_id,
        pharmacyName: dbOrder.pharmacy_name,
        distributorId: dbOrder.distributor_id,
        distributorName: dbOrder.distributor_name,
        items: dbOrder.items.map(mapOrderItemFromDB),
        totalAmount: dbOrder.total_amount,
        status: dbOrder.status,
        priority: dbOrder.priority,
        createdAt: dbOrder.created_at,
        updatedAt: dbOrder.updated_at,
        timeline: dbOrder.timeline,
        notes: dbOrder.notes,
    };
}

export function mapOrderItemFromDB(dbItem: OrderItemDB): OrderItem {
    return {
        id: dbItem.id,
        orderId: dbItem.order_id,
        productId: dbItem.product_id,
        productName: dbItem.product_name,
        quantity: dbItem.quantity,
        fulfilledQty: dbItem.fulfilled_qty,
        price: dbItem.price,
        total: dbItem.total,
    };
}
