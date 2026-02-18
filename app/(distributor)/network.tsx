import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Users,
    Store,
    ArrowLeft,
    Phone,
    MapPin,
    UserPlus,
    Share2,
} from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../../theme';
import { Card } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';
import { getLinkedPharmacies } from '../../services/relationshipApi';
import { User } from '../../services/types';
import { useFocusEffect } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useLanguage } from '../../context/LanguageContext';

/**
 * My Network Screen
 *
 * Displays the distributor's professional network, including:
 * - The person who referred them (Referrer).
 * - Distributors they have referred (Referrals).
 * - Linked Pharmacies.
 *
 * Allows the distributor to:
 * - View contact details of network members.
 * - Call network members directly.
 * - Unlink pharmacies if necessary.
 * - Share their referral code to grow their network.
 *
 * @component
 */
export default function NetworkScreen() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const router = useRouter();
    const [referrer, setReferrer] = useState<any>(null);
    const [referredDistributors, setReferredDistributors] = useState<any[]>([]);
    const [linkedPharmacies, setLinkedPharmacies] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [copied, setCopied] = useState(false);

    // Three separate queries build the full network picture:
    // 1. Who used MY coupon code → referred distributors
    // 2. Who referred ME → my referrer (max 1)
    // 3. Pharmacies linked to me via the relationship table
    const fetchNetworkData = async () => {
        if (!user?.id) return;
        try {
            // 1. Fetch distributors I referred (they have my ID in referred_by)
            const { data: referred } = await supabase
                .from('profiles')
                .select('id, name, phone, city, coupon_code, partner_id')
                .eq('referred_by', user.id)
                .eq('role', 'distributor');

            // 2. Look up my own referred_by, then fetch that person's profile
            const { data: myProfile } = await supabase
                .from('profiles')
                .select('referred_by')
                .eq('id', user.id)
                .single();

            if (myProfile?.referred_by) {
                const { data: ref } = await supabase
                    .from('profiles')
                    .select('id, name, phone, city, coupon_code, partner_id')
                    .eq('id', myProfile.referred_by)
                    .single();
                setReferrer(ref);
            } else {
                setReferrer(null);
            }

            setReferredDistributors(referred || []);

            // 3. Linked pharmacies come from the relationship API
            const pharmacies = await getLinkedPharmacies(user.id);
            setLinkedPharmacies(pharmacies);
        } catch (error) {
            console.error('Error fetching network data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (user?.id) fetchNetworkData();
    }, [user?.id]);

    // Re-fetch on tab focus so data stays current when switching tabs
    // or returning from other screens
    useFocusEffect(
        useCallback(() => {
            if (user?.id) fetchNetworkData();
        }, [user?.id])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchNetworkData();
    };

    const handleCopyCode = async () => {
        if (user?.couponCode) {
            await Clipboard.setStringAsync(user.couponCode);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const totalConnections = (referrer ? 1 : 0) + referredDistributors.length + linkedPharmacies.length;

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#8B5CF6" />
                    <Text style={styles.loadingText}>{t('common', 'loading')}</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <ArrowLeft size={24} color={colors.text.primary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('network', 'title')}</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Summary Card */}
                <LinearGradient
                    colors={['#8B5CF6', '#A78BFA']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.summaryCard}
                >
                    <View style={styles.summaryRow}>
                        <View style={styles.summaryItem}>
                            <View style={styles.summaryIconBox}>
                                <Users size={22} color="#8B5CF6" />
                            </View>
                            <Text style={styles.summaryValue}>{totalConnections}</Text>
                            <Text style={styles.summaryLabel}>{t('orders', 'total')}</Text>
                        </View>
                        <View style={styles.summaryDivider} />
                        <View style={styles.summaryItem}>
                            <View style={styles.summaryIconBox}>
                                <Users size={22} color="#8B5CF6" />
                            </View>
                            <Text style={styles.summaryValue}>{referredDistributors.length}</Text>
                            <Text style={styles.summaryLabel}>{t('network', 'referred')}</Text>
                        </View>
                        <View style={styles.summaryDivider} />
                        <View style={styles.summaryItem}>
                            <View style={styles.summaryIconBox}>
                                <Store size={22} color="#EC4899" />
                            </View>
                            <Text style={styles.summaryValue}>{linkedPharmacies.length}</Text>
                            <Text style={styles.summaryLabel}>{t('common', 'pharmacies')}</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Share Referral Code */}
                <TouchableOpacity style={styles.shareCodeCard} onPress={handleCopyCode} activeOpacity={0.7}>
                    <View style={styles.shareCodeLeft}>
                        <Share2 size={18} color="#8B5CF6" />
                        <Text style={styles.shareCodeLabel}>{t('network', 'yourReferralCode')}</Text>
                    </View>
                    <View style={styles.shareCodeRight}>
                        <Text style={styles.shareCodeValue}>{user?.couponCode || 'N/A'}</Text>
                        <Text style={styles.shareCodeCopy}>{copied ? `✓ ${t('common', 'copied')}` : t('common', 'tapToCopy')}</Text>
                    </View>
                </TouchableOpacity>

                {/* Referrer Section */}
                {referrer && (
                    <>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>{t('network', 'referredBy')}</Text>
                        </View>
                        <Card variant="elevated" padding="md" style={styles.networkCard}>
                            <View style={styles.networkItem}>
                                <View style={[styles.networkIcon, { backgroundColor: '#F3E8FF' }]}>
                                    <Users size={22} color="#8B5CF6" />
                                </View>
                                <View style={styles.networkInfo}>
                                    <Text style={styles.networkName}>{referrer.name}</Text>
                                    <View style={styles.networkMeta}>
                                        <View style={[styles.roleBadge, { backgroundColor: '#F3E8FF' }]}>
                                            <Text style={[styles.roleBadgeText, { color: '#8B5CF6' }]}>{t('auth', 'distributor')}</Text>
                                        </View>
                                        {referrer.city && (
                                            <View style={styles.metaItem}>
                                                <MapPin size={12} color={colors.text.tertiary} />
                                                <Text style={styles.metaText}>{referrer.city}</Text>
                                            </View>
                                        )}
                                        {referrer.phone && (
                                            <View style={styles.metaItem}>
                                                <Phone size={12} color={colors.text.tertiary} />
                                                <Text style={styles.metaText}>+91 {referrer.phone}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        </Card>
                    </>
                )}

                {/* Referred Distributors Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{t('network', 'referredDistributors')}</Text>
                    <View style={[styles.countBadge, { backgroundColor: '#DCFCE7' }]}>
                        <Text style={[styles.countText, { color: '#22C55E' }]}>{referredDistributors.length}</Text>
                    </View>
                </View>
                <Card variant="elevated" padding="md" style={styles.networkCard}>
                    {referredDistributors.length > 0 ? (
                        referredDistributors.map((dist, index) => (
                            <View
                                key={dist.id}
                                style={[
                                    styles.networkItem,
                                    index < referredDistributors.length - 1 && styles.networkItemBorder,
                                ]}
                            >
                                <View style={[styles.networkIcon, { backgroundColor: '#DCFCE7' }]}>
                                    <Users size={22} color="#22C55E" />
                                </View>
                                <View style={styles.networkInfo}>
                                    <Text style={styles.networkName}>{dist.name}</Text>
                                    <View style={styles.networkMeta}>
                                        <View style={[styles.roleBadge, { backgroundColor: '#DCFCE7' }]}>
                                            <Text style={[styles.roleBadgeText, { color: '#22C55E' }]}>{t('auth', 'distributor')}</Text>
                                        </View>
                                        {dist.city && (
                                            <View style={styles.metaItem}>
                                                <MapPin size={12} color={colors.text.tertiary} />
                                                <Text style={styles.metaText}>{dist.city}</Text>
                                            </View>
                                        )}
                                        {dist.phone && (
                                            <View style={styles.metaItem}>
                                                <Phone size={12} color={colors.text.tertiary} />
                                                <Text style={styles.metaText}>+91 {dist.phone}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <UserPlus size={32} color={colors.neutral[300]} />
                            <Text style={styles.emptyTitle}>{t('network', 'noReferrals')}</Text>
                            <Text style={styles.emptyText}>
                                {t('network', 'shareReferralHint')}
                            </Text>
                        </View>
                    )}
                </Card>

                {/* Linked Pharmacies Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{t('network', 'linkedPharmacies')}</Text>
                    <View style={[styles.countBadge, { backgroundColor: '#FCE7F3' }]}>
                        <Text style={[styles.countText, { color: '#EC4899' }]}>{linkedPharmacies.length}</Text>
                    </View>
                </View>
                <Card variant="elevated" padding="md" style={styles.networkCard}>
                    {linkedPharmacies.length > 0 ? (
                        linkedPharmacies.map((pharmacy, index) => (
                            <View
                                key={pharmacy.id}
                                style={[
                                    styles.networkItem,
                                    index < linkedPharmacies.length - 1 && styles.networkItemBorder,
                                ]}
                            >
                                <View style={[styles.networkIcon, { backgroundColor: '#FCE7F3' }]}>
                                    <Store size={22} color="#EC4899" />
                                </View>
                                <View style={styles.networkInfo}>
                                    <Text style={styles.networkName}>{pharmacy.name}</Text>
                                    {pharmacy.shopName && (
                                        <Text style={styles.shopName}>{pharmacy.shopName}</Text>
                                    )}
                                    <View style={styles.networkMeta}>
                                        <View style={[styles.roleBadge, { backgroundColor: '#FCE7F3' }]}>
                                            <Text style={[styles.roleBadgeText, { color: '#EC4899' }]}>{t('auth', 'pharmacy')}</Text>
                                        </View>
                                        {pharmacy.city && (
                                            <View style={styles.metaItem}>
                                                <MapPin size={12} color={colors.text.tertiary} />
                                                <Text style={styles.metaText}>{pharmacy.city}</Text>
                                            </View>
                                        )}
                                        {pharmacy.phone && (
                                            <View style={styles.metaItem}>
                                                <Phone size={12} color={colors.text.tertiary} />
                                                <Text style={styles.metaText}>+91 {pharmacy.phone}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Store size={32} color={colors.neutral[300]} />
                            <Text style={styles.emptyTitle}>{t('network', 'noLinkedPharmacies')}</Text>
                            <Text style={styles.emptyText}>
                                {t('network', 'linkPharmacyHint')}
                            </Text>
                        </View>
                    )}
                </Card>

                <View style={{ height: spacing.xxl }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.secondary,
    },
    scrollContent: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.xxl,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        fontSize: 15,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
        marginTop: spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.neutral[0],
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.sm,
    },
    headerTitle: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
    },
    summaryCard: {
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        marginBottom: spacing.md,
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    summaryItem: {
        alignItems: 'center',
        flex: 1,
    },
    summaryIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    summaryValue: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
    },
    summaryLabel: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: 'rgba(255,255,255,0.85)',
        marginTop: 2,
    },
    summaryDivider: {
        width: 1,
        height: 50,
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    shareCodeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FAF5FF',
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: '#E9D5FF',
    },
    shareCodeLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    shareCodeLabel: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: '#7C3AED',
    },
    shareCodeRight: {
        alignItems: 'flex-end',
    },
    shareCodeValue: {
        fontSize: 16,
        fontFamily: 'Inter-Bold',
        color: '#7C3AED',
        letterSpacing: 1,
    },
    shareCodeCopy: {
        fontSize: 11,
        fontFamily: 'Inter-Regular',
        color: '#A78BFA',
        marginTop: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.sm,
        marginTop: spacing.sm,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
    },
    countBadge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 12,
    },
    countText: {
        fontSize: 13,
        fontFamily: 'Inter-SemiBold',
    },
    networkCard: {
        marginBottom: spacing.sm,
    },
    networkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    networkItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: colors.neutral[100],
    },
    networkIcon: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    networkInfo: {
        flex: 1,
    },
    networkName: {
        fontSize: 15,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
        marginBottom: 4,
    },
    shopName: {
        fontSize: 13,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
        marginBottom: 4,
    },
    networkMeta: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        alignItems: 'center',
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    roleBadgeText: {
        fontSize: 11,
        fontFamily: 'Inter-SemiBold',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    metaText: {
        fontSize: 12,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
    },
    emptyTitle: {
        fontSize: 15,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.secondary,
        marginTop: spacing.sm,
    },
    emptyText: {
        fontSize: 13,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        textAlign: 'center',
        marginTop: spacing.xs,
        paddingHorizontal: spacing.lg,
    },
});
