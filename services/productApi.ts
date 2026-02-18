/**
 * Product API — catalog browsing (read-only for pharmacies).
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { Product, Category } from './types';
import { sanitizeLikeInput } from '../utils/validation';

export const productApi = {
    /** Fetch all product categories, sorted alphabetically. */
    getCategories: async (): Promise<Category[]> => {
        try {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('name');

            if (error) {
                console.error('Categories error:', error);
                throw error;
            }
            return data || [];
        } catch (error) {
            console.error('Error fetching categories:', error);
            return [];
        }
    },

    /**
     * Fetch products with optional category filter and search query.
     * Search uses case-insensitive LIKE across name, brand, and description.
     * User input is sanitized to prevent SQL-like injection via special chars (%, _).
     */
    getProducts: async (category?: string, search?: string): Promise<Product[]> => {
        try {
            let query = supabase.from('products').select('*');

            if (category) {
                query = query.eq('category', category);
            }

            if (search) {
                const sanitized = sanitizeLikeInput(search);
                query = query.or(`name.ilike.%${sanitized}%,brand.ilike.%${sanitized}%,description.ilike.%${sanitized}%`);
            }

            const { data, error } = await query.order('name');

            if (error) {
                console.error('Products error:', error);
                throw error;
            }

            return (data || []).map(p => ({
                id: p.id,
                name: p.name,
                brand: p.brand,
                category: p.category,
                description: p.description,
                price: p.price,
                mrp: p.mrp,
                unit: p.unit,
                min_order_qty: p.min_order_qty,
                in_stock: p.in_stock,
                stock_qty: p.stock_qty,
                image: p.image,
                tags: p.tags || [],
            })) as Product[];
        } catch (error) {
            console.error('Error fetching products:', error);
            return [];
        }
    },

    getProduct: async (id: string): Promise<Product | null> => {
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();

            if (error) {
                console.error('Product error:', error);
                throw error;
            }

            return data ? {
                id: data.id,
                name: data.name,
                brand: data.brand,
                category: data.category,
                description: data.description,
                price: data.price,
                mrp: data.mrp,
                unit: data.unit,
                min_order_qty: data.min_order_qty,
                in_stock: data.in_stock,
                stock_qty: data.stock_qty,
                image: data.image,
                tags: data.tags || [],
            } as Product : null;
        } catch (error) {
            console.error('Error fetching product:', error);
            return null;
        }
    },
};
