import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Bell,
  ShoppingCart,
  Package,
  Clock,
  CheckCircle,
  Truck,
  TrendingUp,
  ChevronRight,
} from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius, shadows } from '../../theme';
import { pharmacyGradients } from '../../theme/colors';
import { Card, Badge, SkeletonLoader, BannerCarousel } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { orderApi } from '../../services/api';
import { Order } from '../../services/mockData';

const promotionalBanners = [
  {
    id: '1',
    title: 'Sustainable Period Care',
    subtitle: 'Reusable menstrual products for a better tomorrow',
    image: 'https://images.pexels.com/photos/4046327/pexels-photo-4046327.jpeg?auto=compress&cs=tinysrgb&w=800',
    gradientColors: pharmacyGradients.primary,
  },
  {
    id: '2',
    title: 'Save 20% Today',
    subtitle: 'On all eco-friendly menstrual cups & pads',
    image: 'https://images.pexels.com/photos/7389508/pexels-photo-7389508.jpeg?auto=compress&cs=tinysrgb&w=800',
    gradientColors: pharmacyGradients.secondary,
  },
  {
    id: '3',
    title: 'New Arrivals',
    subtitle: 'Premium reusable period care products',
    image: 'https://images.pexels.com/photos/6945078/pexels-photo-6945078.jpeg?auto=compress&cs=tinysrgb&w=800',
    gradientColors: pharmacyGradients.hero,
  },
];

export default function PharmacyHomeScreen() {
  const { user } = useAuth();
  const { getItemCount } = useCart();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const orderStats = {
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => ['accepted', 'processing', 'packed'].includes(o.status)).length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const recentOrders = orders.slice(0, 3);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return colors.warning[500];
      case 'accepted':
      case 'processing':
      case 'packed':
        return colors.secondary[500];
      case 'dispatched':
        return colors.primary[500];
      case 'delivered':
        return colors.success[500];
      default:
        return colors.neutral[400];
    }
  };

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
            onPress={() => router.push('/(pharmacy)/notifications' as any)}
          >
            <Bell size={22} color={colors.text.primary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>

        <BannerCarousel banners={promotionalBanners} autoPlay autoPlayInterval={4000} />

        <Card
          variant="gradient"
          gradientColors={gradients.primary}
          padding="lg"
          style={styles.welcomeCard}
        >
          <View style={styles.welcomeContent}>
            <View style={styles.welcomeText}>
              <Text style={styles.welcomeTitle}>Place Your Order</Text>
              <Text style={styles.welcomeSubtitle}>
                Browse products from trusted distributors
              </Text>
            </View>
            <TouchableOpacity
              style={styles.orderButton}
              onPress={() => router.push('/(pharmacy)/products')}
            >
              <ShoppingCart size={20} color={colors.primary[600]} />
              <Text style={styles.orderButtonText}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Order Summary</Text>

        <View style={styles.statsContainer}>
          <Card variant="outlined" padding="md" style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: colors.warning[50] }]}>
              <Clock size={20} color={colors.warning[500]} />
            </View>
            <Text style={styles.statValue}>{orderStats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </Card>

          <Card variant="outlined" padding="md" style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: colors.secondary[50] }]}>
              <Truck size={20} color={colors.secondary[500]} />
            </View>
            <Text style={styles.statValue}>{orderStats.processing}</Text>
            <Text style={styles.statLabel}>In Transit</Text>
          </Card>

          <Card variant="outlined" padding="md" style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: colors.success[50] }]}>
              <CheckCircle size={20} color={colors.success[500]} />
            </View>
            <Text style={styles.statValue}>{orderStats.delivered}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </Card>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Orders</Text>
          <TouchableOpacity
            onPress={() => router.push('/(pharmacy)/orders')}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight size={16} color={colors.primary[500]} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            {[1, 2, 3].map(i => (
              <Card key={i} variant="outlined" padding="md" style={styles.orderCard}>
                <SkeletonLoader height={16} width="60%" style={{ marginBottom: 8 }} />
                <SkeletonLoader height={14} width="40%" style={{ marginBottom: 12 }} />
                <SkeletonLoader height={12} width="80%" />
              </Card>
            ))}
          </View>
        ) : recentOrders.length > 0 ? (
          recentOrders.map(order => (
            <Card
              key={order.id}
              variant="outlined"
              padding="md"
              style={styles.orderCard}
              onPress={() => router.push(`/(pharmacy)/order/${order.id}` as any)}
            >
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                  <Text style={styles.orderDate}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <Badge
                  label={order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  variant={
                    order.status === 'delivered'
                      ? 'success'
                      : order.status === 'pending'
                      ? 'warning'
                      : 'info'
                  }
                />
              </View>
              <View style={styles.orderDetails}>
                <Text style={styles.orderItems}>
                  {order.items.length} item{order.items.length > 1 ? 's' : ''}
                </Text>
                <Text style={styles.orderAmount}>Rs. {order.totalAmount.toLocaleString()}</Text>
              </View>
            </Card>
          ))
        ) : (
          <Card variant="outlined" padding="lg" style={styles.emptyCard}>
            <Package size={40} color={colors.neutral[300]} />
            <Text style={styles.emptyText}>No orders yet</Text>
            <Text style={styles.emptySubtext}>Place your first order to get started</Text>
          </Card>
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
  welcomeCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  welcomeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcomeText: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.neutral[0],
    opacity: 0.9,
  },
  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: borderRadius.md,
    gap: 6,
  },
  orderButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[600],
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  statsContainer: {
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
    width: 40,
    height: 40,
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
    paddingRight: spacing.lg,
    marginBottom: spacing.md,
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
  orderDate: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  orderDetails: {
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
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  emptyCard: {
    marginHorizontal: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 4,
  },
});
