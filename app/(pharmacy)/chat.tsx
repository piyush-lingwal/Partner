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
import { getLinkedDistributor, DistributorInfo } from '../../services/relationshipApi';
import { Conversation } from '../../services/types';
import { pharmacyColors, pharmacyGradients, sharedColors } from '../../theme/colors';

/**
 * Pharmacy Chat List Screen
 *
 * Shows:
 * 1. Existing conversations (sorted by most recent message)
 * 2. Linked distributor that doesn't have a conversation yet (easy start)
 */
export default function PharmacyChatScreen() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const router = useRouter();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [linkedDistributor, setLinkedDistributor] = useState<DistributorInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [creatingConvo, setCreatingConvo] = useState(false);

    const fetchData = useCallback(async () => {
        if (!user?.id) return;
        try {
            const [convos, distributor] = await Promise.all([
                chatApi.getConversations(user.id, 'pharmacy'),
                getLinkedDistributor(user.id),
            ]);
            setConversations(convos);

            // Only show linked distributor if there's no conversation with them yet
            if (distributor) {
                const alreadyHasConvo = convos.some((c) => c.distributor_id === distributor.id);
                setLinkedDistributor(alreadyHasConvo ? null : distributor);
            } else {
                setLinkedDistributor(null);
            }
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
            'pharmacy',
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

    // Start a new conversation with the linked distributor
    const handleStartChat = useCallback(
        async (distributor: DistributorInfo) => {
            if (!user?.id || creatingConvo) return;
            setCreatingConvo(true);
            try {
                const convo = await chatApi.getOrCreateConversation(user.id, distributor.id);
                if (convo) {
                    router.push(`/(pharmacy)/chat/${convo.id}` as any);
                    fetchData();
                }
            } catch (error) {
                console.error('Error creating conversation:', error);
            } finally {
                setCreatingConvo(false);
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
            onPress={() => router.push(`/(pharmacy)/chat/${item.id}` as any)}
            activeOpacity={0.7}
        >
            <LinearGradient
                colors={[pharmacyColors.primary[100], pharmacyColors.primary[50]] as [string, string]}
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

    const renderNewDistributor = () => {
        if (!linkedDistributor) return null;
        return (
            <View>
                <Text style={styles.sectionTitle}>{t('profile', 'linkedDistributor')}</Text>
                <TouchableOpacity
                    style={[styles.conversationCard, styles.newContactCard]}
                    onPress={() => handleStartChat(linkedDistributor)}
                    activeOpacity={0.7}
                    disabled={creatingConvo}
                >
                    <LinearGradient
                        colors={[pharmacyColors.primary[200], pharmacyColors.primary[100]] as [string, string]}
                        style={styles.avatar}
                    >
                        <Text style={styles.avatarText}>
                            {getInitials(linkedDistributor.name || 'D')}
                        </Text>
                    </LinearGradient>
                    <View style={styles.conversationContent}>
                        <Text style={styles.userName} numberOfLines={1}>
                            {linkedDistributor.name || 'Distributor'}
                        </Text>
                        {linkedDistributor.city ? (
                            <Text style={styles.shopName} numberOfLines={1}>
                                {linkedDistributor.city}
                                {linkedDistributor.state ? `, ${linkedDistributor.state}` : ''}
                            </Text>
                        ) : null}
                        <Text style={styles.newContactLabel}>{t('chat', 'tapToChat')}</Text>
                    </View>
                    {creatingConvo ? (
                        <ActivityIndicator size="small" color={pharmacyColors.primary[500]} />
                    ) : (
                        <UserPlus size={18} color={pharmacyColors.primary[400]} />
                    )}
                </TouchableOpacity>
                {conversations.length > 0 && (
                    <Text style={[styles.sectionTitle, { marginTop: 12 }]}>{t('chat', 'conversations')}</Text>
                )}
            </View>
        );
    };

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <LinearGradient
                colors={pharmacyGradients.light as [string, string]}
                style={styles.emptyIcon}
            >
                <MessageCircle size={40} color={pharmacyColors.primary[400]} />
            </LinearGradient>
            <Text style={styles.emptyTitle}>{t('chat', 'noConversations')}</Text>
            <Text style={styles.emptySubtitle}>
                {t('chat', 'linkDistributorHint')}
            </Text>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={pharmacyColors.primary[500]} />
                    <Text style={styles.loadingText}>{t('common', 'loading')}</Text>
                </View>
            </SafeAreaView>
        );
    }

    const hasData = conversations.length > 0 || linkedDistributor !== null;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <LinearGradient colors={pharmacyGradients.primary as [string, string]} style={styles.header}>
                <Text style={styles.headerTitle}>💬 {t('chat', 'messages')}</Text>
                <Text style={styles.headerSubtitle}>
                    {conversations.length} {t('chat', 'conversations').toLowerCase()}
                </Text>
            </LinearGradient>

            {!hasData ? (
                renderEmpty()
            ) : (
                <FlatList
                    data={conversations}
                    renderItem={renderConversation}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListHeaderComponent={renderNewDistributor}
                    ListEmptyComponent={null}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[pharmacyColors.primary[500]]}
                            tintColor={pharmacyColors.primary[500]}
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
        borderColor: pharmacyColors.primary[100],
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
        color: pharmacyColors.primary[600],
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
        color: pharmacyColors.primary[500],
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
        color: pharmacyColors.primary[400],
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
