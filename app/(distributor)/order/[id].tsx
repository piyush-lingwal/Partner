import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  Truck,
  Building,
  Phone,
  MapPin,
} from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../../theme';
import { Card, Badge, Button, SkeletonLoader } from '../../../components';
import { orderApi } from '../../../services/api';
import { Order, OrderStatus } from '../../../services/mockData';

const actionableStatuses: { current: OrderStatus; next: OrderStatus; label: string }[] = [
  { current: 'pending', next: 'accepted', label: 'Accept Order' },
  { current: 'accepted', next: 'processing', label: 'Start Processing' },
  { current: 'processing', next: 'packed', label: 'Mark as Packed' },
  { current: 'packed', next: 'dispatched', label: 'Dispatch Order' },
  { current: 'dispatched', next: 'delivered', label: 'Mark Delivered' },
];

export default function DistributorOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const data = await orderApi.getOrder(id || '');
      setOrder(data);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!order) return;

    const action = actionableStatuses.find(a => a.current === order.status);
    if (!action) return;

    setUpdating(true);
    try {
      await orderApi.updateOrderStatus(order.id, action.next);
      await loadOrder();
    } catch (error) {
      Alert.alert('Error', 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const handleRejectOrder = () => {
    Alert.alert('Reject Order', 'Are you sure you want to reject this order?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          setUpdating(true);
          try {
            await orderApi.updateOrderStatus(order!.id, 'rejected', 'Order rejected by distributor');
            await loadOrder();
          } catch (error) {
            Alert.alert('Error', 'Failed to reject order');
          } finally {
            setUpdating(false);
          }
        },
      },
    ]);
  };

  const getStatusVariant = (status: string): 'warning' | 'info' | 'success' | 'error' | 'default' => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'accepted':
      case 'processing':
      case 'packed':
      case 'dispatched':
        return 'info';
      case 'delivered':
        return 'success';
      case 'rejected':
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const currentAction = order ? actionableStatuses.find(a => a.current === order.status) : null;

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <SkeletonLoader width={150} height={20} />
        </View>
        <View style={styles.loadingContent}>
          <SkeletonLoader height={120} style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={200} style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={100} />
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Order Not Found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{order.orderNumber}</Text>
          <Badge
            label={order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            variant={getStatusVariant(order.status)}
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        <Card variant="elevated" padding="lg" style={styles.pharmacyCard}>
          <View style={styles.pharmacyHeader}>
            <View style={styles.pharmacyIcon}>
              <Building size={24} color={colors.primary[500]} />
            </View>
            <View style={styles.pharmacyInfo}>
              <Text style={styles.pharmacyName}>{order.pharmacyName}</Text>
              {order.priority === 'urgent' && (
                <Badge label="Urgent" variant="error" size="sm" />
              )}
            </View>
          </View>
          <View style={styles.pharmacyDetails}>
            <View style={styles.detailRow}>
              <MapPin size={16} color={colors.text.tertiary} />
              <Text style={styles.detailText}>123 Medical Complex, Mumbai</Text>
            </View>
            <View style={styles.detailRow}>
              <Phone size={16} color={colors.text.tertiary} />
              <Text style={styles.detailText}>+91 98765 43210</Text>
            </View>
          </View>
        </Card>

        <Card variant="elevated" padding="lg" style={styles.itemsCard}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {order.items.map((item, index) => (
            <View
              key={item.productId}
              style={[styles.itemRow, index === order.items.length - 1 && styles.itemRowLast]}
            >
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <View style={styles.itemQuantities}>
                  <Text style={styles.itemQuantity}>
                    Ordered: {item.quantity}
                  </Text>
                  {order.status !== 'pending' && (
                    <Text style={styles.itemFulfilled}>
                      Fulfilled: {item.fulfilledQty}
                    </Text>
                  )}
                </View>
              </View>
              <Text style={styles.itemPrice}>Rs.{item.total.toLocaleString()}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>Rs.{order.totalAmount.toLocaleString()}</Text>
          </View>
        </Card>

        <Card variant="elevated" padding="lg" style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>Order Timeline</Text>
          {order.timeline.map((event, index) => (
            <View key={index} style={styles.timelineItem}>
              <View style={styles.timelineIconContainer}>
                <View style={styles.timelineIcon}>
                  <CheckCircle size={16} color={colors.success[500]} />
                </View>
                {index < order.timeline.length - 1 && <View style={styles.timelineLine} />}
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineStatus}>
                  {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                </Text>
                <Text style={styles.timelineTime}>
                  {new Date(event.timestamp).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
                {event.note && <Text style={styles.timelineNote}>{event.note}</Text>}
              </View>
            </View>
          ))}
        </Card>

        {currentAction && (
          <View style={styles.actionsContainer}>
            {order.status === 'pending' && (
              <Button
                title="Reject Order"
                onPress={handleRejectOrder}
                variant="outline"
                size="lg"
                style={styles.rejectButton}
                textStyle={{ color: colors.error[500] }}
              />
            )}
            <Button
              title={currentAction.label}
              onPress={handleUpdateStatus}
              loading={updating}
              size="lg"
              fullWidth={order.status !== 'pending'}
              style={order.status === 'pending' ? styles.acceptButton : undefined}
            />
          </View>
        )}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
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
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: spacing.sm,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  loadingContent: {
    padding: spacing.lg,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  pharmacyCard: {
    marginBottom: spacing.md,
  },
  pharmacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  pharmacyIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  pharmacyInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pharmacyName: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  pharmacyDetails: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  itemsCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  itemRowLast: {
    borderBottomWidth: 0,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
  },
  itemQuantities: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 4,
  },
  itemQuantity: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  itemFulfilled: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.success[600],
  },
  itemPrice: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  totalValue: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.primary[600],
  },
  timelineCard: {
    marginBottom: spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  timelineIconContainer: {
    alignItems: 'center',
    marginRight: spacing.md,
  },
  timelineIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.success[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.success[200],
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: spacing.md,
  },
  timelineStatus: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  timelineTime: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  timelineNote: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.success[600],
    marginTop: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  rejectButton: {
    borderColor: colors.error[500],
    flex: 1,
  },
  acceptButton: {
    flex: 1,
  },
});
