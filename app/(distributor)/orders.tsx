import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ScrollView,
} from 'react-native';
import { useToast } from '../../context/ToastContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  AlertCircle,
} from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Card, Badge, Button, EmptyState, SkeletonCard } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { orderApi } from '../../services/api';
import { Order } from '../../services/types';



/**
 * Distributor Orders Screen
 *
 * Manages the order fulfillment workflow for the distributor.
 *
 * Features:
 * - Lists orders with tabs for Pending, Active (Accepted/Packed/Dispatched), and Completed (Delivered/Rejected).
 * - Allows accepting or rejecting pending orders.
 * - Provides detailed order information including pharmacy name, items, and status.
 * - Supports pull-to-refresh to fetch the latest orders.
 *
 * @component
 */
export default function DistributorOrdersScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const statusFilters = [
    { id: 'pending', label: t('orders', 'pending') },
    { id: 'active', label: t('orders', 'active') },
    { id: 'completed', label: t('orders', 'completed') },
    { id: 'cancelled', label: t('orders', 'cancelled') || 'Cancelled' },
  ];
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('pending');
  // Tracks which order is being processed to disable its buttons
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const data = await orderApi.getOrders(user?.id || '', 'distributor');
      setOrders(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Refresh orders every time this tab comes into focus so cancelled/updated orders are visible immediately
  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [user?.id])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const handleAcceptOrder = async (orderId: string) => {
    setProcessingOrderId(orderId);
    try {
      await orderApi.updateOrderStatus(orderId, 'accepted');
      await fetchOrders();
      showToast(t('orders', 'orderAccepted'), 'success');
    } catch (error) {
      showToast(t('orders', 'failedToAccept'), 'error');
    } finally {
      setProcessingOrderId(null);
    }
  };

  // Reject requires explicit confirmation because it's irreversible —
  // the pharmacy would need to re-order from scratch
  const handleRejectOrder = (orderId: string) => {
    Alert.alert(t('orders', 'rejectOrder'), t('orders', 'rejectConfirm'), [
      { text: t('common', 'cancel'), style: 'cancel' },
      {
        text: t('orders', 'reject'),
        style: 'destructive',
        onPress: async () => {
          setProcessingOrderId(orderId);
          try {
            await orderApi.updateOrderStatus(orderId, 'rejected', 'Order rejected by distributor');
            await fetchOrders();
            showToast(t('orders', 'orderRejected'), 'success');
          } catch (error) {
            showToast(t('orders', 'failedToReject'), 'error');
          } finally {
            setProcessingOrderId(null);
          }
        },
      },
    ]);
  };

  const filteredOrders = orders.filter(order => {
    if (activeFilter === 'pending') return order.status === 'pending';
    if (activeFilter === 'active') {
      return ['accepted', 'processing', 'packed', 'dispatched'].includes(order.status);
    }
    if (activeFilter === 'cancelled') return order.status === 'cancelled';
    return ['delivered', 'rejected'].includes(order.status);
  });

  const renderOrder = ({ item }: { item: Order }) => {
    const isPending = item.status === 'pending';
    const isProcessing = processingOrderId === item.id;

    const isCancelled = item.status === 'cancelled';
    const isRejected = item.status === 'rejected';

    return (
      <Card
        variant="elevated"
        padding="md"
        style={[
          styles.orderCard,
          isPending && styles.pendingOrderCard,
          isCancelled && styles.cancelledOrderCard,
          isRejected && styles.rejectedOrderCard,
        ]}
        onPress={() => router.push(`/(distributor)/order/${item.id}` as any)}
      >
        <View style={styles.orderHeader}>
          <View>
            <View style={styles.orderNumberRow}>
              <Text style={styles.orderNumber}>{item.order_number}</Text>
              {item.priority === 'urgent' && (
                <Badge label="Urgent" variant="error" size="sm" />
              )}
            </View>
            <Text style={styles.pharmacyName}>{item.pharmacy_name}</Text>
            <Text style={styles.orderDate}>
              {new Date(item.created_at).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
          <Badge
            label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            variant={
              item.status === 'delivered'
                ? 'success'
                : item.status === 'pending'
                  ? 'warning'
                  : item.status === 'rejected' || item.status === 'cancelled'
                    ? 'error'
                    : 'info'
            }
          />
        </View>

        {/* Show at most 2 line-items plus "+N more" to keep card compact */}
        <View style={styles.orderItems}>
          {item.items.slice(0, 2).map((orderItem, index) => (
            <Text key={index} style={styles.orderItem} numberOfLines={1}>
              {orderItem.quantity}x {orderItem.product_name}
            </Text>
          ))}
          {item.items.length > 2 && (
            <Text style={styles.moreItems}>+{item.items.length - 2} {t('orders', 'more')}</Text>
          )}
        </View>

        <View style={styles.orderFooter}>
          <Text style={styles.orderAmount}>Rs.{item.total_amount.toLocaleString()}</Text>

          {isPending ? (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={() => handleRejectOrder(item.id)}
                disabled={isProcessing}
              >
                <XCircle size={18} color={colors.error[500]} />
              </TouchableOpacity>
              <Button
                title={t('orders', 'accept')}
                onPress={() => handleAcceptOrder(item.id)}
                loading={isProcessing}
                size="sm"
                icon={<CheckCircle size={16} color={colors.neutral[0]} />}
              />
            </View>
          ) : (
            <View style={styles.viewMore}>
              <Text style={styles.viewMoreText}>{t('orders', 'viewDetails')}</Text>
              <ChevronRight size={16} color={colors.primary[500]} />
            </View>
          )}
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('orders', 'receivedOrders')}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ height: 48, flexGrow: 0 }}
        contentContainerStyle={styles.filtersContainer}
      >
        {statusFilters.map(filter => {
          const count =
            filter.id === 'pending'
              ? orders.filter(o => o.status === 'pending').length
              : filter.id === 'active'
                ? orders.filter(o =>
                  ['accepted', 'processing', 'packed', 'dispatched'].includes(o.status)
                ).length
                : filter.id === 'cancelled'
                  ? orders.filter(o => o.status === 'cancelled').length
                  : orders.filter(o =>
                    ['delivered', 'rejected'].includes(o.status)
                  ).length;

          return (
            <TouchableOpacity
              key={filter.id}
              style={[styles.filterChip, activeFilter === filter.id && styles.filterChipActive]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  activeFilter === filter.id && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
              {count > 0 && (
                <View
                  style={[
                    styles.filterCount,
                    activeFilter === filter.id && styles.filterCountActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterCountText,
                      activeFilter === filter.id && styles.filterCountTextActive,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3].map(i => (
            <View key={i} style={styles.skeletonCard}>
              <SkeletonCard lines={4} />
            </View>
          ))}
        </View>
      ) : filteredOrders.length === 0 ? (
        <EmptyState type="orders" title={t('orders', 'noOrders')} />
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrder}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.orderList}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  filtersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    gap: 6,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.neutral[0],
  },
  filterCount: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.neutral[200],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  filterCountActive: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  filterCountText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: colors.text.secondary,
  },
  filterCountTextActive: {
    color: colors.neutral[0],
  },
  loadingContainer: {
    paddingHorizontal: spacing.lg,
  },
  skeletonCard: {
    marginBottom: spacing.md,
  },
  orderList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  orderCard: {
    marginBottom: spacing.md,
  },
  pendingOrderCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.warning[500],
  },
  cancelledOrderCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.error[500],
    opacity: 0.75,
  },
  rejectedOrderCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.error[500],
    opacity: 0.75,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  orderNumber: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  pharmacyName: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    marginTop: 2,
  },
  orderDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: 4,
  },
  orderItems: {
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border.light,
    marginBottom: spacing.sm,
  },
  orderItem: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginBottom: 4,
  },
  moreItems: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.primary[500],
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderAmount: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rejectButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.error[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewMore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewMoreText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.primary[500],
  },
});
