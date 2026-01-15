import { supabase } from './supabase';
import {
  User,
  Product,
  Order,
  OrderItem,
  Notification,
  StockItem,
  EcoTransaction,
  Category,
  CartItem,
  UserRole,
  OrderStatus,
} from './types';

// =====================================================
// AUTH API
// =====================================================
export const authApi = {
  sendOTP: async (phone: string): Promise<{ success: boolean; message: string }> => {
    if (phone.length !== 10) {
      return { success: false, message: 'Invalid phone number. Please enter 10 digits.' };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: `+91${phone}`
      });

      if (error) {
        console.error('OTP Error:', error);
        return { success: false, message: error.message };
      }
      return { success: true, message: 'OTP sent successfully' };
    } catch (error: any) {
      console.error('OTP Exception:', error);
      return { success: false, message: error.message || 'Failed to send OTP' };
    }
  },

  verifyOTP: async (phone: string, otp: string): Promise<{ success: boolean; user?: User; message: string }> => {
    if (otp.length !== 6) {
      return { success: false, message: 'Invalid OTP. Please enter 6 digits.' };
    }

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: `+91${phone}`,
        token: otp,
        type: 'sms',
      });

      if (error) {
        console.error('Verify OTP Error:', error);
        return { success: false, message: error.message };
      }

      // Fetch user profile
      if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
        }

        return {
          success: true,
          user: profile as User,
          message: 'Login successful'
        };
      }

      return { success: true, message: 'Login successful' };
    } catch (error: any) {
      console.error('Verify OTP Exception:', error);
      return { success: false, message: error.message || 'Verification failed' };
    }
  },

  signInWithEmail: async (email: string, password: string): Promise<{ success: boolean; user?: User; message: string }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        return {
          success: true,
          user: profile as User,
          message: 'Login successful'
        };
      }

      return { success: true, message: 'Login successful' };
    } catch (error: any) {
      return { success: false, message: error.message || 'Login failed' };
    }
  },

  signUpWithEmail: async (
    email: string,
    password: string,
    role: UserRole,
    name: string,
    phone: string
  ): Promise<{ success: boolean; user?: User; message: string }> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
            phone,
          },
        },
      });

      if (error) {
        return { success: false, message: error.message };
      }

      // Profile is auto-created by trigger, but update with full details
      if (data.user) {
        const couponCode = role === 'distributor'
          ? `CARE${Math.random().toString(36).substring(2, 8).toUpperCase()}`
          : null;

        const { data: profile, error: updateError } = await supabase
          .from('profiles')
          .update({
            name,
            phone,
            role,
            kyc_status: role === 'distributor' ? 'pending' : null,
            coupon_code: couponCode,
          })
          .eq('id', data.user.id)
          .select()
          .single();

        if (updateError) {
          console.error('Profile update error:', updateError);
        }

        return {
          success: true,
          user: profile as User,
          message: 'Account created successfully'
        };
      }

      return { success: true, message: 'Account created successfully' };
    } catch (error: any) {
      return { success: false, message: error.message || 'Sign up failed' };
    }
  },

  logout: async (): Promise<{ success: boolean }> => {
    try {
      await supabase.auth.signOut();
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false };
    }
  },
};

// =====================================================
// PRODUCT API
// =====================================================
export const productApi = {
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

  getProducts: async (category?: string, search?: string): Promise<Product[]> => {
    try {
      let query = supabase.from('products').select('*');

      if (category) {
        query = query.eq('category', category);
      }

      if (search) {
        query = query.or(`name.ilike.%${search}%,brand.ilike.%${search}%,description.ilike.%${search}%`);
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

// =====================================================
// ORDER API
// =====================================================
export const orderApi = {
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
        pharmacy_name: (o.pharmacy as any)?.name || '',
        distributor_id: o.distributor_id,
        distributor_name: (o.distributor as any)?.name || '',
        items: (o.order_items || []).map((item: any) => ({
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

  getOrder: async (orderId: string): Promise<Order | null> => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*),
          pharmacy:profiles!orders_pharmacy_id_fkey (name),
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
        pharmacy_name: (data.pharmacy as any)?.name || '',
        distributor_id: data.distributor_id,
        distributor_name: (data.distributor as any)?.name || '',
        items: (data.order_items || []).map((item: any) => ({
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

  createOrder: async (
    pharmacyId: string,
    items: CartItem[],
    distributorId: string
  ): Promise<{ success: boolean; order?: Order; message: string }> => {
    try {
      const orderNumber = `CS-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900000) + 100000)}`;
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

      // Create notification for distributor
      await supabase.from('notifications').insert({
        user_id: distributorId,
        type: 'order',
        title: 'New Order Received',
        message: `New order ${orderNumber} received for ₹${totalAmount.toFixed(2)}`,
        action_type: 'order',
        action_id: order.id,
      });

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
    } catch (error: any) {
      console.error('Error creating order:', error);
      return { success: false, message: error.message || 'Failed to create order' };
    }
  },

  updateOrderStatus: async (
    orderId: string,
    status: OrderStatus,
    note?: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      // Get current order to update timeline
      const { data: currentOrder } = await supabase
        .from('orders')
        .select('timeline, pharmacy_id, order_number')
        .eq('id', orderId)
        .single();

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
    } catch (error: any) {
      console.error('Error updating order status:', error);
      return { success: false, message: error.message || 'Failed to update order' };
    }
  },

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
    } catch (error: any) {
      console.error('Error fulfilling order:', error);
      return { success: false, message: error.message || 'Failed to update fulfillment' };
    }
  },
};

// =====================================================
// NOTIFICATION API
// =====================================================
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
      return (data || []) as Notification[];
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  markAsRead: async (notificationId: string): Promise<{ success: boolean }> => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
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
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return { success: false };
    }
  },
};

// =====================================================
// STOCK API
// =====================================================
export const stockApi = {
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
        product_name: s.product_name || (s.product as any)?.name,
        category: s.category || (s.product as any)?.category,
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
    } catch (error: any) {
      console.error('Error updating stock:', error);
      return { success: false, message: error.message || 'Failed to update stock' };
    }
  },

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
    } catch (error: any) {
      console.error('Error adding stock item:', error);
      return { success: false, message: error.message || 'Failed to add stock item' };
    }
  },
};

// =====================================================
// REWARDS API
// =====================================================
export const rewardsApi = {
  getEcoBalance: async (userId: string): Promise<number> => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('eco_coins')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return profile?.eco_coins || 0;
    } catch (error) {
      console.error('Error fetching eco balance:', error);
      return 0;
    }
  },

  getTransactions: async (userId: string): Promise<EcoTransaction[]> => {
    try {
      const { data, error } = await supabase
        .from('eco_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as EcoTransaction[];
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  },

  addEcoCoins: async (
    userId: string,
    amount: number,
    description: string,
    orderId?: string
  ): Promise<{ success: boolean }> => {
    try {
      // Add transaction
      await supabase.from('eco_transactions').insert({
        user_id: userId,
        type: 'earned',
        amount,
        description,
        order_id: orderId,
      });

      // Update user balance
      const { data: profile } = await supabase
        .from('profiles')
        .select('eco_coins')
        .eq('id', userId)
        .single();

      await supabase
        .from('profiles')
        .update({ eco_coins: (profile?.eco_coins || 0) + amount })
        .eq('id', userId);

      return { success: true };
    } catch (error) {
      console.error('Error adding eco coins:', error);
      return { success: false };
    }
  },
};

// =====================================================
// USER API
// =====================================================
export const userApi = {
  getUser: async (userId: string): Promise<User | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data as User;
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  },

  updateUser: async (userId: string, updates: Partial<User>): Promise<{ success: boolean; user?: User }> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return { success: true, user: data as User };
    } catch (error) {
      console.error('Error updating user:', error);
      return { success: false };
    }
  },

  getDistributors: async (): Promise<User[]> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'distributor')
        .eq('kyc_status', 'verified');

      if (error) throw error;
      return (data || []) as User[];
    } catch (error) {
      console.error('Error fetching distributors:', error);
      return [];
    }
  },

  generateCouponCode: (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'CARE-DIST-';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  },
};
