import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  Search,
  ShoppingCart,
  Clock,
  CheckCircle,
  Truck,
  ChevronRight,
  Leaf,
  Sparkles,
  Heart,
  Droplets,
  Shield,
  Flower2,
  Shirt,
  Recycle,
  Leaf as LeafIcon,
  Package,
  FileText,
  Stethoscope,
  Users,
} from 'lucide-react-native';
import { colors, pharmacyColors, spacing, borderRadius, shadows } from '../../theme';
import {
  Card,
  Badge,
  BannerCarousel,
  EcoBadgeGroup,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { orderApi, productApi } from '../../services/api';
import { Order } from '../../services/types';

// Promotional banners
const promotionalBanners = [
  {
    id: '1',
    image: require('../../assets/images/banner-reusable-earth.png'),
    fullImage: true,
  },
  {
    id: '2',
    image: require('../../assets/images/banner-zero-waste.png'),
    fullImage: true,
  },
  {
    id: '3',
    image: require('../../assets/images/banner-earn-coins.png'),
    fullImage: true,
  },
];



/**
 * Pharmacy Home Screen
 *
 * The main landing page for pharmacies.
 *
 * Features:
 * - Personalized greeting and quick actions (Upload Rx, My Orders).
 * - Impact statistics (Plastic Saved, CO2 Reduced).
 * - Featured products and categories.
 * - Recent order summary.
 * - Global search bar.
 *
 * @component
 */
export default function PharmacyHomeScreen() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { getItemCount } = useCart();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const isSmallScreen = screenWidth < 380;

  const [orders, setOrders] = useState<Order[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Derive eco-impact stats from delivered orders.
  // Estimates: each delivered order ≈ 1.2 kg plastic saved, ≈ 3.5 kg CO₂ reduced.
  // Gives pharmacies a tangible sense of their environmental contribution.
  const computedImpactStats = {
    plasticSavedKg: Math.round(orders.filter(o => o.status === 'delivered').length * 1.2 * 10) / 10 || 0,
    co2ReducedKg: Math.round(orders.filter(o => o.status === 'delivered').length * 3.5 * 10) / 10 || 0,
    treesEquivalent: Math.max(1, Math.floor(orders.filter(o => o.status === 'delivered').length / 5)),
  };
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });
  const formattedTime = currentDate.toLocaleTimeString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  // Fetch orders and products in parallel for the dashboard;
  // featured products = first 6 from DB (top of catalog)
  const fetchOrders = async () => {
    if (!user?.id) return;
    try {
      const [ordersData, products] = await Promise.all([
        orderApi.getOrders(user.id, 'pharmacy'),
        productApi.getProducts(),
      ]);
      setOrders(ordersData);
      setFeaturedProducts(products.slice(0, 6));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchOrders();
    }
  }, [user?.id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  // Group order counts into 3 buckets for the KPI row:
  // pending (needs attention), processing (in-flight), delivered (complete)
  const orderStats = {
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => ['accepted', 'processing', 'packed'].includes(o.status)).length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const categories = React.useMemo(() => [
    { id: 'pads', name: t('pharmacyHome', 'sanitaryPads'), icon: Droplets, color: '#EC4899' },
    { id: 'cups', name: t('pharmacyHome', 'menstrualCups'), icon: Heart, color: '#EF4444' },
    { id: 'tampons', name: t('pharmacyHome', 'tampons'), icon: Shield, color: '#3B82F6' },
    { id: 'liners', name: t('pharmacyHome', 'pantyLiners'), icon: Flower2, color: '#F59E0B' },
    { id: 'underwear', name: t('pharmacyHome', 'periodUnderwear'), icon: Shirt, color: '#8B5CF6' },
    { id: 'pain', name: t('pharmacyHome', 'painRelief'), icon: Sparkles, color: '#22C55E' },
    { id: 'wash', name: t('pharmacyHome', 'intimateWash'), icon: LeafIcon, color: '#06B6D4' },
    { id: 'eco', name: t('pharmacyHome', 'ecoEssentials'), icon: Recycle, color: '#16A34A' },
  ], [t]);

  const quickActions = React.useMemo(() => [
    { id: 'upload', label: t('pharmacyHome', 'uploadRx'), icon: FileText, route: '/(pharmacy)/upload' },
    { id: 'orders', label: t('orders', 'myOrders'), icon: Package, route: '/(pharmacy)/orders' },
    { id: 'consult', label: t('pharmacyHome', 'consult'), icon: Stethoscope, route: '/(pharmacy)/consult' }, // Placeholder route
    { id: 'community', label: t('pharmacyHome', 'community'), icon: Users, route: '/(pharmacy)/community' }, // Placeholder
  ], [t]);

  const recentOrders = orders.slice(0, 3);
  const cartItemCount = getItemCount();

  // Calculate product card width based on screen size
  const productCardWidth = isSmallScreen ? 130 : 145;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Modern Curved Header */}
        <View style={styles.headerContainer}>
          <LinearGradient
            colors={['#ee82ee', '#A78BFA']} // Lighter Violet Gradient
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.curvedHeader}
          >
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greetingText}>
                  {currentDate.getHours() < 12
                    ? t('common', 'goodMorning')
                    : currentDate.getHours() < 18
                      ? t('common', 'goodAfternoon')
                      : t('common', 'goodEvening')}
                </Text>
                <Text style={styles.headerNameText}>
                  {user?.name?.split(' ')[0] || t('common', 'partnerTitle')}
                </Text>
                <View style={styles.dateBadge}>
                  <Text style={styles.dateBadgeText}>{formattedDate}</Text>
                </View>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => router.push('/(pharmacy)/notifications' as any)}
                >
                  <Bell size={22} color="#FFFFFF" />
                  <View style={styles.notificationDot} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => router.push('/(pharmacy)/cart')}
                >
                  <ShoppingCart size={22} color="#FFFFFF" />
                  {cartItemCount > 0 && (
                    <View style={styles.cartBadge}>
                      <Text style={styles.cartBadgeText}>
                        {cartItemCount > 9 ? '9+' : cartItemCount}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Floating Search Bar */}
            <TouchableOpacity
              style={styles.searchBar}
              onPress={() => router.push('/(pharmacy)/products')}
              activeOpacity={0.9}
            >
              <Search size={20} color={colors.text.tertiary} />
              <Text style={styles.searchText}>{t('pharmacyHome', 'searchPlaceholder')}</Text>
            </TouchableOpacity>
          </LinearGradient>
          {/* Curve Overlay */}
          <View style={styles.curveOverlay} />
        </View>


        {/* Quick Actions - Horizontal Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickActionsScroll}
        >
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickActionPill}
              onPress={() => router.push(action.route as any)}
            >
              <View style={styles.quickActionIcon}>
                <action.icon size={18} color="#8B5CF6" />
              </View>
              <Text style={styles.quickActionText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* What's New - Banner Carousel (Moved) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('distributorHome', 'whatsNew')}</Text>
        </View>
        <BannerCarousel banners={promotionalBanners} autoPlay autoPlayInterval={4000} />

        {/* Categories - Modern Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('pharmacyHome', 'browseCategories')}</Text>
        </View>
        <View style={styles.categoryGrid}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.categoryCardHorizontal}
              onPress={() => router.push('/(pharmacy)/products')}
              activeOpacity={0.7}
            >
              <View style={styles.categoryIconBox}>
                <cat.icon size={22} color="#8B5CF6" />
              </View>
              <Text style={styles.categoryNameHorizontal} numberOfLines={2}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>



        {/* Impact Stats Card - Glassmorphism */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('pharmacyHome', 'ecoImpact')}</Text>
        </View>
        <View style={styles.glassImpactCard}>
          <LinearGradient
            colors={['#A78BFA', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.glassBackground}
          />
          <View style={styles.glassContent}>
            <View style={styles.impactHeader}>
              <View>
                <Text style={styles.impactTitle}>{t('pharmacyHome', 'greenContribution')}</Text>
                <Text style={styles.impactSubtitle}>{t('pharmacyHome', 'totalSavings')}</Text>
              </View>
              <View style={styles.ecoBadge}>
                <Sparkles size={14} color="#8B5CF6" />
                <Text style={styles.ecoBadgeText}>{t('pharmacyHome', 'pro')}</Text>
              </View>
            </View>

            <View style={styles.impactGrid}>
              <View style={styles.impactItem}>
                <Text style={styles.impactValueGlass}>{computedImpactStats.plasticSavedKg}</Text>
                <Text style={styles.impactLabelGlass}>{t('distributorHome', 'kgPlastic')}</Text>
              </View>
              <View style={styles.impactDividerGlass} />
              <View style={styles.impactItem}>
                <Text style={styles.impactValueGlass}>{computedImpactStats.co2ReducedKg}</Text>
                <Text style={styles.impactLabelGlass}>{t('distributorHome', 'kgCo2')}</Text>
              </View>
              <View style={styles.impactDividerGlass} />
              <View style={styles.impactItem}>
                <Text style={styles.impactValueGlass}>{computedImpactStats.treesEquivalent}</Text>
                <Text style={styles.impactLabelGlass}>{t('distributorHome', 'impactTrees')}</Text>
              </View>
            </View>
          </View>
          <LeafIcon
            size={120}
            color="#FFFFFF"
            style={styles.impactBgIcon}
          />
        </View>

        {/* Featured Eco Products */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('pharmacyHome', 'ecoFriendlyProducts')}</Text>
          <TouchableOpacity
            style={styles.viewAllBtn}
            onPress={() => router.push('/(pharmacy)/products')}
          >
            <Text style={styles.viewAllText}>{t('common', 'seeAll')}</Text>
            <ChevronRight size={16} color="#8B5CF6" />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productsScroll}
        >
          {featuredProducts.map((product) => (
            <TouchableOpacity
              key={product.id}
              style={[styles.productCardViolet, { width: productCardWidth }]}
              onPress={() => router.push('/(pharmacy)/products')}
              activeOpacity={0.8}
            >
              <Image
                source={product.image ? { uri: product.image } : require('../../assets/images/logo-full.png')}
                style={styles.productImageViolet}
                resizeMode="cover"
              />
              <View style={styles.productInfoViolet}>
                <Text style={styles.productNameViolet} numberOfLines={2}>{product.name}</Text>
                <Text style={styles.productBrandViolet}>{product.brand}</Text>
                <View style={styles.productPriceRowViolet}>
                  <Text style={styles.productPriceViolet}>₹{product.price}</Text>
                  <Text style={styles.productMrpViolet}>₹{product.mrp}</Text>
                </View>
              </View>
              <View style={styles.addBtnViolet}>
                <Text style={styles.addBtnTextViolet}>+</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Recent Orders */}
        {recentOrders.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('pharmacyHome', 'recentOrders')}</Text>
              <TouchableOpacity
                style={styles.viewAllBtn}
                onPress={() => router.push('/(pharmacy)/orders')}
              >
                <Text style={styles.viewAllText}>{t('common', 'viewAll')}</Text>
                <ChevronRight size={16} color="#8B5CF6" />
              </TouchableOpacity>
            </View>
            {recentOrders.map(order => {
              return (
                <TouchableOpacity
                  key={order.id}
                  style={styles.recentOrderCardViolet}
                  onPress={() => router.push(`/(pharmacy)/order/${order.id}` as any)}
                  activeOpacity={0.7}
                >
                  <View style={styles.violetOrderLeft}>
                    <View style={styles.violetIconBox}>
                      <Package size={20} color="#8B5CF6" />
                    </View>
                    <View>
                      <Text style={styles.violetOrderNum}>{order.order_number}</Text>
                      <Text style={styles.violetOrderDate}>
                        {new Date(order.created_at).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
                          month: 'short', day: 'numeric'
                        })} • {order.items.length} {t('orders', 'items')}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.violetOrderRight}>
                    <Text style={styles.violetOrderPrice}>₹{order.total_amount.toLocaleString()}</Text>
                    <Badge
                      label={t('orders', order.status)}
                      variant={
                        order.status === 'delivered' ? 'success' :
                          order.status === 'pending' ? 'warning' : 'default'
                      }
                      size="sm"
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FF', // Very light violet background
  },
  headerContainer: {
    marginBottom: spacing.md,
  },
  curvedHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: 40, // Space for search bar overlap
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  greetingText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 2,
  },
  headerNameText: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  dateBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  dateBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: '#FFFFFF',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  // Floating Search Bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    height: 48,
    ...shadows.md,
    marginBottom: -24, // Pull up to overlap
    marginHorizontal: spacing.xs,
  },
  searchText: {
    marginLeft: spacing.sm,
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
  },
  curveOverlay: {
    height: 24, // Spacer to compensate for negative margin
  },
  headerActions: {
    flexDirection: 'row',
    gap: 0, // Handled by marginLeft in iconBtn
  },
  // Badge Logic overrides
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#6D28D9', // Match header darker purple
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },

  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  profileCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...shadows.md,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  profileBadge: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  profileBadgeSmall: {
    width: 38,
    height: 38,
  },
  profileBadgeText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  profileBadgeTextSmall: {
    fontSize: 14,
  },
  profileInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  partnerId: {
    fontSize: 13,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    opacity: 0.9,
  },
  partnerIdSmall: {
    fontSize: 11,
  },
  partnerName: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#FFFFFF',
    opacity: 0.8,
  },
  profileDate: {
    alignItems: 'flex-end',
  },
  dateText: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: '#FFFFFF',
  },
  timeText: {
    fontSize: 10,
    fontFamily: 'Inter-Regular',
    color: '#FFFFFF',
    opacity: 0.8,
  },
  tierContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tierText: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  tierTextSmall: {
    fontSize: 11,
  },
  ecoCoinsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: borderRadius.full,
  },
  ecoCoinsText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  quickActionsScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  quickActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: '#E9D5FF', // Light purple border
    marginRight: 8,
    ...shadows.sm,
  },
  quickActionIcon: {
    marginRight: 8,
  },
  quickActionText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: '#6D28D9',
  },
  // Category Grid Styles
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    gap: 12, // Fixed gap
    marginBottom: spacing.lg,
  },
  // New Horizontal Card Style
  categoryCardHorizontal: {
    width: '48%', // 2 per row
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3E8FF', // Very light purple border
    ...shadows.sm,
  },
  categoryIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F5F3FF', // Lightest purple bg
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  categoryNameHorizontal: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    lineHeight: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewAllText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#7C3AED',
  },
  statsSection: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...shadows.sm,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statsSectionTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  statValue: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  statValueSmall: {
    fontSize: 18,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  categoriesScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  categoryItem: {
    alignItems: 'center',
    width: 68,
  },
  categoryItemSmall: {
    width: 58,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  categoryIconSmall: {
    width: 44,
    height: 44,
  },
  categoryName: {
    fontSize: 10,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
    textAlign: 'center',
  },
  categoryNameSmall: {
    fontSize: 9,
  },
  impactCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    paddingVertical: spacing.xl,
    ...shadows.md,
    overflow: 'hidden',
    minHeight: 180,
  },

  // Glassmorphism Impact Styles
  glassImpactCard: {
    marginHorizontal: spacing.md,
    borderRadius: 24,
    height: 160,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
    ...shadows.md,
  },
  glassBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  glassContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  impactBgIcon: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    opacity: 0.1,
    transform: [{ rotate: '-15deg' }],
  },
  impactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  impactTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  impactSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.8)',
  },
  ecoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ecoBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#7C3AED',
  },
  impactGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Violet Theme Product Styles
  // Modern Product Card Styles
  productCardViolet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: spacing.md,
    ...shadows.md,
    overflow: 'hidden',
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.1)', // Very Subtle Violet Border
  },
  productImageViolet: {
    width: '100%',
    height: 120, // Taller Image
    backgroundColor: '#F3E8FF',
  },
  productInfoViolet: {
    padding: 10,
    paddingBottom: 4,
  },
  productNameViolet: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: 4,
    height: 36, // Fixed height for 2 lines
  },
  productBrandViolet: {
    fontSize: 10,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  productPriceRowViolet: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 8,
  },
  productPriceViolet: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: '#7C3AED',
  },
  productMrpViolet: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
  addBtnViolet: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    zIndex: 10,
    borderWidth: 0, // Ensure no border
  },
  addBtnTextViolet: {
    fontSize: 20,
    fontFamily: 'Inter-Medium',
    color: '#FFFFFF',
    marginTop: -2,
    marginLeft: 1,
  },
  // Violet Theme Order Styles
  recentOrderCardViolet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3E8FF',
    ...shadows.sm,
  },
  violetOrderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  violetIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  violetOrderNum: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  violetOrderDate: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: 2,
  },
  violetOrderRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  violetOrderPrice: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: '#8B5CF6',
  },
  impactItem: {
    alignItems: 'center',
    flex: 1,
  },
  impactValueGlass: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  impactLabelGlass: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  impactDividerGlass: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  // Modern Recent Order
  recentOrderCardModern: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: 16,
    ...shadows.sm,
  },
  orderIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3E8FF', // Light purple
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  recentOrderContentModern: {
    flex: 1,
  },
  modernOrderNumber: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  modernOrderItems: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: 2,
  },
  modernOrderStatus: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusTextModern: {
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.secondary,
  },
  statusDelivered: {
    color: '#10B981',
  },
  statusPending: {
    color: '#F59E0B',
  },
  recentOrderNumber: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: 4,
  },
  recentOrderDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
  },
  recentOrderDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.sm,
  },
  recentOrderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentOrderItemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recentOrderItemCount: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  recentOrderTotal: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  chevronContainer: {
    justifyContent: 'center',
    paddingRight: spacing.sm,
  },
  productsScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    ...shadows.sm,
  },
  productImage: {
    width: '100%',
    height: 90,
    borderRadius: borderRadius.md,
    backgroundColor: colors.neutral[100],
    marginBottom: spacing.xs,
  },
  reusableBadge: {
    position: 'absolute',
    top: spacing.sm + 4,
    left: spacing.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#22C55E',
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: borderRadius.sm,
  },
  reusableBadgeText: {
    fontSize: 8,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  productName: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
    marginBottom: 2,
    height: 28,
    lineHeight: 14,
  },
  productBrand: {
    fontSize: 9,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginBottom: 4,
  },
  productPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 13,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  productMrp: {
    fontSize: 10,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
  orderCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  orderInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  orderNumber: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  orderDate: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  orderItems: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  orderAmount: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
});
