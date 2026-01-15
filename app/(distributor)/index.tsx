import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  Bell,
  Package,
  Clock,
  CheckCircle,
  TrendingUp,
  ChevronRight,
  Copy,
  Share2,
  Coins,
  AlertTriangle,
} from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius, shadows } from '../../theme';
import { distributorGradients } from '../../theme/colors';
import { Card, Badge, SkeletonLoader, BannerCarousel } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { orderApi, rewardsApi, stockApi } from '../../services/api';
import { Order } from '../../services/mockData';

const promotionalBanners = [
  {
    id: '1',
    title: 'Expand Your Business',
    subtitle: 'Partner with 500+ pharmacies across the region',
    image: 'https://images.pexels.com/photos/5673488/pexels-photo-5673488.jpeg?auto=compress&cs=tinysrgb&w=800',
    gradientColors: distributorGradients.primary,
  },
  {
    id: '2',
    title: 'Premium Products',
    subtitle: 'Stock eco-friendly menstrual care for modern women',
    image: 'https://images.pexels.com/photos/4046327/pexels-photo-4046327.jpeg?auto=compress&cs=tinysrgb&w=800',
    gradientColors: distributorGradients.secondary,
  },
  {
    id: '3',
    title: 'Earn More Rewards',
    subtitle: 'Get EcoCoins on every successful delivery',
    image: 'https://images.pexels.com/photos/7887797/pexels-photo-7887797.jpeg?auto=compress&cs=tinysrgb&w=800',
    gradientColors: distributorGradients.hero,
  },
];

export default function DistributorHomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ecoBalance, setEcoBalance] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchData = async () => {
    try {
      const [ordersData, balance, stockItems] = await Promise.all([
        orderApi.getOrders(user?.id || '', 'distributor'),
        rewardsApi.getEcoBalance(user?.id || ''),
        stockApi.getStockItems(user?.id || ''),
      ]);
      setOrders(ordersData);
      setEcoBalance(balance);
      setLowStockCount(stockItems.filter(s => s.currentStock < s.minStock).length);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleCopyCoupon = async () => {
    if (user?.couponCode) {
      await Clipboard.setStringAsync(user.couponCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareCoupon = async () => {
    if (user?.couponCode) {
      try {
        await Share.share({
          message: `Use my CareSakhi referral code ${user.couponCode} to get started! Download the app now.`,
        });
      } catch (error) {
        console.error(error);
      }
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const activeOrders = orders.filter(o =>
    ['accepted', 'processing', 'packed', 'dispatched'].includes(o.status)
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name}</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => router.push('/(distributor)/notifications' as any)}
          >
            <Bell size={22} color={colors.text.primary} />
            {pendingOrders.length > 0 && <View style={styles.notificationBadge} />}
          </TouchableOpacity>
        </View>

        <BannerCarousel banners={promotionalBanners} autoPlay autoPlayInterval={4000} />

        <Card
          variant="gradient"
          gradientColors={gradients.primary}
          padding="lg"
          style={styles.couponCard}
        >
          <View style={styles.couponHeader}>
            <Text style={styles.couponLabel}>Your Referral Code</Text>
            <Badge label="Share & Earn" variant="default" style={styles.earnBadge} />
          </View>
          <Text style={styles.couponCode}>{user?.couponCode}</Text>
          <View style={styles.couponActions}>
            <TouchableOpacity style={styles.couponButton} onPress={handleCopyCoupon}>
              <Copy size={18} color={colors.neutral[0]} />
              <Text style={styles.couponButtonText}>{copied ? 'Copied!' : 'Copy'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.couponButton} onPress={handleShareCoupon}>
              <Share2 size={18} color={colors.neutral[0]} />
              <Text style={styles.couponButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </Card>

        <View style={styles.statsRow}>
          <Card
            variant="elevated"
            padding="md"
            style={styles.statCard}
            onPress={() => router.push('/(distributor)/rewards')}
          >
            <View style={[styles.statIcon, { backgroundColor: colors.warning[50] }]}>
              <Coins size={22} color={colors.warning[500]} />
            </View>
            <Text style={styles.statValue}>{ecoBalance}</Text>
            <Text style={styles.statLabel}>EcoCoins</Text>
          </Card>

          <Card
            variant="elevated"
            padding="md"
            style={styles.statCard}
            onPress={() => router.push('/(distributor)/orders')}
          >
            <View style={[styles.statIcon, { backgroundColor: colors.error[50] }]}>
              <Clock size={22} color={colors.error[500]} />
            </View>
            <Text style={styles.statValue}>{pendingOrders.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </Card>

          <Card
            variant="elevated"
            padding="md"
            style={styles.statCard}
            onPress={() => router.push('/(distributor)/stock')}
          >
            <View style={[styles.statIcon, { backgroundColor: colors.secondary[50] }]}>
              <AlertTriangle size={22} color={colors.secondary[500]} />
            </View>
            <Text style={styles.statValue}>{lowStockCount}</Text>
            <Text style={styles.statLabel}>Low Stock</Text>
          </Card>
        </View>

        {pendingOrders.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>New Orders</Text>
              <TouchableOpacity
                onPress={() => router.push('/(distributor)/orders')}
                style={styles.viewAllButton}
              >
                <Text style={styles.viewAllText}>View All</Text>
                <ChevronRight size={16} color={colors.primary[500]} />
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <Card variant="outlined" padding="md" style={styles.orderCard}>
                  <SkeletonLoader height={16} width="60%" style={{ marginBottom: 8 }} />
                  <SkeletonLoader height={14} width="40%" />
                </Card>
              </View>
            ) : (
              pendingOrders.slice(0, 3).map(order => (
                <Card
                  key={order.id}
                  variant="elevated"
                  padding="md"
                  style={styles.orderCard}
                  onPress={() => router.push(`/(distributor)/order/${order.id}` as any)}
                >
                  <View style={styles.orderHeader}>
                    <View>
                      <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                      <Text style={styles.pharmacyName}>{order.pharmacyName}</Text>
                    </View>
                    <View style={styles.orderMeta}>
                      {order.priority === 'urgent' && (
                        <Badge label="Urgent" variant="error" size="sm" />
                      )}
                      <Badge label="New" variant="warning" size="sm" />
                    </View>
                  </View>
                  <View style={styles.orderInfo}>
                    <Text style={styles.orderItems}>
                      {order.items.length} item{order.items.length > 1 ? 's' : ''}
                    </Text>
                    <Text style={styles.orderAmount}>Rs.{order.totalAmount.toLocaleString()}</Text>
                  </View>
                </Card>
              ))
            )}
          </>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Performance</Text>
        </View>

        <Card variant="elevated" padding="lg" style={styles.performanceCard}>
          <View style={styles.performanceRow}>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {orders.filter(o => o.status === 'delivered').length}
              </Text>
              <Text style={styles.performanceLabel}>Delivered</Text>
            </View>
            <View style={styles.performanceDivider} />
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>{activeOrders.length}</Text>
              <Text style={styles.performanceLabel}>In Progress</Text>
            </View>
            <View style={styles.performanceDivider} />
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>98%</Text>
              <Text style={styles.performanceLabel}>On-Time</Text>
            </View>
          </View>
        </Card>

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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  greeting: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  userName: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginTop: 2,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[0],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.error[500],
    borderWidth: 2,
    borderColor: colors.neutral[0],
  },
  couponCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  couponHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  couponLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.neutral[0],
    opacity: 0.9,
  },
  earnBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  couponCode: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
    letterSpacing: 2,
    marginBottom: spacing.md,
  },
  couponActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  couponButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: borderRadius.md,
    gap: 6,
  },
  couponButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral[0],
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.primary[500],
  },
  loadingContainer: {
    paddingHorizontal: spacing.lg,
  },
  orderCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  orderNumber: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  pharmacyName: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  orderMeta: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  orderInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  orderItems: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  orderAmount: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  performanceCard: {
    marginHorizontal: spacing.lg,
  },
  performanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  performanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  performanceDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
  },
  performanceValue: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  performanceLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 4,
  },
});
