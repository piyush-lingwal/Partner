/**
 * Notification & Eco-Coin Transaction Types
 *
 * Covers in-app notifications (order updates, promo alerts, etc.)
 * and the eco-coin ledger (earned from sustainable orders, redeemed for rewards).
 */

// ─── App-facing types (camelCase) ────────────────────────────────────────────

/** Categories of notifications — drives icon/color in the notification list. */
export type NotificationType = 'order' | 'reward' | 'stock' | 'system' | 'promo';

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    actionType?: string;               // Deep-link target type (e.g., "order", "reward")
    actionId?: string;                 // ID of the related entity for navigation
}

/** Direction of an eco-coin ledger entry. */
export type EcoTransactionType = 'earned' | 'redeemed';

/** A single eco-coin transaction record. */
export interface EcoTransaction {
    id: string;
    userId: string;
    type: EcoTransactionType;
    amount: number;                    // Always positive; direction indicated by `type`
    description: string;               // Human-readable reason (e.g., "Order #CS-001 - Eco Bonus")
    orderId?: string;                  // Linked order, if the transaction originated from an order
    createdAt: string;
}

// ─── Database types (snake_case — matches Supabase tables) ───────────────────

export interface NotificationDB {
    id: string;
    user_id: string;
    type: NotificationType;
    title: string;
    message: string;
    read: boolean;
    created_at: string;
    action_type?: string;
    action_id?: string;
}

export interface EcoTransactionDB {
    id: string;
    user_id: string;
    type: EcoTransactionType;
    amount: number;
    description: string;
    order_id?: string;
    created_at: string;
}

// ─── Filter & Action DTOs ────────────────────────────────────────────────────

/** Filters for the notifications list screen. */
export interface NotificationFilters {
    type?: NotificationType;
    read?: boolean;
    startDate?: string;
    endDate?: string;
}

/** Payload for batch-marking notifications as read. */
export interface MarkNotificationReadData {
    notificationIds: string[];
}

// ─── Mappers ─────────────────────────────────────────────────────────────────

/** Converts a Supabase notification row to app's camelCase Notification. */
export function mapNotificationFromDB(dbNotification: NotificationDB): Notification {
    return {
        id: dbNotification.id,
        userId: dbNotification.user_id,
        type: dbNotification.type,
        title: dbNotification.title,
        message: dbNotification.message,
        read: dbNotification.read,
        createdAt: dbNotification.created_at,
        actionType: dbNotification.action_type,
        actionId: dbNotification.action_id,
    };
}

/** Converts a Supabase eco_transactions row to app's EcoTransaction. */
export function mapEcoTransactionFromDB(dbTx: EcoTransactionDB): EcoTransaction {
    return {
        id: dbTx.id,
        userId: dbTx.user_id,
        type: dbTx.type,
        amount: dbTx.amount,
        description: dbTx.description,
        orderId: dbTx.order_id,
        createdAt: dbTx.created_at,
    };
}
