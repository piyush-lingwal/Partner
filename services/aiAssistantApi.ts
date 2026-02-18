/**
 * AI Assistant API Service
 * 
 * Connects to the Sakhi AI backend via Supabase Edge Function.
 * The Edge Function fetches user context from the database,
 * builds a prompt with that context, and calls Groq (Llama 3.3).
 * Supports conversation memory by sending chat history.
 */

import { supabase } from './supabase';
import { env } from '../config/env';

export interface AIMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

// ─── Main Send Message Function ─────────────────────────────────────────────

export async function sendMessage(
    userId: string,
    role: 'pharmacy' | 'distributor',
    message: string,
    userName?: string,
    language?: string,
    chatHistory?: AIMessage[],
): Promise<string> {
    try {
        const functionUrl = `${env.SUPABASE_URL}/functions/v1/ai-chat`;

        // Convert chat history to the format Groq expects (last 20 messages)
        const history = (chatHistory || [])
            .filter(m => m.id !== 'welcome') // exclude welcome message
            .slice(-20) // keep last 20 messages
            .map(m => ({ role: m.role, content: m.content }));

        // Use the authenticated user's session token so the Edge Function
        // can verify the caller via JWT. Falls back to anon key if no session.
        const { data: { session } } = await supabase.auth.getSession();
        const accessToken = session?.access_token || env.SUPABASE_ANON_KEY;

        const response = await fetch(functionUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': env.SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
                message,
                userId,
                role,
                userName,
                language: language || 'en',
                history,
            }),
        });

        const text = await response.text();

        let data;
        try {
            data = JSON.parse(text);
        } catch {
            return text || 'Received empty response from AI';
        }

        if (data?.response) {
            return data.response;
        }

        if (data?.error) {
            console.error('AI returned error:', data.error);
            throw new Error(data.error);
        }

        return text || 'No response from AI';
    } catch (err: any) {
        console.error('AI Assistant error:', err);

        // Fallback: try direct Supabase queries for known intents
        const fallbackResponse = await handleFallback(userId, role, message);
        if (fallbackResponse) return fallbackResponse;

        throw err;
    }
}

// ─── Fallback Handler (when Edge Function is unavailable) ────────────────────

async function handleFallback(
    userId: string,
    role: 'pharmacy' | 'distributor',
    message: string,
): Promise<string | null> {
    const lower = message.toLowerCase().trim();

    try {
        // Orders fallback
        if (lower.match(/order|ऑर्डर/)) {
            const column = role === 'pharmacy' ? 'pharmacy_id' : 'distributor_id';
            const { data } = await supabase
                .from('orders')
                .select('id, order_number, status, total_amount, created_at')
                .eq(column, userId)
                .order('created_at', { ascending: false })
                .limit(5);

            if (!data?.length) return '📦 No recent orders found.';

            const lines = data.map((o: any, i: number) => {
                const date = new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                return `${i + 1}. #${o.order_number} — **${o.status}** — ₹${o.total_amount} — ${date}`;
            });
            return `📋 **Your Recent Orders**\n\n${lines.join('\n')}`;
        }

        // Eco balance fallback
        if (lower.match(/eco|coin|balance|बैलेंस/)) {
            const { data } = await supabase
                .from('profiles')
                .select('eco_coins')
                .eq('id', userId)
                .single();

            return `🌿 **EcoCoin Balance:** ${data?.eco_coins || 0} coins`;
        }

        // Product search fallback
        if (lower.match(/search|find|product|प्रोडक्ट|medicine/)) {
            const searchTerm = lower.replace(/search|find|show|products?/gi, '').trim() || 'sanitary';
            const { data } = await supabase
                .from('products')
                .select('name, price, in_stock')
                .ilike('name', `%${searchTerm}%`)
                .limit(5);

            if (!data?.length) return `🔍 No products found for "${searchTerm}".`;

            const lines = data.map((p: any, i: number) =>
                `${i + 1}. **${p.name}** — ₹${p.price} — ${p.in_stock ? '✅ In Stock' : '❌ Out of Stock'}`
            );
            return `🛍️ **Products**\n\n${lines.join('\n')}`;
        }
    } catch {
        // Fallback itself failed, return null
    }

    return null;
}

// ─── Quick Actions ──────────────────────────────────────────────────────────

/** Get suggested quick action chips based on role */
export function getQuickActions(role: 'pharmacy' | 'distributor', isHindi: boolean): { label: string; message: string }[] {
    if (role === 'distributor') {
        return isHindi ? [
            { label: '📦 मेरे ऑर्डर', message: 'मेरे ऑर्डर दिखाओ' },
            { label: '📊 स्टॉक चेक', message: 'मेरा स्टॉक दिखाओ' },
            { label: '🌿 इको बैलेंस', message: 'मेरा इको बैलेंस बताओ' },
            { label: '🔍 प्रोडक्ट खोजें', message: 'सैनिटरी पैड खोजें' },
        ] : [
            { label: '📦 My Orders', message: 'Show my recent orders' },
            { label: '📊 Stock Check', message: 'Show my stock levels' },
            { label: '🌿 Eco Balance', message: 'Check my EcoCoin balance' },
            { label: '🔍 Search', message: 'Search for sanitary pads' },
        ];
    }
    return isHindi ? [
        { label: '📦 मेरे ऑर्डर', message: 'मेरे ऑर्डर दिखाओ' },
        { label: '🌿 इको बैलेंस', message: 'मेरा इको बैलेंस बताओ' },
        { label: '🔍 प्रोडक्ट खोजें', message: 'सैनिटरी पैड खोजें' },
        { label: '❓ मदद', message: 'मदद चाहिए' },
    ] : [
        { label: '📦 My Orders', message: 'Show my recent orders' },
        { label: '🌿 Eco Balance', message: 'Check my EcoCoin balance' },
        { label: '🔍 Search', message: 'Search for sanitary pads' },
        { label: '❓ Help', message: 'Help me' },
    ];
}
