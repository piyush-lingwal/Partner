import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Search, ChevronRight, Clock, Truck, CheckCircle, XCircle, Filter, ChevronDown } from 'lucide-react-native';
import { colors, pharmacyColors, spacing, borderRadius, shadows } from '../../theme';
import { Card, Badge, EmptyState, SkeletonCard } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { orderApi } from '../../services/api';
import { Order } from '../../services/types';
import { isValidUUID } from '../../utils/validation';



/**
 * Pharmacy Orders Screen
 *
 * Displays the history of orders placed by the pharmacy.
 *
 * Features:
 * - List of all orders with status badges (Pending, Processing, Delivered).
 * - Status filtering tabs.
 * - Search by Order ID.
 * - Navigation to detailed order view.
 *
 * @component
 */
export default function OrdersScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  const statusFilters = [
    { id: 'all', label: t('orders', 'all') },
    { id: 'pending', label: t('orders', 'pending') },
    { id: 'processing', label: t('orders', 'processing') },
    { id: 'delivered', label: t('orders', 'delivered') },
    { id: 'cancelled', label: t('orders', 'cancelled') || 'Cancelled' },
  ];

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Guard: skip the API call if user ID is missing or malformed.
  // This prevents the "invalid UUID" Supabase error seen on fresh sessions.
  const fetchOrders = async () => {
    if (!user?.id || !isValidUUID(user.id)) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const data = await orderApi.getOrders(user.id, 'pharmacy');
      setOrders(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Refresh orders every time this tab comes into focus so newly placed
  // or updated orders are visible immediately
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

  // Combined filter: status tab + free-text search.
  // "processing" bucket groups all in-flight states into one tab for simplicity.
  const filteredOrders = orders.filter(order => {
    const matchesFilter = activeFilter === 'all'
      ? true
      : activeFilter === 'processing'
        ? ['accepted', 'processing', 'packed', 'dispatched'].includes(order.status)
        : order.status === activeFilter;

    const matchesSearch = searchQuery
      ? order.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.pharmacy_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.total_amount.toString().includes(searchQuery)
      : true;

    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B'; // Amber
      case 'processing':
      case 'accepted':
      case 'packed':
      case 'dispatched': return '#3B82F6'; // Blue
      case 'delivered': return '#10B981'; // Emerald
      case 'cancelled':
      case 'rejected': return '#EF4444'; // Red
      default: return '#6B7280';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const statusColor = getStatusColor(item.status);

    return (
      <TouchableOpacity
        style={styles.cardContainer}
        activeOpacity={0.9}
        onPress={() => router.push(`/(pharmacy)/order/${item.id}` as any)}
      >
        {/* Status Strip */}
        <View style={[styles.statusStrip, { backgroundColor: statusColor }]} />

        <View style={styles.cardContent}>
          {/* Header Role */}
          <View style={styles.cardHeader}>
            <Text style={styles.orderId}>
              #{item.order_number}
            </Text>
            <View style={styles.headerSubRow}>
              <Text style={styles.orderDate}>
                {new Date(item.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </Text>
              <View style={[styles.statusBadge, { borderColor: statusColor }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.statusText, { color: statusColor }]}>
                  {getStatusLabel(item.status)}
                </Text>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Items Preview */}
          <View style={styles.itemsSection}>
            <Text style={styles.itemsLabel}>{item.items.length} {t('orders', 'items')}</Text>
            <Text style={styles.itemsText} numberOfLines={1}>
              {item.items.map(i => i.product_name).join(', ')}
            </Text>
          </View>

          {/* Footer */}
          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.totalLabel}>{t('orders', 'total')} {t('orders', 'amount')}</Text>
              <Text style={styles.totalValue}>₹{item.total_amount.toLocaleString()}</Text>
            </View>
            <View style={styles.actionBtn}>
              <Text style={styles.actionBtnText}>{t('orders', 'trackOrder')}</Text>
              <ChevronRight size={16} color={colors.primary[600]} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Heavy Header Background */}
      <View style={styles.headerBackground}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{t('orders', 'myOrders')}</Text>
            <View style={styles.searchContainer}>
              <Search size={20} color={colors.neutral[400]} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder={t('orders', 'searchPlaceholder')}
                placeholderTextColor="rgba(255,255,255,0.6)"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
        </SafeAreaView>
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsContainer}>
        <FlatList
          horizontal
          data={statusFilters}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsList}
          keyExtractor={item => item.id}
          renderItem={({ item }) => {
            const isActive = activeFilter === item.id;
            return (
              <TouchableOpacity
                style={[styles.tabItem, isActive && styles.tabItemActive]}
                onPress={() => setActiveFilter(item.id)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Orders List */}
      <View style={styles.listContainer}>
        {loading ? (
          <View style={styles.loadingPadding}>
            {[1, 2, 3].map(i => (
              <SkeletonCard key={i} lines={3} /> // Simplified Skeleton usage
            ))}
          </View>
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            type="orders"
            title={t('orders', 'noOrdersFound')}
            message={searchQuery ? `${t('orders', 'noResults')} "${searchQuery}"` : t('orders', 'noOrdersPlaced')}
            actionLabel={t('orders', 'startShopping')}
            onAction={() => router.push('/(pharmacy)/products')}
          />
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
                colors={[pharmacyColors.primary[600]]}
                tintColor={pharmacyColors.primary[600]}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Neutral gray bg
  },
  headerBackground: {
    backgroundColor: '#740ad8ff', // Deep Violet
    paddingBottom: 60, // Space for overlap
    paddingHorizontal: spacing.xl,
  },
  headerContent: {
    paddingVertical: spacing.md,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: spacing.lg,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  searchIcon: {
    marginRight: spacing.sm,
    opacity: 0.8,
    color: '#FFFFFF',
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter-Medium',
    fontSize: 15,
    color: '#FFFFFF',
    height: '100%',
  },
  tabsContainer: {
    marginTop: -30, // Negative margin to overlap header
    marginBottom: spacing.md,
  },
  tabsList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  tabItem: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    ...shadows.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabItemActive: {
    backgroundColor: '#8B5CF6', // Violet
    borderColor: '#7C3AED',
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  loadingPadding: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  // Pro Card Styles
  cardContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: spacing.lg,
    ...shadows.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  statusStrip: {
    width: 6,
    height: '100%',
  },
  cardContent: {
    flex: 1,
    padding: spacing.md,
  },
  cardHeader: {
    marginBottom: spacing.sm,
  },
  headerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  orderId: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  orderDate: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.sm,
    opacity: 0.5,
  },
  itemsSection: {
    marginBottom: spacing.md,
  },
  itemsLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  itemsText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  totalValue: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#4C1D95', // Deep Violet
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnText: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[700],
    marginRight: 4,
  },
});
