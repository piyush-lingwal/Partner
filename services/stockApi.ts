/**
 * Stock API — distributor inventory management.
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { StockItem } from './types';
import { logger } from '../utils/logger';

export const stockApi = {
    /** Fetch all stock items for a distributor, joining product name/category. */
    getStockItems: async (distributorId: string): Promise<StockItem[]> => {
        try {
            const { data, error } = await supabase
                .from('stock_items')
                .select(`
          *,
          product:products (name, category)
        `)
                .eq('distributor_id', distributorId)
                .order('product_name');

            if (error) {
                console.error('Stock items error:', error);
                throw error;
            }

            return (data || []).map(s => ({
                id: s.id,
                distributor_id: s.distributor_id,
                product_id: s.product_id,
                product_name: s.product_name || (s.product as Record<string, string> | null)?.name,
                category: s.category || (s.product as Record<string, string> | null)?.category,
                current_stock: s.current_stock,
                min_stock: s.min_stock,
                max_stock: s.max_stock,
                unit: s.unit,
                last_updated: s.last_updated,
            })) as StockItem[];
        } catch (error) {
            console.error('Error fetching stock:', error);
            return [];
        }
    },

    updateStock: async (
        stockId: string,
        newQuantity: number
    ): Promise<{ success: boolean; message: string }> => {
        try {
            const { error } = await supabase
                .from('stock_items')
                .update({
                    current_stock: newQuantity,
                    last_updated: new Date().toISOString(),
                })
                .eq('id', stockId);

            if (error) throw error;
            return { success: true, message: 'Stock updated successfully' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to update stock';
            logger.error('Error updating stock:', error);
            return { success: false, message };
        }
    },

    /**
     * Add a new product to the distributor's inventory.
     * Auto-fills product name/category from the products table.
     * Defaults: minStock=10, maxStock=500.
     */
    addStockItem: async (
        distributorId: string,
        productId: string,
        initialStock: number
    ): Promise<{ success: boolean; message: string }> => {
        try {
            // Get product details
            const { data: product } = await supabase
                .from('products')
                .select('name, category, unit')
                .eq('id', productId)
                .single();

            const { error } = await supabase
                .from('stock_items')
                .insert({
                    distributor_id: distributorId,
                    product_id: productId,
                    product_name: product?.name,
                    category: product?.category,
                    current_stock: initialStock,
                    min_stock: 10,
                    max_stock: 500,
                    unit: product?.unit || 'units',
                });

            if (error) throw error;
            return { success: true, message: 'Stock item added successfully' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to add stock item';
            logger.error('Error adding stock item:', error);
            return { success: false, message };
        }
    },
};
