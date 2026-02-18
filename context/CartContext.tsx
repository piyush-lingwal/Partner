/**
 * Cart Context — client-side shopping cart state for pharmacy users.
 *
 * The cart is stored in memory (React state) and persisted to AsyncStorage
 * so items survive app restarts. Persistence is one-directional:
 * - On mount: load from storage → seed state
 * - On change: state → write to storage
 *
 * The `isLoaded` flag prevents the initial empty state from overwriting
 * stored items before they are loaded.
 *
 * Note: The cart is purely client-side. It is NOT synced to Supabase —
 * it only becomes a server-side order when the user checks out.
 *
 * TODO: Server-side cart synchronization for cross-device persistence.
 * Approach:
 *   1. Create a `carts` table in Supabase (user_id, items JSONB, updated_at)
 *   2. On login → merge server cart with local cart (latest-wins by updated_at)
 *   3. On cart change → debounced upsert to `carts` table (500ms debounce)
 *   4. On logout → clear local cart, keep server cart for next login
 *   5. Add RLS: users can only read/write their own cart row
 * Benefits: cart survives app uninstall/reinstall and works across devices.
 * Priority: Low — current AsyncStorage approach works well for single-device use.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, CartItem } from '../services/types';
import { logger } from '../utils/logger';

const CART_STORAGE_KEY = '@caresakhi_cart';

// ─── Context Shape ───────────────────────────────────────────────────────────
interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;          // Total number of individual items (sums quantities)
  getTotal: () => number;              // Final amount to pay (currently = subtotal, no taxes yet)
  getSubtotal: () => number;           // Sum of (price × quantity) for all items
  getSavings: () => number;            // Sum of (mrp - price) × quantity — shows how much user saves
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false); // Guards against overwriting stored cart

  // On mount: restore cart from AsyncStorage
  useEffect(() => {
    const loadCart = async () => {
      try {
        const stored = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch (error) {
        logger.error('Error loading cart from storage', error);
      } finally {
        setIsLoaded(true);
      }
    };
    loadCart();
  }, []);

  // Whenever items change (after initial load), persist to storage
  useEffect(() => {
    if (!isLoaded) return; // Don't save the initial empty array before loading finishes
    const saveCart = async () => {
      try {
        await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (error) {
        logger.error('Error saving cart to storage', error);
      }
    };
    saveCart();
  }, [items, isLoaded]);

  // ── Cart Operations ─────────────────────────────────────────────────────

  /**
   * Add a product to the cart.
   * If the product already exists, increments its quantity rather than adding a duplicate.
   */
  const addToCart = (product: Product, quantity: number = 1) => {
    setItems(current => {
      const existing = current.find(item => item.product.id === product.id);
      if (existing) {
        // Product already in cart — increment quantity
        return current.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...current, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems(current => current.filter(item => item.product.id !== productId));
  };

  /**
   * Set an absolute quantity for a product.
   * Setting quantity to 0 or less removes the item entirely.
   */
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(current =>
      current.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  // ── Computed Values ─────────────────────────────────────────────────────

  const getItemCount = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  /** Subtotal based on selling price (not MRP). */
  const getSubtotal = () => {
    return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  };

  /** Total savings = difference between MRP and selling price, per item. */
  const getSavings = () => {
    return items.reduce(
      (sum, item) => sum + (item.product.mrp - item.product.price) * item.quantity,
      0
    );
  };

  /** Final amount — currently identical to subtotal (no taxes or delivery charges yet). */
  const getTotal = () => {
    return getSubtotal();
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getItemCount,
        getTotal,
        getSubtotal,
        getSavings,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/** Access the cart context. Must be called from within a `<CartProvider>`. */
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
