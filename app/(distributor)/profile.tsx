import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import {
  Phone,
  Mail,
  MapPin,
  FileText,
  Bell,
  HelpCircle,
  Shield,
  LogOut,
  ChevronRight,
  Truck,
  Copy,
  Share2,
  CheckCircle,
} from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius, shadows } from '../../theme';
import { Card, Badge, ProfileHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';

export default function DistributorProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

  const handleCopyCoupon = async () => {
    if (user?.couponCode) {
      await Clipboard.setStringAsync(user.couponCode);
      Alert.alert('Copied!', 'Coupon code copied to clipboard');
    }
  };

  const handleShareCoupon = async () => {
    if (user?.couponCode) {
      try {
        await Share.share({
          message: `Join CareSakhi using my referral code: ${user.couponCode}. Download the app now!`,
        });
      } catch (error) {
        console.error(error);
      }
    }
  };

  const menuItems = [
    {
      icon: <Bell size={20} color={colors.neutral[600]} />,
      label: 'Notifications',
      onPress: () => router.push('/(distributor)/notifications' as any),
    },
    {
      icon: <FileText size={20} color={colors.neutral[600]} />,
      label: 'Order History',
      onPress: () => router.push('/(distributor)/orders'),
    },
    {
      icon: <HelpCircle size={20} color={colors.neutral[600]} />,
      label: 'Help & Support',
      onPress: () => router.push('/help'),
    },
    {
      icon: <Truck size={20} color={colors.neutral[600]} />,
      label: 'About Us',
      onPress: () => router.push('/about'),
    },
    {
      icon: <Shield size={20} color={colors.neutral[600]} />,
      label: 'Privacy Policy',
      onPress: () => router.push('/privacy'),
    },
    {
      icon: <FileText size={20} color={colors.neutral[600]} />,
      label: 'Terms & Conditions',
      onPress: () => router.push('/terms'),
    },
  ];

  const getKycBadgeVariant = (status?: string): 'success' | 'warning' | 'error' => {
    switch (status) {
      case 'verified':
        return 'success';
      case 'pending':
        return 'warning';
      default:
        return 'error';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <ProfileHeader
          name={user?.name || 'Distributor Name'}
          id={user?.id || 'dist1'}
          role="distributor"
        />

        <Card variant="elevated" padding="md" style={styles.kycCard}>
          <View style={styles.kycRow}>
            <Text style={styles.kycLabel}>KYC Status:</Text>
            <Badge
              label={user?.kycStatus?.charAt(0).toUpperCase() + (user?.kycStatus?.slice(1) || '')}
              variant={getKycBadgeVariant(user?.kycStatus)}
              icon={
                user?.kycStatus === 'verified' ? (
                  <CheckCircle size={12} color={colors.success[700]} />
                ) : undefined
              }
            />
          </View>
        </Card>

        <Card variant="elevated" padding="lg" style={styles.couponCard}>
          <View style={styles.couponHeader}>
            <Text style={styles.couponTitle}>Your Referral Code</Text>
            <Badge label="Share & Earn" variant="success" />
          </View>
          <Text style={styles.couponCode}>{user?.couponCode}</Text>
          <Text style={styles.couponDescription}>
            Share this code with pharmacies to earn EcoCoins when they sign up!
          </Text>
          <View style={styles.couponActions}>
            <TouchableOpacity style={styles.couponButton} onPress={handleCopyCoupon}>
              <Copy size={18} color={colors.primary[500]} />
              <Text style={styles.couponButtonText}>Copy Code</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.couponButtonPrimary} onPress={handleShareCoupon}>
              <Share2 size={18} color={colors.neutral[0]} />
              <Text style={styles.couponButtonTextPrimary}>Share</Text>
            </TouchableOpacity>
          </View>
        </Card>

        <Card variant="elevated" padding="lg" style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Account Details</Text>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Phone size={18} color={colors.primary[500]} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Phone Number</Text>
              <Text style={styles.detailValue}>+91 {user?.phone}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Mail size={18} color={colors.primary[500]} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Email Address</Text>
              <Text style={styles.detailValue}>{user?.email}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <MapPin size={18} color={colors.primary[500]} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Address</Text>
              <Text style={styles.detailValue}>
                {user?.address}, {user?.city}
              </Text>
            </View>
          </View>

          <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
            <View style={styles.detailIcon}>
              <FileText size={18} color={colors.primary[500]} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>GST Number</Text>
              <Text style={styles.detailValue}>{user?.gstNumber || 'Not provided'}</Text>
            </View>
          </View>
        </Card>

        <Card variant="elevated" padding="none" style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, index === menuItems.length - 1 && styles.menuItemLast]}
              onPress={item.onPress}
            >
              <View style={styles.menuItemLeft}>
                {item.icon}
                <Text style={styles.menuItemLabel}>{item.label}</Text>
              </View>
              <ChevronRight size={20} color={colors.neutral[400]} />
            </TouchableOpacity>
          ))}
        </Card>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color={colors.error[500]} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0</Text>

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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  kycCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  kycRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  kycLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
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
  couponTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  couponCode: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.primary[600],
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  couponDescription: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  couponActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  couponButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary[500],
    gap: 6,
  },
  couponButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[500],
  },
  couponButtonPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[500],
    gap: 6,
  },
  couponButtonTextPrimary: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral[0],
  },
  detailsCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
  },
  detailValue: {
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
    marginTop: 2,
  },
  menuCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuItemLabel: {
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.error[50],
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.error[500],
  },
  version: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
