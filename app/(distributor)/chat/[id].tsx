import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../../context/AuthContext';
import { chatApi } from '../../../services/api';
import { realtimeSubscriptions } from '../../../services/supabase';
import { Message, Conversation } from '../../../services/types';
import { distributorColors, distributorGradients, sharedColors } from '../../../theme/colors';

/**
 * Distributor Chat Thread Screen
 *
 * Full chat message view for a specific conversation.
 * Messages are displayed in a FlatList with the user's messages on the right
 * and the other participant's messages on the left.
 * Real-time updates via Supabase Realtime subscriptions.
 */
export default function DistributorChatThreadScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const router = useRouter();
    const flatListRef = useRef<FlatList>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    // Fetch conversation details + messages
    useEffect(() => {
        const loadChat = async () => {
            if (!id || !user?.id) return;
            try {
                // Fetch messages
                const msgs = await chatApi.getMessages(id);
                setMessages(msgs);

                // Fetch conversation list to get the other user's details
                const convos = await chatApi.getConversations(user.id, 'distributor');
                const currentConvo = convos.find((c) => c.id === id);
                if (currentConvo) {
                    setConversation(currentConvo);
                }
            } catch (error) {
                console.error('Error loading chat:', error);
            } finally {
                setLoading(false);
            }
        };

        loadChat();
    }, [id, user?.id]);

    // Realtime subscription for new messages
    useEffect(() => {
        if (!id) return;

        const channel = realtimeSubscriptions.subscribeToMessages(id, (payload) => {
            const newMsg = payload.new as Message;
            // Only add if it's not from us (we already add our own optimistically)
            if (newMsg.sender_id !== user?.id) {
                setMessages((prev) => [...prev, newMsg]);
            }
        });

        return () => {
            realtimeSubscriptions.unsubscribe(channel);
        };
    }, [id, user?.id]);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages.length]);

    const handleSend = useCallback(async () => {
        if (!inputText.trim() || !id || !user?.id || sending) return;

        const content = inputText.trim();
        setInputText('');
        setSending(true);

        // Optimistic update
        const optimisticMsg: Message = {
            id: `temp-${Date.now()}`,
            conversation_id: id,
            sender_id: user.id,
            content,
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, optimisticMsg]);

        try {
            const result = await chatApi.sendMessage(id, user.id, content);
            if (result.success && result.message) {
                // Replace optimistic with real message
                setMessages((prev) =>
                    prev.map((m) => (m.id === optimisticMsg.id ? result.message! : m))
                );
            }
        } catch (error) {
            console.error('Error sending message:', error);
            // Remove optimistic message on failure
            setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
        } finally {
            setSending(false);
        }
    }, [inputText, id, user?.id, sending]);

    const formatMessageTime = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDateSeparator = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const shouldShowDateSeparator = (index: number) => {
        if (index === 0) return true;
        const currentDate = new Date(messages[index].created_at).toDateString();
        const prevDate = new Date(messages[index - 1].created_at).toDateString();
        return currentDate !== prevDate;
    };

    const renderMessage = ({ item, index }: { item: Message; index: number }) => {
        const isOwn = item.sender_id === user?.id;
        const showDate = shouldShowDateSeparator(index);

        return (
            <View>
                {showDate && (
                    <View style={styles.dateSeparator}>
                        <View style={styles.dateLine} />
                        <Text style={styles.dateText}>
                            {formatDateSeparator(item.created_at)}
                        </Text>
                        <View style={styles.dateLine} />
                    </View>
                )}
                <View
                    style={[
                        styles.messageBubbleContainer,
                        isOwn ? styles.ownBubbleContainer : styles.otherBubbleContainer,
                    ]}
                >
                    <View
                        style={[
                            styles.messageBubble,
                            isOwn ? styles.ownBubble : styles.otherBubble,
                        ]}
                    >
                        <Text
                            style={[
                                styles.messageText,
                                isOwn ? styles.ownMessageText : styles.otherMessageText,
                            ]}
                        >
                            {item.content}
                        </Text>
                        <Text
                            style={[
                                styles.messageTime,
                                isOwn ? styles.ownMessageTime : styles.otherMessageTime,
                            ]}
                        >
                            {formatMessageTime(item.created_at)}
                        </Text>
                    </View>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={distributorColors.primary[500]} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <LinearGradient colors={distributorGradients.primary as [string, string]} style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <ArrowLeft size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerName} numberOfLines={1}>
                        {conversation?.other_user_name || 'Chat'}
                    </Text>
                    {conversation?.other_user_shop ? (
                        <Text style={styles.headerShop} numberOfLines={1}>
                            {conversation.other_user_shop}
                        </Text>
                    ) : null}
                </View>
            </LinearGradient>

            {/* Messages */}
            <KeyboardAvoidingView
                style={styles.chatContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.messagesList}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyChat}>
                            <Text style={styles.emptyChatText}>
                                Say hello! 👋
                            </Text>
                            <Text style={styles.emptyChatSubtext}>
                                Start a conversation with {conversation?.other_user_name || 'your partner'}
                            </Text>
                        </View>
                    }
                />

                {/* Input Bar */}
                <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.textInput}
                            placeholder="Type a message..."
                            placeholderTextColor={sharedColors.text.tertiary}
                            value={inputText}
                            onChangeText={setInputText}
                            multiline
                            maxLength={500}
                            onSubmitEditing={handleSend}
                            returnKeyType="send"
                        />
                    </View>
                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            (!inputText.trim() || sending) && styles.sendButtonDisabled,
                        ]}
                        onPress={handleSend}
                        disabled={!inputText.trim() || sending}
                        activeOpacity={0.7}
                    >
                        <LinearGradient
                            colors={
                                inputText.trim() && !sending
                                    ? (distributorGradients.primary as [string, string])
                                    : ([sharedColors.neutral[200], sharedColors.neutral[300]] as [string, string])
                            }
                            style={styles.sendButtonGradient}
                        >
                            {sending ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Send size={18} color="#FFFFFF" />
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: sharedColors.background.secondary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerInfo: {
        flex: 1,
    },
    headerName: {
        fontSize: 18,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
    },
    headerShop: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: 'rgba(255,255,255,0.8)',
        marginTop: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    chatContainer: {
        flex: 1,
    },
    messagesList: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        flexGrow: 1,
        justifyContent: 'flex-end',
    },
    dateSeparator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 16,
    },
    dateLine: {
        flex: 1,
        height: 1,
        backgroundColor: sharedColors.border.light,
    },
    dateText: {
        fontSize: 11,
        fontFamily: 'Inter-Medium',
        color: sharedColors.text.tertiary,
        marginHorizontal: 12,
    },
    messageBubbleContainer: {
        marginBottom: 6,
        maxWidth: '80%',
    },
    ownBubbleContainer: {
        alignSelf: 'flex-end',
    },
    otherBubbleContainer: {
        alignSelf: 'flex-start',
    },
    messageBubble: {
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    ownBubble: {
        backgroundColor: distributorColors.primary[500],
        borderBottomRightRadius: 4,
    },
    otherBubble: {
        backgroundColor: '#FFFFFF',
        borderBottomLeftRadius: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    messageText: {
        fontSize: 15,
        fontFamily: 'Inter-Regular',
        lineHeight: 20,
    },
    ownMessageText: {
        color: '#FFFFFF',
    },
    otherMessageText: {
        color: sharedColors.text.primary,
    },
    messageTime: {
        fontSize: 10,
        fontFamily: 'Inter-Medium',
        marginTop: 4,
    },
    ownMessageTime: {
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'right',
    },
    otherMessageTime: {
        color: sharedColors.text.tertiary,
    },
    emptyChat: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyChatText: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
        color: sharedColors.text.primary,
        marginBottom: 8,
    },
    emptyChatSubtext: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: sharedColors.text.secondary,
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: sharedColors.border.light,
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: sharedColors.background.tertiary,
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: Platform.OS === 'ios' ? 10 : 6,
        marginRight: 8,
        maxHeight: 100,
    },
    textInput: {
        fontSize: 15,
        fontFamily: 'Inter-Regular',
        color: sharedColors.text.primary,
        minHeight: 22,
        maxHeight: 80,
    },
    sendButton: {
        marginBottom: 2,
    },
    sendButtonDisabled: {
        opacity: 0.6,
    },
    sendButtonGradient: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
