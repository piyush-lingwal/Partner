/**
 * Product & Inventory Types
 *
 * Covers the product catalog (browsed by pharmacies), shopping cart items,
 * product categories, and distributor stock/inventory records.
 *
 * Same dual-interface pattern: App types (camelCase) + DB types (snake_case).
 */

// ─── App-facing types ────────────────────────────────────────────────────────

/** Product catalog item displayed in the pharmacy's product listing. */
export interface Product {
    id: string;
    name: string;
    brand: string;
    category: string;
    description: string;
    price: number;                     // Selling price (after discount)
    mrp: number;                       // Maximum retail price — used to show savings percentage
    unit: string;                      // e.g., "strip", "bottle", "pack"
    minOrderQty: number;              // Enforced minimum in the add-to-cart flow
    inStock: boolean;
    stockQty: number;
    image: string;
    tags: string[];
}

/** Product category for catalog filtering (e.g., "Sanitary Pads", "Menstrual Cups"). */
export interface Category {
    id: string;
    name: string;
    icon: string;                      // Lucide icon identifier
}

/** A product with its selected quantity in the shopping cart. */
export interface CartItem {
    product: Product;
    quantity: number;
}

/** Distributor's inventory record for a single product. */
export interface StockItem {
    id: string;
    distributorId: string;
    productId: string;
    productName?: string;
    category?: string;
    currentStock: number;
    minStock: number;                  // Warning threshold — triggers "Low Stock" badge
    maxStock: number;
    unit?: string;
    lastUpdated: string;
}

// ─── Database types (snake_case — matches Supabase tables) ───────────────────

export interface ProductDB {
    id: string;
    name: string;
    brand: string;
    category: string;
    description: string;
    price: number;
    mrp: number;
    unit: string;
    min_order_qty: number;
    in_stock: boolean;
    stock_qty: number;
    image: string;
    tags: string[];
}

export interface StockItemDB {
    id: string;
    distributor_id: string;
    product_id: string;
    product_name?: string;
    category?: string;
    current_stock: number;
    min_stock: number;
    max_stock: number;
    unit?: string;
    last_updated: string;
}

// ─── Filter & Update DTOs ────────────────────────────────────────────────────

/** Available filters for the product catalog screen. */
export interface ProductFilters {
    category?: string;
    brand?: string;
    inStock?: boolean;
    minPrice?: number;
    maxPrice?: number;
    searchQuery?: string;
    sortBy?: 'name' | 'price' | 'brand';
    sortOrder?: 'asc' | 'desc';
}

/** Fields a distributor can update on their stock items. */
export interface StockUpdateData {
    currentStock?: number;
    minStock?: number;
    maxStock?: number;
}

// ─── Mappers ─────────────────────────────────────────────────────────────────

/** Converts a Supabase product row to the app's camelCase Product shape. */
export function mapProductFromDB(dbProduct: ProductDB): Product {
    return {
        id: dbProduct.id,
        name: dbProduct.name,
        brand: dbProduct.brand,
        category: dbProduct.category,
        description: dbProduct.description,
        price: dbProduct.price,
        mrp: dbProduct.mrp,
        unit: dbProduct.unit,
        minOrderQty: dbProduct.min_order_qty,
        inStock: dbProduct.in_stock,
        stockQty: dbProduct.stock_qty,
        image: dbProduct.image,
        tags: dbProduct.tags,
    };
}

/** Converts a Supabase stock_items row to the app's StockItem shape. */
export function mapStockItemFromDB(dbStock: StockItemDB): StockItem {
    return {
        id: dbStock.id,
        distributorId: dbStock.distributor_id,
        productId: dbStock.product_id,
        productName: dbStock.product_name,
        category: dbStock.category,
        currentStock: dbStock.current_stock,
        minStock: dbStock.min_stock,
        maxStock: dbStock.max_stock,
        unit: dbStock.unit,
        lastUpdated: dbStock.last_updated,
    };
}
