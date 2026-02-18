import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import {
    ArrowLeft,
    Clock,
    CheckCircle,
    XCircle,
    ChevronRight,
    Package,
    Truck,
} from 'lucide-react-native';
import { colors, distributorColors, distributorGradients, spacing, borderRadius, shadows } from '../../theme';
import { Card, Badge, EmptyState, SkeletonCard } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../services/api';
import { Order } from '../../services/types';
import { isValidUUID } from '../../utils/validation';

const statusFilters = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'processing', label: 'Processing' },
    { id: 'delivered', label: 'Delivered' },
];

/**
 * Distributor My Orders Screen
 *
 * Shows orders placed BY the distributor (as buyer) via the Products tab.
 * These are separate from orders RECEIVED from pharmacies (shown in the Orders tab).
 *
 * When an order here is delivered, the distributor's stock is auto-updated
 * via the updateOrderStatus logic in api.ts.
 *
 * Features:
 * - Status filtering (All / Pending / Processing / Delivered)
 * - Pull-to-refresh + focus-based re-fetch
 * - Navigation to order detail on tap
 *
 * @component
 */
export default function DistributorMyOrdersScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilter, setActiveFilter] = useState('all');

    const fetchOrders = async () => {
        if (!user?.id || !isValidUUID(user.id)) {
            setLoading(false);
            setRefreshing(false);
            return;
        }

        try {
            // getMyOrders queries pharmacy_id = userId (buyer's orders)
            const data = await orderApi.getMyOrders(user.id);
            setOrders(data);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Re-fetch on screen focus so newly placed or status-changed orders are visible
    useFocusEffect(
        useCallback(() => {
            if (user?.id && isValidUUID(user.id)) {
                fetchOrders();
            } else {
                setLoading(false);
            }
        }, [user?.id])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    // Combined filter: status tab groups in-flight states under "processing"
    const filteredOrders = orders.filter(order => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'processing') {
            return ['accepted', 'processing', 'packed', 'dispatched'].includes(order.status);
        }
        return order.status === activeFilter;
    });

    const getStatusVariant = (status: string): 'warning' | 'info' | 'success' | 'error' | 'default' => {
        switch (status) {
            case 'pending': return 'warning';
            case 'accepted':
            case 'processing':
            case 'packed':
            case 'dispatched': return 'info';
            case 'delivered': return 'success';
            case 'rejected':
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending': return <Clock size={14} color={colors.warning[600]} />;
            case 'dispatched': return <Truck size={14} color={colors.info[600]} />;
            case 'delivered': return <CheckCircle size={14} color={colors.success[600]} />;
            case 'rejected':
            case 'cancelled': return <XCircle size={14} color={colors.error[600]} />;
            default: return <Package size={14} color={colors.info[600]} />;
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const renderOrder = ({ item }: { item: Order }) => (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push(`/(distributor)/order/${item.id}` as any)}
        >
            <Card variant="elevated" padding="md" style={styles.orderCard}>
                <View style={styles.orderHeader}>
                    <View>
                        <Text style={styles.orderNumber}>{item.order_number}</Text>
                        <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
                    </View>
                    <Badge
                        label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        variant={getStatusVariant(item.status)}
                        icon={getStatusIcon(item.status)}
                    />
                </View>

                <View style={styles.orderDetails}>
                    <View style={styles.orderDetail}>
                        <Text style={styles.detailLabel}>Items</Text>
                        <Text style={styles.detailValue}>{item.items.length} products</Text>
                    </View>
                    <View style={styles.orderDetail}>
                        <Text style={styles.detailLabel}>Total</Text>
                        <Text style={styles.detailValue}>₹{item.total_amount.toLocaleString()}</Text>
                    </View>
                </View>

                <View style={styles.orderFooter}>
                    <Text style={styles.viewDetail}>View Details</Text>
                    <ChevronRight size={16} color={distributorColors.primary[500]} />
                </View>
            </Card>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <Text style={styles.title}>My Product Orders</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Status filter chips */}
            <View style={styles.filtersContainer}>
                {statusFilters.map(filter => (
                    <TouchableOpacity
                        key={filter.id}
                        style={[styles.filterChip, activeFilter === filter.id && styles.filterChipActive]}
                        onPress={() => setActiveFilter(filter.id)}
                    >
                        <Text
                            style={[styles.filterChipText, activeFilter === filter.id && styles.filterChipTextActive]}
                        >
                            {filter.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    {[1, 2, 3].map(i => (
                        <View key={i} style={styles.skeletonItem}>
                            <SkeletonCard lines={3} />
                        </View>
                    ))}
                </View>
            ) : (
                <FlatList
                    data={filteredOrders}
                    renderItem={renderOrder}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={distributorColors.primary[500]}
                            colors={[distributorColors.primary[500]]}
                        />
                    }
                    ListEmptyComponent={
                        <EmptyState
                            type="orders"
                            actionLabel="Browse Products"
                            onAction={() => router.push('/(distributor)/products' as any)}
                            buttonGradientColors={distributorGradients.primary}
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
        backgroundColor: colors.background.secondary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
    },
    filtersContainer: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
        gap: spacing.sm,
    },
    filterChip: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 25,
        backgroundColor: '#FFFFFF',
        ...shadows.sm,
    },
    filterChipActive: {
        backgroundColor: distributorColors.primary[500],
    },
    filterChipText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
    },
    filterChipTextActive: {
        color: '#FFFFFF',
        fontFamily: 'Inter-SemiBold',
    },
    loadingContainer: {
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
    },
    skeletonItem: {
        borderRadius: borderRadius.lg,
    },
    listContent: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl * 4,
    },
    orderCard: {
        marginBottom: spacing.md,
        borderLeftWidth: 3,
        borderLeftColor: distributorColors.primary[400],
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    orderNumber: {
        fontSize: 15,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
    },
    orderDate: {
        fontSize: 12,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        marginTop: 2,
    },
    orderDetails: {
        flexDirection: 'row',
        gap: spacing.xl,
        paddingTop: spacing.sm,
        paddingBottom: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
    },
    orderDetail: {},
    detailLabel: {
        fontSize: 11,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    detailValue: {
        fontSize: 15,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
        marginTop: 2,
    },
    orderFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
    },
    viewDetail: {
        fontSize: 13,
        fontFamily: 'Inter-SemiBold',
        color: distributorColors.primary[500],
        marginRight: 4,
    },
});
