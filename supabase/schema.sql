-- CareSakhi Database Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- PROFILES TABLE (extends Supabase auth.users)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('pharmacy', 'distributor')),
    phone TEXT,
    email TEXT,
    address TEXT DEFAULT '',
    city TEXT DEFAULT '',
    state TEXT DEFAULT '',
    shop_name TEXT DEFAULT '',
    referral_code TEXT DEFAULT '',
    partner_id TEXT UNIQUE,
    linked_distributor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    gst_number TEXT,
    license_number TEXT,
    coupon_code TEXT,
    kyc_status TEXT CHECK (kyc_status IN ('pending', 'verified', 'rejected')),
    eco_coins INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_partner_id ON public.profiles(partner_id);
CREATE INDEX IF NOT EXISTS idx_profiles_linked_distributor ON public.profiles(linked_distributor_id);

-- Create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_role TEXT;
    user_kyc TEXT;
    user_partner_id TEXT;
    user_coupon_code TEXT;
BEGIN
    user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'pharmacy');
    
    -- Generate role-specific Partner ID (for admin/display)
    IF user_role = 'distributor' THEN
        user_kyc := 'pending';
        -- Generate Partner ID: D + 8 random alphanumeric chars
        user_partner_id := 'D' || upper(substr(md5(random()::text || NEW.id::text), 1, 8));
    ELSE
        user_kyc := NULL;
        -- Generate Partner ID: P + 8 random alphanumeric chars
        user_partner_id := 'P' || upper(substr(md5(random()::text || NEW.id::text), 1, 8));
    END IF;

    -- Generate separate Coupon Code (8 chars, for referrals/linking)
    user_coupon_code := upper(substr(md5(random()::text || clock_timestamp()::text || NEW.id::text), 1, 8));

    -- Insert profile with separate partner_id and coupon_code
    INSERT INTO public.profiles (id, name, email, phone, role, kyc_status, partner_id, coupon_code)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
        NEW.email,
        NEW.phone,
        user_role,
        user_kyc,
        user_partner_id,
        user_coupon_code
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- PHARMACY-DISTRIBUTOR RELATIONSHIP TRACKING
-- =====================================================
CREATE TABLE IF NOT EXISTS public.pharmacy_distributor_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    distributor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    linked_at TIMESTAMPTZ DEFAULT NOW(),
    unlinked_at TIMESTAMPTZ,
    status TEXT CHECK (status IN ('active', 'inactive')) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_links_pharmacy ON public.pharmacy_distributor_links(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_links_distributor ON public.pharmacy_distributor_links(distributor_id);
CREATE INDEX IF NOT EXISTS idx_links_status ON public.pharmacy_distributor_links(status);

-- =====================================================
-- CATEGORIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- PRODUCTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL,
    mrp NUMERIC(10,2) NOT NULL,
    unit TEXT NOT NULL,
    min_order_qty INTEGER DEFAULT 1,
    in_stock BOOLEAN DEFAULT true,
    stock_qty INTEGER DEFAULT 0,
    image TEXT,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ORDERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT NOT NULL UNIQUE,
    pharmacy_id UUID NOT NULL REFERENCES public.profiles(id),
    distributor_id UUID NOT NULL REFERENCES public.profiles(id),
    total_amount NUMERIC(10,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'processing', 'packed', 'dispatched', 'delivered', 'rejected', 'cancelled')),
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent', 'critical')),
    timeline JSONB DEFAULT '[]',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ORDER ITEMS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id),
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    fulfilled_qty INTEGER DEFAULT 0,
    price NUMERIC(10,2) NOT NULL,
    total NUMERIC(10,2) NOT NULL
);

-- =====================================================
-- NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('order', 'reward', 'stock', 'system', 'promo')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT false,
    action_type TEXT,
    action_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- STOCK ITEMS TABLE (for distributors)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.stock_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    distributor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id),
    product_name TEXT,
    category TEXT,
    current_stock INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 0,
    max_stock INTEGER DEFAULT 100,
    unit TEXT,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ECO TRANSACTIONS TABLE (rewards/loyalty)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.eco_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('earned', 'redeemed')),
    amount INTEGER NOT NULL,
    description TEXT NOT NULL,
    order_id UUID REFERENCES public.orders(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eco_transactions ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Allow users to view other profiles for order info
CREATE POLICY "Users can view profiles for orders" ON public.profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE (orders.pharmacy_id = auth.uid() AND orders.distributor_id = profiles.id)
               OR (orders.distributor_id = auth.uid() AND orders.pharmacy_id = profiles.id)
        )
    );

-- CATEGORIES policies (public read)
CREATE POLICY "Anyone can view categories" ON public.categories
    FOR SELECT USING (true);

-- PRODUCTS policies (public read)
CREATE POLICY "Anyone can view products" ON public.products
    FOR SELECT USING (true);

-- ORDERS policies
CREATE POLICY "Pharmacies can view their orders" ON public.orders
    FOR SELECT USING (pharmacy_id = auth.uid());

CREATE POLICY "Distributors can view their orders" ON public.orders
    FOR SELECT USING (distributor_id = auth.uid());

CREATE POLICY "Pharmacies can create orders" ON public.orders
    FOR INSERT WITH CHECK (pharmacy_id = auth.uid());

CREATE POLICY "Distributors can update orders" ON public.orders
    FOR UPDATE USING (distributor_id = auth.uid());

-- ORDER ITEMS policies
CREATE POLICY "Users can view order items for their orders" ON public.order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND (orders.pharmacy_id = auth.uid() OR orders.distributor_id = auth.uid())
        )
    );

CREATE POLICY "Users can insert order items for their orders" ON public.order_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.pharmacy_id = auth.uid()
        )
    );

-- NOTIFICATIONS policies
CREATE POLICY "Users can view own notifications" ON public.notifications
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON public.notifications
    FOR UPDATE USING (user_id = auth.uid());

-- STOCK ITEMS policies
CREATE POLICY "Distributors can manage their stock" ON public.stock_items
    FOR ALL USING (distributor_id = auth.uid());

-- ECO TRANSACTIONS policies
CREATE POLICY "Users can view own transactions" ON public.eco_transactions
    FOR SELECT USING (user_id = auth.uid());

-- =====================================================
-- CONVERSATIONS TABLE (Chat between pharmacy & distributor)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pharmacy_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    distributor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_message TEXT,
    last_message_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(pharmacy_id, distributor_id)
);

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Users can view their own conversations
CREATE POLICY "Users can view own conversations"
    ON public.conversations FOR SELECT
    USING (auth.uid() = pharmacy_id OR auth.uid() = distributor_id);

-- Users can create conversations they are part of
CREATE POLICY "Users can create own conversations"
    ON public.conversations FOR INSERT
    WITH CHECK (auth.uid() = pharmacy_id OR auth.uid() = distributor_id);

-- Users can update their own conversations (e.g. last_message)
CREATE POLICY "Users can update own conversations"
    ON public.conversations FOR UPDATE
    USING (auth.uid() = pharmacy_id OR auth.uid() = distributor_id);

-- =====================================================
-- MESSAGES TABLE (Individual chat messages)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Users can view messages in their conversations
CREATE POLICY "Users can view messages in own conversations"
    ON public.messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = conversation_id
            AND (c.pharmacy_id = auth.uid() OR c.distributor_id = auth.uid())
        )
    );

-- Users can send messages in their conversations
CREATE POLICY "Users can send messages in own conversations"
    ON public.messages FOR INSERT
    WITH CHECK (
        auth.uid() = sender_id
        AND EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = conversation_id
            AND (c.pharmacy_id = auth.uid() OR c.distributor_id = auth.uid())
        )
    );

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_orders_pharmacy_id ON public.orders(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_orders_distributor_id ON public.orders(distributor_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_stock_items_distributor_id ON public.stock_items(distributor_id);
CREATE INDEX IF NOT EXISTS idx_eco_transactions_user_id ON public.eco_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_conversations_pharmacy_id ON public.conversations(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_conversations_distributor_id ON public.conversations(distributor_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at);

-- =====================================================
-- SEED DATA (Optional - Categories)
-- =====================================================
INSERT INTO public.categories (id, name, icon) VALUES
    (uuid_generate_v4(), 'Menstrual Care', 'heart'),
    (uuid_generate_v4(), 'OTC Medicines', 'pill'),
    (uuid_generate_v4(), 'Personal Care', 'sparkles'),
    (uuid_generate_v4(), 'Baby Care', 'baby'),
    (uuid_generate_v4(), 'Nutrition', 'apple'),
    (uuid_generate_v4(), 'Wellness', 'activity')
ON CONFLICT DO NOTHING;
