import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Package, ChevronRight, Clock, Truck, CheckCircle, XCircle } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Card, Badge, EmptyState, SkeletonCard } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../services/api';
import { Order } from '../../services/mockData';

const statusFilters = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'processing', label: 'Processing' },
  { id: 'delivered', label: 'Delivered' },
];

export default function OrdersScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchOrders = async () => {
    try {
      const data = await orderApi.getOrders(user?.id || '', 'pharmacy');
      setOrders(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const filteredOrders = orders.filter(order => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'processing') {
      return ['accepted', 'processing', 'packed', 'dispatched'].includes(order.status);
    }
    return order.status === activeFilter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} color={colors.warning[500]} />;
      case 'accepted':
      case 'processing':
      case 'packed':
      case 'dispatched':
        return <Truck size={16} color={colors.secondary[500]} />;
      case 'delivered':
        return <CheckCircle size={16} color={colors.success[500]} />;
      case 'rejected':
      case 'cancelled':
        return <XCircle size={16} color={colors.error[500]} />;
      default:
        return <Package size={16} color={colors.neutral[400]} />;
    }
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

  const renderOrder = ({ item }: { item: Order }) => (
    <Card
      variant="elevated"
      padding="md"
      style={styles.orderCard}
      onPress={() => router.push(`/(pharmacy)/order/${item.id}` as any)}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderNumber}>{item.orderNumber}</Text>
          <Text style={styles.orderDate}>
            {new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
        </View>
        <Badge
          label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          variant={getStatusVariant(item.status)}
          icon={getStatusIcon(item.status)}
        />
      </View>

      <View style={styles.orderItems}>
        {item.items.slice(0, 2).map((orderItem, index) => (
          <Text key={index} style={styles.orderItem} numberOfLines={1}>
            {orderItem.quantity}x {orderItem.productName}
          </Text>
        ))}
        {item.items.length > 2 && (
          <Text style={styles.moreItems}>+{item.items.length - 2} more items</Text>
        )}
      </View>

      <View style={styles.orderFooter}>
        <View>
          <Text style={styles.distributorLabel}>Distributor</Text>
          <Text style={styles.distributorName}>{item.distributorName}</Text>
        </View>
        <View style={styles.orderAmount}>
          <Text style={styles.amountLabel}>Total</Text>
          <Text style={styles.amountValue}>Rs.{item.totalAmount.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.viewDetails}>
        <Text style={styles.viewDetailsText}>View Details</Text>
        <ChevronRight size={16} color={colors.primary[500]} />
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Orders</Text>
      </View>

      <View style={styles.filtersContainer}>
        {statusFilters.map(filter => (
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
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3].map(i => (
            <View key={i} style={styles.skeletonCard}>
              <SkeletonCard lines={4} />
            </View>
          ))}
        </View>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          type="orders"
          actionLabel="Browse Products"
          onAction={() => router.push('/(pharmacy)/products')}
        />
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
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  filterChipTextActive: {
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
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  orderInfo: {},
  orderNumber: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  orderDate: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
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
    alignItems: 'flex-end',
  },
  distributorLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
  },
  distributorName: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
    marginTop: 2,
  },
  orderAmount: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
  },
  amountValue: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  viewDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  viewDetailsText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.primary[500],
  },
});
