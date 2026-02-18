/**
 * API & Database Schema Types
 *
 * Defines the generic API response wrappers, pagination helpers,
 * the full Supabase Database type (for typed queries), and
 * Realtime payload shapes.
 */

import { UserDB } from './user.types';
import { OrderDB, OrderItemDB } from './order.types';
import { ProductDB, StockItemDB } from './product.types';
import { NotificationDB, EcoTransactionDB } from './notification.types';
import { Category } from './product.types';

// ─── Generic API Response Wrappers ───────────────────────────────────────────

/**
 * Standard response envelope for all API calls.
 * Ensures callers always check `success` / `error` before accessing `data`.
 */
export interface ApiResponse<T> {
    data: T | null;
    error: ApiError | null;
    success: boolean;
}

export interface ApiError {
    message: string;
    code?: string;
    details?: Record<string, unknown>;
}

/** For list endpoints that support cursor/page-based pagination. */
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasMore: boolean;                  // Convenience flag for infinite-scroll UIs
}

export interface PaginationParams {
    page?: number;
    pageSize?: number;
}

// ─── Supabase Database Schema Type ───────────────────────────────────────────
/**
 * Full Supabase schema type used for type-safe `.from('table')` calls.
 *
 * Each table defines:
 * - `Row` — shape returned by SELECT queries
 * - `Insert` — shape accepted by INSERT (server auto-fills id, timestamps)
 * - `Update` — partial shape for UPDATE (only changed fields needed)
 *
 * References the individual *DB interfaces defined in their respective type files.
 */
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: UserDB;
                Insert: Omit<UserDB, 'id' | 'created_at'> & { id?: string; created_at?: string };
                Update: Partial<Omit<UserDB, 'id'>>;
            };
            products: {
                Row: ProductDB;
                Insert: Omit<ProductDB, 'id'> & { id?: string };
                Update: Partial<Omit<ProductDB, 'id'>>;
            };
            categories: {
                Row: Category;
                Insert: Omit<Category, 'id'> & { id?: string };
                Update: Partial<Omit<Category, 'id'>>;
            };
            orders: {
                Row: OrderDB;
                Insert: Omit<OrderDB, 'id' | 'created_at' | 'updated_at'> & { id?: string };
                Update: Partial<Omit<OrderDB, 'id'>>;
            };
            order_items: {
                Row: OrderItemDB;
                Insert: Omit<OrderItemDB, 'id'> & { id?: string };
                Update: Partial<Omit<OrderItemDB, 'id'>>;
            };
            notifications: {
                Row: NotificationDB;
                Insert: Omit<NotificationDB, 'id' | 'created_at'> & { id?: string };
                Update: Partial<Omit<NotificationDB, 'id'>>;
            };
            stock_items: {
                Row: StockItemDB;
                Insert: Omit<StockItemDB, 'id'> & { id?: string };
                Update: Partial<Omit<StockItemDB, 'id'>>;
            };
            eco_transactions: {
                Row: EcoTransactionDB;
                Insert: Omit<EcoTransactionDB, 'id' | 'created_at'> & { id?: string };
                Update: Partial<Omit<EcoTransactionDB, 'id'>>;
            };
        };
    };
}

// ─── Supabase Realtime Types ─────────────────────────────────────────────────

/**
 * Shape of the payload received from Supabase Realtime Postgres Changes.
 * `new` contains the row after change, `old` contains the row before change.
 */
export interface RealtimePayload<T> {
    commit_timestamp: string;
    errors: null | string[];
    eventType: 'INSERT' | 'UPDATE' | 'DELETE';
    new: T;
    old: T;
    schema: string;
    table: string;
}

// ─── Generic Query Helpers ───────────────────────────────────────────────────

export type SortDirection = 'asc' | 'desc';

/** Type-safe query configuration for building flexible SELECT queries. */
export interface QueryOptions<T> {
    select?: (keyof T)[];
    orderBy?: keyof T;
    orderDirection?: SortDirection;
    limit?: number;
    offset?: number;
}
