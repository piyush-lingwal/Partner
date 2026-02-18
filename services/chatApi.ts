/**
 * Chat API — conversations & messaging between distributors and pharmacies.
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { Conversation, Message, UserRole } from './types';
import { logger } from '../utils/logger';

export const chatApi = {
    /**
     * Fetch all conversations for a user, joined with the other participant's
     * name and shop name. Sorted by most recent message first.
     */
    getConversations: async (userId: string, role: UserRole): Promise<Conversation[]> => {
        try {
            const { data, error } = await supabase
                .from('conversations')
                .select(`
          *,
          pharmacy:profiles!conversations_pharmacy_id_fkey (name, shop_name, role),
          distributor:profiles!conversations_distributor_id_fkey (name, shop_name, role)
        `)
                .or(`pharmacy_id.eq.${userId},distributor_id.eq.${userId}`)
                .order('last_message_at', { ascending: false, nullsFirst: false });

            if (error) {
                logger.error('Conversations fetch error:', error);
                throw error;
            }

            return (data || []).map((c: any) => {
                // Determine who the "other" participant is
                const isPharmacy = role === 'pharmacy';
                const other = isPharmacy ? c.distributor : c.pharmacy;

                return {
                    id: c.id,
                    pharmacy_id: c.pharmacy_id,
                    distributor_id: c.distributor_id,
                    last_message: c.last_message,
                    last_message_at: c.last_message_at,
                    created_at: c.created_at,
                    other_user_name: other?.name || 'Unknown',
                    other_user_shop: other?.shop_name || '',
                    other_user_role: isPharmacy ? 'distributor' : 'pharmacy',
                } as Conversation;
            });
        } catch (error) {
            logger.error('Error fetching conversations:', error);
            return [];
        }
    },

    /**
     * Find an existing conversation between a pharmacy and distributor,
     * or create a new one if none exists.
     */
    getOrCreateConversation: async (
        pharmacyId: string,
        distributorId: string
    ): Promise<Conversation | null> => {
        try {
            // Try to find existing conversation
            const { data: existing, error: findError } = await supabase
                .from('conversations')
                .select('*')
                .eq('pharmacy_id', pharmacyId)
                .eq('distributor_id', distributorId)
                .maybeSingle();

            if (findError) throw findError;
            if (existing) return existing as Conversation;

            // Create new conversation
            const { data: created, error: createError } = await supabase
                .from('conversations')
                .insert({ pharmacy_id: pharmacyId, distributor_id: distributorId })
                .select()
                .single();

            if (createError) {
                logger.error('Create conversation error:', createError);
                throw createError;
            }

            return created as Conversation;
        } catch (error) {
            logger.error('Error in getOrCreateConversation:', error);
            return null;
        }
    },

    /**
     * Fetch paginated messages for a conversation, newest first.
     * Default page size = 50.
     */
    getMessages: async (
        conversationId: string,
        limit: number = 50,
        offset: number = 0
    ): Promise<Message[]> => {
        try {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('conversation_id', conversationId)
                .order('created_at', { ascending: true })
                .range(offset, offset + limit - 1);

            if (error) {
                logger.error('Messages fetch error:', error);
                throw error;
            }

            return (data || []) as Message[];
        } catch (error) {
            logger.error('Error fetching messages:', error);
            return [];
        }
    },

    /**
     * Send a message in a conversation.
     * Also updates the conversation's last_message and last_message_at.
     */
    sendMessage: async (
        conversationId: string,
        senderId: string,
        content: string
    ): Promise<{ success: boolean; message?: Message }> => {
        try {
            // Insert the message
            const { data: msg, error: msgError } = await supabase
                .from('messages')
                .insert({
                    conversation_id: conversationId,
                    sender_id: senderId,
                    content: content.trim(),
                })
                .select()
                .single();

            if (msgError) {
                logger.error('Send message error:', msgError);
                throw msgError;
            }

            // Update conversation preview
            await supabase
                .from('conversations')
                .update({
                    last_message: content.trim().substring(0, 100),
                    last_message_at: new Date().toISOString(),
                })
                .eq('id', conversationId);

            return { success: true, message: msg as Message };
        } catch (error) {
            logger.error('Error sending message:', error);
            return { success: false };
        }
    },
};
