import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Share,
  Dimensions,
  useWindowDimensions,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import {
  Bell,
  Search,
  Package,
  Clock,
  ChevronRight,
  Copy,
  Share2,
  Coins,
  Leaf,
  TrendingUp,
  Award,
  CheckCircle,
  Truck,
  PackageCheck,
  Users,
  BookOpen,
  Video,
  FileText,
  MessageCircle,
  Heart,
  Sparkles,
  Play,
  ExternalLink,
  ClipboardList,
  Gift,
} from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../../theme';
import {
  Card,
  Badge,
  BannerCarousel,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { orderApi, rewardsApi, stockApi } from '../../services/api';
import { Order } from '../../services/types';

// Quick action items will be defined inside the component to use translations

// Promotional banners - Replace images with your own (Recommended size: 800x280px)
const promotionalBanners = [
  {
    id: '1',
    image: require('../../assets/images/banner-partner-saukhyam.png'),
    fullImage: true,
  },
  {
    id: '2',
    image: require('../../assets/images/banner-reliable-supply.png'),
    fullImage: true,
  },
  {
    id: '3',
    image: require('../../assets/images/banner-earn-coins.png'),
    fullImage: true,
  },
];

// Educational content will be defined inside the component

// Campaign materials will be defined inside the component

/**
 * Distributor Home Screen
 *
 * This is the main dashboard for the Distributor. It provides a comprehensive overview
 * of the distributor's business, including:
 * - Quick actions for key tasks (Orders, Stock, Network, Rewards).
 * - KPI cards displaying monthly orders, eco balance, and low stock alerts.
 * - Promotional banners and educational content carousels.
 * - A section for sharing referral codes.
 *
 * The screen fetches real-time data for orders, stock, and rewards to keep the
 * distributor informed.
 *
 * @component
 */
export default function DistributorHomeScreen() {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const quickActions = React.useMemo(() => [
    { id: 'orders', label: t('distributorHome', 'ordersLabel'), icon: Package, color: '#DB2777', route: '/(distributor)/orders' },
    { id: 'stock', label: t('distributorHome', 'myStock'), icon: ClipboardList, color: '#DB2777', route: '/(distributor)/stock' },
    { id: 'rewards', label: t('distributorHome', 'rewards'), icon: Gift, color: '#DB2777', route: '/(distributor)/rewards' },
    { id: 'network', label: t('distributorHome', 'myNetwork'), icon: Users, color: '#DB2777', route: '/(distributor)/network' },
  ], [t]);

  const educationalContent = React.useMemo(() => [
    {
      id: 'edu1',
      type: 'video',
      title: t('distributorHome', 'eduTitle1'),
      description: t('distributorHome', 'eduDesc1'),
      duration: '5 min',
      thumbnail: require('../../assets/images/edu_thumb_1.jpg'),
      color: '#EC4899',
      link: 'https://caresakhi.vercel.app',
    },
    {
      id: 'edu2',
      type: 'video',
      title: t('distributorHome', 'eduTitle2'),
      description: t('distributorHome', 'eduDesc2'),
      duration: '3 min',
      thumbnail: require('../../assets/images/edu_thumb_2.jpg'),
      color: '#22C55E',
      link: 'https://caresakhi.vercel.app',
    },
    {
      id: 'edu3',
      type: 'video',
      title: t('distributorHome', 'eduTitle3'),
      description: t('distributorHome', 'eduDesc3'),
      duration: '7 min',
      thumbnail: require('../../assets/images/edu_thumb_3.jpg'),
      color: '#DB2777',
      link: 'https://caresakhi.vercel.app',
    },
  ], [t]);

  const campaignMaterials = React.useMemo(() => [
    {
      id: 'camp1',
      title: t('distributorHome', 'campTitle1'),
      subtitle: t('distributorHome', 'campSubtitle1'),
      icon: Heart,
      color: '#DB2777',
      downloads: '2.3K',
      link: 'https://caresakhi.vercel.app',
    },
    {
      id: 'camp2',
      title: t('distributorHome', 'campTitle2'),
      subtitle: t('distributorHome', 'campSubtitle2'),
      icon: Leaf,
      color: '#DB2777',
      downloads: '1.8K',
      link: 'https://caresakhi.vercel.app',
    },
    {
      id: 'camp3',
      title: t('distributorHome', 'campTitle3'),
      subtitle: t('distributorHome', 'campSubtitle3'),
      icon: Sparkles,
      color: '#DB2777',
      downloads: '3.1K',
      link: 'https://caresakhi.vercel.app',
    },
  ], [t]);
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  // Compact layout when viewport is narrow (e.g. SE-class phones)
  const isSmallScreen = screenWidth < 380;

  const [orders, setOrders] = useState<Order[]>([]);
  const [ecoBalance, setEcoBalance] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Derive eco-impact metrics from delivered order data.
  // Numbers are rough estimates: each item ≈ 0.5 kg plastic saved, ≈ 1.2 kg CO₂.
  // Gives users a tangible sense of their environmental contribution.
  const deliveredOrders = orders.filter(o => o.status === 'delivered');
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
  const totalItemsDelivered = deliveredOrders.reduce((sum, o) => sum + o.items.length, 0);
  const impactStats = {
    plasticSavedKg: Math.round(totalItemsDelivered * 0.5 * 10) / 10 || 0,
    co2ReducedKg: Math.round(totalItemsDelivered * 1.2 * 10) / 10 || 0,
    treesEquivalent: Math.max(0, Math.floor(totalItemsDelivered / 5)),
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

  // Fetch all dashboard data in parallel to minimise perceived loading time.
  // Each call is independent, so Promise.all is safe here.
  const fetchData = async () => {
    if (!user?.id) return;
    try {
      const [ordersData, balance, stockItems] = await Promise.all([
        orderApi.getOrders(user.id, 'distributor'),
        rewardsApi.getEcoBalance(user.id),
        stockApi.getStockItems(user.id),
      ]);
      setOrders(ordersData);
      setEcoBalance(balance);
      // Count items below reorder level to surface low-stock alerts on dashboard
      setLowStockCount(stockItems.filter((s: any) => s.current_stock < s.min_stock).length);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchData();
    }
  }, [user?.id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleCopyCoupon = async () => {
    if (user?.couponCode) {
      await Clipboard.setStringAsync(user.couponCode);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Share referral code via plain text message — no image dependency.
  const handleShareCoupon = async () => {
    if (user?.couponCode) {
      try {
        const message =
          `🌿 *CareSakhi Partner — Refer & Earn!*\n\n` +
          `Join India's sustainable menstrual health supply network and earn *50 EcoCoins* on your first order!\n\n` +
          `🎁 *My Referral Code:* ${user.couponCode}\n\n` +
          `✅ Use this code while signing up on the CareSakhi Partner app.\n` +
          `✅ Place your first order & we both earn 50 EcoCoins!\n` +
          `✅ Redeem EcoCoins for real rewards.\n\n` +
          `Download the app & get started today! 🚀`;

        await Share.share({ message });

        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } catch (error) {
        console.error('Error sharing coupon:', error);
      }
    }
  };

  const handleShareEducation = async (title: string) => {
    try {
      await Share.share({
        message: `📚 Learn about "${title}" - Shared via CareSakhi Partner App. Join the movement for sustainable menstrual care! 🌿`,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error(error);
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const activeOrders = orders.filter(o =>
    ['accepted', 'processing', 'packed', 'dispatched'].includes(o.status)
  );
  const deliveredCount = deliveredOrders.length;

  const orderStats = {
    pending: pendingOrders.length,
    active: activeOrders.length,
    delivered: deliveredCount,
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Modern Header with Gradient */}
        <LinearGradient
          colors={['rgba(250, 36, 161, 0.99)', 'rgba(237, 58, 198, 1)']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Top Row: Logo/Greeting & Actions */}
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greetingText}>
                {currentDate.getHours() < 12 ? t('common', 'goodMorning') : currentDate.getHours() < 18 ? t('common', 'goodAfternoon') : t('common', 'goodEvening')}
              </Text>
              <Text style={styles.userNameText}>{user?.name || 'Partner'}</Text>
              <Text style={styles.dateText}>{formattedDate}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <TouchableOpacity
                style={styles.notificationBtn}
                onPress={() => router.push('/(distributor)/ai-assistant' as any)}
              >
                <Sparkles size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.notificationBtn}
                onPress={() => router.push('/(distributor)/notifications' as any)}
              >
                <Bell size={24} color="#FFFFFF" />
                {pendingOrders.length > 0 && <View style={styles.notificationDot} />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar Visual */}
          <TouchableOpacity
            style={styles.searchBarVisual}
            onPress={() => router.push('/(distributor)/orders')}
            activeOpacity={0.9}
          >
            <Search size={20} color={colors.text.tertiary} />
            <Text style={styles.searchText}>{t('distributorHome', 'searchPlaceholder')}</Text>
          </TouchableOpacity>

          {/* Integrated Referral Section */}
          <View style={styles.integratedReferral}>
            <View style={styles.referralTextContainer}>
              <Text style={styles.referralLabelWhite}>{t('auth', 'referralCode')}</Text>
              <View style={styles.codeRow}>
                <Text style={styles.referralCodeWhite}>
                  {user?.couponCode || t('common', 'loading').toUpperCase()}
                </Text>
                <TouchableOpacity onPress={handleCopyCoupon} style={styles.copyIconBtn}>
                  <Copy size={16} color="rgba(255,255,255,0.9)" />
                </TouchableOpacity>
              </View>
              <Text style={styles.referralHintWhite}>{t('distributorHome', 'referralHint')}</Text>
            </View>
            <TouchableOpacity style={styles.shareBtnWhite} onPress={handleShareCoupon}>
              <Share2 size={20} color="#DB2777" />
              <Text style={styles.shareBtnText}>{t('distributorHome', 'share')}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Quick Actions Grid - Redesigned */}
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickActionItem}
              onPress={() => router.push(action.route as any)}
              activeOpacity={0.7}
            >
              <View style={styles.quickActionIconContainer}>
                <action.icon size={26} color="#DB2777" strokeWidth={1.5} />
                {action.id === 'orders' && pendingOrders.length > 0 && (
                  <View style={styles.quickActionBadge}>
                    <Text style={styles.quickActionBadgeText}>{pendingOrders.length}</Text>
                  </View>
                )}
                {action.id === 'stock' && lowStockCount > 0 && (
                  <View style={styles.quickActionBadge}>
                    <Text style={styles.quickActionBadgeText}>{lowStockCount}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* What's New - Banner Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('distributorHome', 'whatsNew')}</Text>
        </View>
        <BannerCarousel banners={promotionalBanners} autoPlay autoPlayInterval={4000} />

        {/* Order Stats Section */}
        <View style={styles.statsSection}>
          <View style={styles.statsHeader}>
            <Text style={styles.statsSectionTitle}>{t('distributorHome', 'Received Order Overview')}</Text>
            <TouchableOpacity
              style={styles.viewAllBtn}
              onPress={() => router.push('/(distributor)/orders')}
            >
              <Text style={styles.viewAllText}>{t('common', 'viewAll')}</Text>
              <ChevronRight size={16} color="#DB2777" />
            </TouchableOpacity>
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Clock size={24} color="#DB2777" strokeWidth={1.5} />
              </View>
              <Text style={[styles.statValue, isSmallScreen && styles.statValueSmall]}>{orderStats.pending}</Text>
              <Text style={styles.statLabel}>{t('orders', 'pending')}</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Truck size={24} color="#DB2777" strokeWidth={1.5} />
              </View>
              <Text style={[styles.statValue, isSmallScreen && styles.statValueSmall]}>{orderStats.active}</Text>
              <Text style={styles.statLabel}>{t('orders', 'active')}</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <CheckCircle size={24} color="#DB2777" strokeWidth={1.5} />
              </View>
              <Text style={[styles.statValue, isSmallScreen && styles.statValueSmall]}>{orderStats.delivered}</Text>
              <Text style={styles.statLabel}>{t('orders', 'delivered')}</Text>
            </View>
          </View>
        </View>

        {/* ── PayLater Clean & Light ────────────────────────── */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/(distributor)/pay-later' as any)}
          style={styles.payLaterContainer}
        >
          <View style={styles.payLaterCard}>
            {/* Top Row: Title & Badge */}
            <View style={styles.payLaterHeaderRow}>
              <View style={styles.payLaterTitleRow}>
                <View style={styles.payLaterIconCircle}>
                  <Coins size={18} color="#BE185D" />
                </View>
                <Text style={styles.payLaterTitleText}>{t('payLater', 'title')}</Text>
              </View>
              <View style={styles.comingSoonPill}>
                <Text style={styles.comingSoonPillText}>{t('distributorHome', 'comingSoon')}</Text>
              </View>
            </View>

            {/* Middle Row: Big Amount & Illustration */}
            <View style={styles.payLaterContentRow}>
              <View>
                <Text style={styles.payLaterLabel}>{t('payLater', 'instantCredit')}</Text>
                <View style={styles.payLaterAmountWrapper}>
                  <Text style={styles.payLaterCurrency}>₹</Text>
                  <Text style={styles.payLaterAmount}>10,000</Text>
                </View>
                <View style={styles.payLaterFeatureRow}>
                  <CheckCircle size={14} color="#059669" />
                  <Text style={styles.payLaterFeatureText}>{t('payLater', 'interestFree')}</Text>
                </View>
              </View>

              {/* Decorative Icon/Illustration Placeholders */}
              <View style={styles.payLaterIllustration}>
                <LinearGradient
                  colors={['#FCE7F3', '#FBCFE8']}
                  style={styles.payLaterIlluCircle}
                >
                  <Sparkles size={24} color="#DB2777" />
                </LinearGradient>
              </View>
            </View>

            {/* Bottom Row: CTA */}
            <TouchableOpacity
              style={styles.payLaterCta}
              onPress={() => router.push('/(distributor)/pay-later' as any)}
            >
              <LinearGradient
                colors={['#DB2777', '#BE185D']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.payLaterCtaGradient}
              >
                <Text style={styles.payLaterCtaText}>{t('payLater', 'getEarlyAccess')}</Text>
                <ChevronRight size={16} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Educational Content Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <BookOpen size={20} color="#DB2777" />
            <Text style={styles.sectionTitle}>{t('distributorHome', 'learnAndShare')}</Text>
          </View>
          <TouchableOpacity style={styles.viewAllBtn}>
            <Text style={styles.viewAllText}>{t('common', 'viewAll')}</Text>
            <ChevronRight size={16} color="#DB2777" />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.eduScroll}
        >
          {educationalContent.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.eduCard}
              onPress={() => item.link && Linking.openURL(item.link)}
            >
              <View style={styles.eduImageContainer}>
                <Image
                  source={item.thumbnail}
                  style={styles.eduImage}
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.7)']}
                  style={styles.eduImageOverlay}
                />
                {item.type === 'video' && (
                  <View style={[styles.eduPlayBtn, { backgroundColor: item.color }]}>
                    <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
                  </View>
                )}
                <View style={styles.eduDuration}>
                  {item.type === 'video' ? (
                    <Video size={10} color="#FFFFFF" />
                  ) : (
                    <FileText size={10} color="#FFFFFF" />
                  )}
                  <Text style={styles.eduDurationText}>{item.duration}</Text>
                </View>
              </View>
              <View style={styles.eduContent}>
                <Text style={styles.eduTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.eduDescription} numberOfLines={2}>{item.description}</Text>
                <TouchableOpacity
                  style={styles.eduShareBtn}
                  onPress={() => handleShareEducation(item.title)}
                >
                  <Share2 size={12} color="#7C3AED" />
                  <Text style={styles.eduShareText}>Share</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Campaign Materials Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <MessageCircle size={20} color="#EC4899" />
            <Text style={styles.sectionTitle}>{t('distributorHome', 'awarenessCampaigns')}</Text>
          </View>
        </View>
        <View style={styles.campaignGrid}>
          {campaignMaterials.map((campaign) => (
            <TouchableOpacity
              key={campaign.id}
              style={styles.campaignCard}
              onPress={() => campaign.link && Linking.openURL(campaign.link)}
            >
              <View style={styles.campaignIconContainer}>
                <campaign.icon size={24} color="#DB2777" strokeWidth={1.5} />
              </View>
              <View style={styles.campaignInfo}>
                <Text style={styles.campaignTitle} numberOfLines={1}>{campaign.title}</Text>
                <Text style={styles.campaignSubtitle} numberOfLines={1}>{campaign.subtitle}</Text>
              </View>
              <View style={styles.campaignMeta}>
                <Text style={styles.campaignDownloads}>{campaign.downloads}</Text>
                <ExternalLink size={14} color={colors.text.tertiary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Impact Stats Card - Redesigned */}
        <View style={styles.impactCard}>
          <View style={styles.impactHeader}>
            <View style={styles.impactTitleRow}>
              <View style={styles.impactIconContainer}>
                <Leaf size={20} color="#059669" />
              </View>
              <View>
                <Text style={styles.impactTitle}>{t('distributorHome', 'yourImpact')}</Text>
                <Text style={styles.impactSubtitle}>{t('distributorHome', 'environmentalContribution')}</Text>
              </View>
            </View>
            <Badge label={t('distributorHome', 'thisMonth')} variant="success" size="sm" />
          </View>

          <View style={styles.impactGrid}>
            <View style={styles.impactItem}>
              <View style={styles.impactCircle}>
                <Text style={styles.impactEmoji}>🥤</Text>
              </View>
              <Text style={styles.impactValue}>
                {impactStats.plasticSavedKg}
              </Text>
              <Text style={styles.impactUnit}>{t('distributorHome', 'kgPlastic')}</Text>
            </View>

            <View style={styles.impactDivider} />

            <View style={styles.impactItem}>
              <View style={styles.impactCircle}>
                <Text style={styles.impactEmoji}>☁️</Text>
              </View>
              <Text style={styles.impactValue}>
                {impactStats.co2ReducedKg}
              </Text>
              <Text style={styles.impactUnit}>{t('distributorHome', 'kgCo2')}</Text>
            </View>

            <View style={styles.impactDivider} />

            <View style={styles.impactItem}>
              <View style={styles.impactCircle}>
                <Text style={styles.impactEmoji}>🌳</Text>
              </View>
              <Text style={styles.impactValue}>
                {impactStats.treesEquivalent}
              </Text>
              <Text style={styles.impactUnit}>{t('distributorHome', 'impactTrees')}</Text>
            </View>
          </View>
        </View>

        {/* Performance Stats */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('distributorHome', 'performance')}</Text>
        </View>
        <Card variant="elevated" padding="md" style={styles.performanceCard}>
          <View style={styles.performanceRow}>
            <View style={styles.performanceItem}>
              <View style={[styles.perfIcon, { backgroundColor: '#DCFCE7' }]}>
                <Package size={18} color="#22C55E" />
              </View>
              <Text style={[styles.performanceValue, isSmallScreen && styles.performanceValueSmall]}>
                {deliveredCount}
              </Text>
              <Text style={styles.performanceLabel}>{t('orders', 'delivered')}</Text>
            </View>
            <View style={styles.performanceDivider} />
            <View style={styles.performanceItem}>
              <View style={[styles.perfIcon, { backgroundColor: '#FEF3C7' }]}>
                <Coins size={18} color="#F59E0B" />
              </View>
              <Text style={[styles.performanceValue, isSmallScreen && styles.performanceValueSmall]}>
                {ecoBalance}
              </Text>
              <Text style={styles.performanceLabel}>{t('rewards', 'ecoCoins')}</Text>
            </View>
            <View style={styles.performanceDivider} />
            <View style={styles.performanceItem}>
              <View style={[styles.perfIcon, { backgroundColor: '#FCE7F3' }]}>
                <TrendingUp size={18} color="#EC4899" />
              </View>
              <Text style={[styles.performanceValue, isSmallScreen && styles.performanceValueSmall]}>
                {orders.length > 0 ? Math.round((deliveredCount / orders.length) * 100) : 0}%
              </Text>
              <Text style={styles.performanceLabel}>{t('distributorHome', 'fulfilled')}</Text>
            </View>
          </View>
        </Card>

        {/* Pending Orders */}
        {pendingOrders.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('distributorHome', 'newOrders')}</Text>
              <TouchableOpacity
                style={styles.viewAllBtn}
                onPress={() => router.push('/(distributor)/orders')}
              >
                <Text style={styles.viewAllText}>{t('common', 'viewAll')}</Text>
                <ChevronRight size={16} color="#EC4899" />
              </TouchableOpacity>
            </View>
            {pendingOrders.slice(0, 2).map(order => (
              <Card
                key={order.id}
                variant="elevated"
                padding="md"
                style={styles.orderCard}
                onPress={() => router.push(`/(distributor)/order/${order.id}` as any)}
              >
                <View style={styles.orderHeader}>
                  <View style={styles.orderInfo}>
                    <Text style={styles.orderNumber}>{order.order_number}</Text>
                    <Text style={styles.pharmacyName} numberOfLines={1}>{order.pharmacy_name}</Text>
                  </View>
                  <View style={styles.orderBadges}>
                    {order.priority === 'urgent' && (
                      <Badge label="Urgent" variant="error" size="sm" />
                    )}
                    <Badge label="New" variant="warning" size="sm" />
                  </View>
                </View>
                <View style={styles.orderDetails}>
                  {order.items.length} {order.items.length === 1 ? t('orders', 'item') : t('orders', 'items')}
                  <Text style={styles.orderAmount}>₹{order.total_amount.toLocaleString()}</Text>
                </View>
              </Card>
            ))}
          </>
        )}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF2F8', // very light pink background
  },
  // Header Styles
  headerGradient: {
    paddingTop: spacing.xl + spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    ...shadows.md,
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
    color: 'rgba(255, 255, 255, 0.95)',
    marginBottom: 2,
  },
  userNameText: {
    fontSize: 26, // Slightly larger
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  notificationBtn: {
    position: 'relative',
    padding: spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: borderRadius.full,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F43F5E',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  searchBarVisual: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
    ...shadows.md,
    borderWidth: 1,
    borderColor: '#FCE7F3', // Light pink border
  },
  searchText: {
    marginLeft: spacing.sm,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
  },
  integratedReferral: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  referralTextContainer: {
    flex: 1,
  },
  referralLabelWhite: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 2,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  referralCodeWhite: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    letterSpacing: 1,
    marginRight: spacing.xs,
  },
  copyIconBtn: {
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: borderRadius.sm,
  },
  referralHintWhite: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: '#F0FDF4', // Keep green hint as it's eco-related
  },
  shareBtnWhite: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
    ...shadows.sm,
  },
  shareBtnText: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: '#DB2777',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, // More padding on sides
    paddingVertical: spacing.lg,
    marginBottom: spacing.xs,
  },
  quickActionItem: {
    alignItems: 'center',
    width: 65, // Fixed width for alignment
  },
  quickActionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 20, // Modern Squaricle
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FCE7F3', // Light pink border
    ...shadows.md,
    shadowColor: '#DB2777', // subtle pink shadow
    shadowOpacity: 0.1,
  },
  quickActionBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F43F5E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    zIndex: 10,
  },
  quickActionBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  quickActionLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg, // Wider alignment
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: 17, // Larger title
    fontFamily: 'Inter-Bold',
    color: '#831843', // Dark pink/red title
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FCE7F3', // Light pink pill
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: borderRadius.full,
  },
  viewAllText: {
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
    color: '#DB2777',
  },
  statsSection: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: spacing.md,
    ...shadows.md,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statsSectionTitle: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    backgroundColor: '#FAFAFA',
    borderRadius: borderRadius.md,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: '#FCE7F3', // Light pink border
    ...shadows.sm,
    shadowColor: '#DB2777', // subtle pink shadow
    shadowOpacity: 0.1,
  },
  statValue: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  statValueSmall: {
    fontSize: 18,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    marginTop: 2,
  },
  // Educational Content Styles
  eduScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.md, // More gap
  },
  eduCard: {
    width: 170,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.md,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  eduImageContainer: {
    height: 100,
    position: 'relative',
  },
  eduImage: {
    width: '100%',
    height: '100%',
  },
  eduImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
  },
  eduPlayBtn: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -16,
    marginLeft: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(219, 39, 119, 0.9)', // Pink play button
  },
  eduDuration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: borderRadius.full,
  },
  eduDurationText: {
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  eduContent: {
    padding: spacing.md,
  },
  eduTitle: {
    fontSize: 13,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: 4,
    lineHeight: 18,
  },
  eduDescription: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 15,
    marginBottom: spacing.sm,
  },
  eduShareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#FCE7F3',
    borderRadius: borderRadius.full,
  },
  eduShareText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: '#DB2777',
  },
  // Campaign Materials Styles
  campaignGrid: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  campaignCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.xs,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  campaignIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: '#FCE7F3', // Light pink border
    ...shadows.sm,
    shadowColor: '#DB2777', // subtle pink shadow
    shadowOpacity: 0.1,
  },
  campaignInfo: {
    flex: 1,
  },
  campaignTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: 2,
  },
  campaignSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  campaignMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F4F6',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: borderRadius.sm,
  },
  campaignDownloads: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
  },
  // Impact Card Styles
  impactCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: 20,
    padding: spacing.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1FAE5', // Soft green border
    ...shadows.md,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  impactTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  impactIconContainer: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  impactTitle: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: '#065F46', // Dark green text
  },
  impactSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: '#6EE7B7', // Light green secondary text
  },
  impactGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  impactItem: {
    alignItems: 'center',
    flex: 1,
  },
  impactCircle: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  impactEmoji: {
    fontSize: 20,
  },
  impactValue: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#047857', // Strong green value
  },
  impactUnit: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    marginTop: 2,
  },
  impactDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#ECFDF5',
  },
  performanceCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.xl, // Extra space at bottom
    borderWidth: 1,
    borderColor: '#FCE7F3',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  performanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  performanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  perfIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  performanceDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#F3F4F6',
  },
  performanceValue: {
    fontSize: 19,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  performanceValueSmall: {
    fontSize: 16,
  },
  performanceLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  orderCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: spacing.md,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  orderInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  orderNumber: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: 2,
  },
  pharmacyName: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  orderBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginTop: spacing.xs,
  },
  orderItems: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  orderAmount: {
    fontSize: 15,
    fontFamily: 'Inter-Bold',
    color: '#DB2777', // Pink amount
  },
  // ── PayLater Clean & Light Styles ────────────────────
  payLaterContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    marginTop: spacing.xl,
  },
  payLaterCard: {
    backgroundColor: '#FFF1F2', // Rose-50
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#FECDD3', // Rose-200
    ...shadows.lg,
  },
  payLaterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  payLaterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  payLaterIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FCE7F3', // Rose-100
    alignItems: 'center',
    justifyContent: 'center',
  },
  payLaterTitleText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#881337', // Rose-900
    marginLeft: 4,
  },
  comingSoonPill: {
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  comingSoonPillText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#BE185D',
    letterSpacing: 0.5,
  },
  payLaterContentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  payLaterLabel: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: '#9F1239', // Rose-800
    marginBottom: 4,
  },
  payLaterAmountWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  payLaterCurrency: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#BE185D',
    marginTop: 6,
    marginRight: 2,
  },
  payLaterAmount: {
    fontSize: 32,
    fontFamily: 'Inter-Black',
    color: '#BE185D', // Pink-700
    letterSpacing: -0.5,
  },
  payLaterFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  payLaterFeatureText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#059669', // Green for "0% interest"
  },
  payLaterIllustration: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  payLaterIlluCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    ...shadows.sm,
  },
  payLaterCta: {
    borderRadius: 12,
    ...shadows.sm,
  },
  payLaterCtaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  payLaterCtaText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
});
