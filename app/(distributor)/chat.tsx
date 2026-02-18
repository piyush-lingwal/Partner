import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MessageCircle, ChevronRight, UserPlus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { chatApi } from '../../services/api';
import { realtimeSubscriptions } from '../../services/supabase';
import { getLinkedPharmacies } from '../../services/relationshipApi';
import { Conversation } from '../../services/types';
import { User } from '../../services/types';
import { distributorColors, distributorGradients, sharedColors } from '../../theme/colors';

/**
 * Distributor Chat List Screen
 *
 * Shows:
 * 1. Existing conversations (sorted by most recent message)
 * 2. Linked pharmacies that don't have a conversation yet (easy start)
 */
export default function DistributorChatScreen() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const router = useRouter();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [linkedPharmacies, setLinkedPharmacies] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [creatingConvo, setCreatingConvo] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        if (!user?.id) return;
        try {
            const [convos, pharmacies] = await Promise.all([
                chatApi.getConversations(user.id, 'distributor'),
                getLinkedPharmacies(user.id),
            ]);
            setConversations(convos);

            // Filter out pharmacies that already have a conversation
            const convoPharmacyIds = new Set(convos.map((c) => c.pharmacy_id));
            const newPharmacies = pharmacies.filter((p) => !convoPharmacyIds.has(p.id));
            setLinkedPharmacies(newPharmacies);
        } catch (error) {
            console.error('Error fetching chat data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user?.id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Realtime subscription for conversation updates
    useEffect(() => {
        if (!user?.id) return;

        const channel = realtimeSubscriptions.subscribeToConversationUpdates(
            user.id,
            'distributor',
            () => fetchData()
        );

        return () => {
            realtimeSubscriptions.unsubscribe(channel);
        };
    }, [user?.id, fetchData]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchData();
    }, [fetchData]);

    // Start a new conversation with a linked pharmacy
    const handleStartChat = useCallback(
        async (pharmacy: User) => {
            if (!user?.id || creatingConvo) return;
            setCreatingConvo(pharmacy.id);
            try {
                const convo = await chatApi.getOrCreateConversation(pharmacy.id, user.id);
                if (convo) {
                    router.push(`/(distributor)/chat/${convo.id}` as any);
                    // Refresh the list in the background
                    fetchData();
                }
            } catch (error) {
                console.error('Error creating conversation:', error);
            } finally {
                setCreatingConvo(null);
            }
        },
        [user?.id, creatingConvo, fetchData, router]
    );

    const formatTime = (dateStr: string | null) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return t('chat', 'yesterday');
        } else if (diffDays < 7) {
            return date.toLocaleDateString('en-IN', { weekday: 'short' });
        } else {
            return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const renderConversation = ({ item }: { item: Conversation }) => (
        <TouchableOpacity
            style={styles.conversationCard}
            onPress={() => router.push(`/(distributor)/chat/${item.id}` as any)}
            activeOpacity={0.7}
        >
            <LinearGradient
                colors={[distributorColors.primary[100], distributorColors.primary[50]] as [string, string]}
                style={styles.avatar}
            >
                <Text style={styles.avatarText}>
                    {getInitials(item.other_user_name || 'U')}
                </Text>
            </LinearGradient>
            <View style={styles.conversationContent}>
                <View style={styles.conversationHeader}>
                    <Text style={styles.userName} numberOfLines={1}>
                        {item.other_user_name || 'Unknown'}
                    </Text>
                    <Text style={styles.timeText}>
                        {formatTime(item.last_message_at)}
                    </Text>
                </View>
                {item.other_user_shop ? (
                    <Text style={styles.shopName} numberOfLines={1}>
                        {item.other_user_shop}
                    </Text>
                ) : null}
                <Text style={styles.lastMessage} numberOfLines={1}>
                    {item.last_message || t('chat', 'noMessages')}
                </Text>
            </View>
            <ChevronRight size={18} color={sharedColors.neutral[300]} />
        </TouchableOpacity>
    );

    const renderLinkedPharmacy = ({ item }: { item: User }) => (
        <TouchableOpacity
            style={[styles.conversationCard, styles.newContactCard]}
            onPress={() => handleStartChat(item)}
            activeOpacity={0.7}
            disabled={creatingConvo === item.id}
        >
            <LinearGradient
                colors={[distributorColors.primary[200], distributorColors.primary[100]] as [string, string]}
                style={styles.avatar}
            >
                <Text style={styles.avatarText}>
                    {getInitials(item.name || 'U')}
                </Text>
            </LinearGradient>
            <View style={styles.conversationContent}>
                <Text style={styles.userName} numberOfLines={1}>
                    {item.name || 'Unknown'}
                </Text>
                {item.shopName ? (
                    <Text style={styles.shopName} numberOfLines={1}>
                        {item.shopName}
                    </Text>
                ) : null}
                <Text style={styles.newContactLabel}>{t('chat', 'tapToChat')}</Text>
            </View>
            {creatingConvo === item.id ? (
                <ActivityIndicator size="small" color={distributorColors.primary[500]} />
            ) : (
                <UserPlus size={18} color={distributorColors.primary[400]} />
            )}
        </TouchableOpacity>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <LinearGradient
                colors={distributorGradients.light as [string, string]}
                style={styles.emptyIcon}
            >
                <MessageCircle size={40} color={distributorColors.primary[400]} />
            </LinearGradient>
            <Text style={styles.emptyTitle}>{t('chat', 'noConversations')}</Text>
            <Text style={styles.emptySubtitle}>
                {t('chat', 'linkPharmacyHint')}
            </Text>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={distributorColors.primary[500]} />
                    <Text style={styles.loadingText}>{t('common', 'loading')}</Text>
                </View>
            </SafeAreaView>
        );
    }

    const hasData = conversations.length > 0 || linkedPharmacies.length > 0;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <LinearGradient colors={distributorGradients.primary as [string, string]} style={styles.header}>
                <Text style={styles.headerTitle}>💬 {t('chat', 'messages')}</Text>
                <Text style={styles.headerSubtitle}>
                    {conversations.length} {t('chat', 'conversations').toLowerCase()}
                    {linkedPharmacies.length > 0
                        ? ` · ${linkedPharmacies.length} ${t('chat', 'newContacts').toLowerCase()}`
                        : ''}
                </Text>
            </LinearGradient>

            {!hasData ? (
                renderEmpty()
            ) : (
                <FlatList
                    data={[
                        // Section: linked pharmacies without conversations (new contacts)
                        ...linkedPharmacies.map((p) => ({ type: 'new' as const, data: p })),
                        // Section: existing conversations
                        ...conversations.map((c) => ({ type: 'convo' as const, data: c })),
                    ]}
                    renderItem={({ item }) =>
                        item.type === 'new'
                            ? renderLinkedPharmacy({ item: item.data as User })
                            : renderConversation({ item: item.data as Conversation })
                    }
                    keyExtractor={(item) =>
                        item.type === 'new' ? `new-${(item.data as User).id}` : (item.data as Conversation).id
                    }
                    contentContainerStyle={styles.listContent}
                    ListHeaderComponent={
                        linkedPharmacies.length > 0 && conversations.length > 0 ? (
                            <View>
                                <Text style={styles.sectionTitle}>{t('chat', 'newContacts')}</Text>
                            </View>
                        ) : linkedPharmacies.length > 0 ? (
                            <Text style={styles.sectionTitle}>{t('profile', 'linkedPharmacies')}</Text>
                        ) : null
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[distributorColors.primary[500]]}
                            tintColor={distributorColors.primary[500]}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: sharedColors.background.secondary,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerTitle: {
        fontSize: 26,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
    },
    headerSubtitle: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        fontFamily: 'Inter-Medium',
        color: sharedColors.text.secondary,
    },
    sectionTitle: {
        fontSize: 13,
        fontFamily: 'Inter-SemiBold',
        color: sharedColors.text.secondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 10,
        marginTop: 4,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 100,
    },
    conversationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 14,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    newContactCard: {
        borderWidth: 1,
        borderColor: distributorColors.primary[100],
        borderStyle: 'dashed',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: 18,
        fontFamily: 'Inter-Bold',
        color: distributorColors.primary[600],
    },
    conversationContent: {
        flex: 1,
        marginRight: 8,
    },
    conversationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    userName: {
        fontSize: 15,
        fontFamily: 'Inter-SemiBold',
        color: sharedColors.text.primary,
        flex: 1,
        marginRight: 8,
    },
    timeText: {
        fontSize: 11,
        fontFamily: 'Inter-Medium',
        color: sharedColors.text.tertiary,
    },
    shopName: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: distributorColors.primary[500],
        marginTop: 1,
    },
    lastMessage: {
        fontSize: 13,
        fontFamily: 'Inter-Regular',
        color: sharedColors.text.secondary,
        marginTop: 3,
    },
    newContactLabel: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: distributorColors.primary[400],
        marginTop: 3,
        fontStyle: 'italic',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: sharedColors.text.primary,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: sharedColors.text.secondary,
        textAlign: 'center',
        lineHeight: 20,
    },
});
