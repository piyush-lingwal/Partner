import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Bell,
  HelpCircle,
  Shield,
  LogOut,
  ChevronRight,
  Building,
} from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius, shadows } from '../../theme';
import { Card, Badge, ProfileHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';

export default function PharmacyProfileScreen() {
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

  const menuItems = [
    {
      icon: <Bell size={20} color={colors.neutral[600]} />,
      label: 'Notifications',
      onPress: () => router.push('/(pharmacy)/notifications' as any),
    },
    {
      icon: <FileText size={20} color={colors.neutral[600]} />,
      label: 'Order History',
      onPress: () => router.push('/(pharmacy)/orders'),
    },
    {
      icon: <HelpCircle size={20} color={colors.neutral[600]} />,
      label: 'Help & Support',
      onPress: () => router.push('/help'),
    },
    {
      icon: <Building size={20} color={colors.neutral[600]} />,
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <ProfileHeader
          name={user?.name || 'Pharmacy Name'}
          id={user?.id || 'pharmacy1'}
          role="pharmacy"
        />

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
              <Text style={styles.detailLabel}>License Number</Text>
              <Text style={styles.detailValue}>{user?.licenseNumber || 'Not provided'}</Text>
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
