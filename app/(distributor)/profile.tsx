import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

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
  ShoppingBag,
  Truck,
  CheckCircle,
  Coins,
  Bot,
  Wallet,
  Clock,
  ArrowRight,
  Download,
  Users,
  Store,
  Unlink,
  Globe,
  User as UserIcon,
  Sparkles,
  Award,
  CreditCard,
  Settings,
} from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../../theme';
import { Card, Badge, IdentityCard, RedeemModal } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { rewardsApi } from '../../services/api';
import { generateIdCardPdf } from '../../utils/pdfGenerator';
import { getLinkedPharmacies, unlinkPharmacy } from '../../services/relationshipApi';
import { User } from '../../services/types';

/**
 * Distributor Profile Screen — Modern Redesign
 *
 * A premium, gradient-rich profile screen with:
 * - Hero header with avatar, name, and role badge
 * - Quick stats row (Eco Coins, Linked Pharmacies, KYC)
 * - Identity card with download
 * - Linked pharmacies management
 * - Account details
 * - Settings menu
 * - Language toggle
 *
 * @component
 */
export default function DistributorProfileScreen() {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const [ecoBalance, setEcoBalance] = useState(0);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [linkedPharmacies, setLinkedPharmacies] = useState<User[]>([]);
  const [loadingPharmacies, setLoadingPharmacies] = useState(true);

  useEffect(() => {
    const fetchBalance = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const balance = await rewardsApi.getEcoBalance(user.id);
        setEcoBalance(balance);
      } catch (error) {
        console.error('Error fetching eco balance:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
    fetchLinkedPharmacies();
  }, [user?.id]);

  const fetchLinkedPharmacies = async () => {
    if (!user?.id) return;

    setLoadingPharmacies(true);
    try {
      const pharmacies = await getLinkedPharmacies(user.id);
      setLinkedPharmacies(pharmacies);
    } catch (error) {
      console.error('Error fetching linked pharmacies:', error);
    } finally {
      setLoadingPharmacies(false);
    }
  };

  const handleUnlinkPharmacy = (pharmacy: User) => {
    Alert.alert(
      'Unlink Pharmacy',
      `Are you sure you want to unlink ${pharmacy.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unlink',
          style: 'destructive',
          onPress: async () => {
            try {
              await unlinkPharmacy(user?.id || '', pharmacy.id);
              setLinkedPharmacies(prev => prev.filter(p => p.id !== pharmacy.id));
              Alert.alert('Success', 'Pharmacy unlinked successfully');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to unlink pharmacy');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(t('profile', 'logout'), t('profile', 'logoutConfirm'), [
      { text: t('common', 'cancel'), style: 'cancel' },
      {
        text: t('profile', 'logout'),
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

  const getKycLabel = (status?: string) => {
    switch (status) {
      case 'verified': return '✓ Verified';
      case 'pending': return '⏳ Pending';
      default: return '✗ Unverified';
    }
  };

  const getKycColor = (status?: string) => {
    switch (status) {
      case 'verified': return '#059669';
      case 'pending': return '#F59E0B';
      default: return '#EF4444';
    }
  };

  // Get user initials for avatar
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'CS';

  const menuSections = [
    {
      title: language === 'hi' ? 'सामान्य' : 'General',
      items: [
        {
          icon: <Bot size={20} color="#DB2777" />,
          label: language === 'hi' ? 'सखी AI' : 'Sakhi AI',
          subtitle: language === 'hi' ? 'AI सहायक से बात करें' : 'Chat with AI Assistant',
          onPress: () => router.push('/(distributor)/ai-assistant' as any),
          iconBg: '#FDF2F8',
        },
        {
          icon: <Bell size={20} color="#F59E0B" />,
          label: t('profile', 'notifications'),
          subtitle: language === 'hi' ? 'अपडेट और अलर्ट' : 'Updates & Alerts',
          onPress: () => router.push('/(distributor)/notifications' as any),
          iconBg: '#FFFBEB',
        },
        {
          icon: <FileText size={20} color="#3B82F6" />,
          label: t('profile', 'orderHistory'),
          subtitle: language === 'hi' ? 'सभी ऑर्डर देखें' : 'View all orders',
          onPress: () => router.push('/(distributor)/orders'),
          iconBg: '#EFF6FF',
        },
      ],
    },
    {
      title: language === 'hi' ? 'सहायता और कानूनी' : 'Support & Legal',
      items: [
        {
          icon: <HelpCircle size={20} color="#8B5CF6" />,
          label: t('profile', 'helpAndSupport'),
          subtitle: language === 'hi' ? 'FAQ और संपर्क' : 'FAQs & Contact',
          onPress: () => router.push('/help'),
          iconBg: '#F5F3FF',
        },
        {
          icon: <Truck size={20} color="#06B6D4" />,
          label: t('profile', 'aboutUs'),
          subtitle: language === 'hi' ? 'CareSakhi के बारे में' : 'About CareSakhi',
          onPress: () => router.push('/about'),
          iconBg: '#ECFEFF',
        },
        {
          icon: <Shield size={20} color="#10B981" />,
          label: t('profile', 'privacyPolicy'),
          onPress: () => router.push('/privacy'),
          iconBg: '#ECFDF5',
        },
        {
          icon: <FileText size={20} color="#6B7280" />,
          label: t('profile', 'termsAndConditions'),
          onPress: () => router.push('/terms'),
          iconBg: '#F3F4F6',
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero Header with Gradient ── */}
        <LinearGradient
          colors={['#DB2777', '#BE185D', '#9D174D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          {/* Title Row */}
          <Text style={styles.heroTitle}>{t('profile', 'title')}</Text>

          {/* Avatar + Info */}
          <View style={styles.profileRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Partner'}</Text>
              <Text style={styles.profileRole}>
                {language === 'hi' ? 'डिस्ट्रीब्यूटर' : 'Distributor'}
              </Text>
              {user?.partnerId && (
                <View style={styles.partnerIdPill}>
                  <Text style={styles.partnerIdText}>ID: {user.partnerId}</Text>
                </View>
              )}
            </View>
            {/* KYC badge */}
            <View style={[styles.kycPill, { backgroundColor: getKycColor(user?.kycStatus) + '20' }]}>
              <Text style={[styles.kycPillText, { color: getKycColor(user?.kycStatus) }]}>
                {getKycLabel(user?.kycStatus)}
              </Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(distributor)/rewards')}>
              <Coins size={18} color="#FDE68A" />
              <Text style={styles.statValue}>{loading ? '...' : ecoBalance}</Text>
              <Text style={styles.statLabel}>{language === 'hi' ? 'इको कॉइन' : 'Eco Coins'}</Text>
            </TouchableOpacity>
            <View style={styles.statDivider} />
            <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(distributor)/network' as any)}>
              <Store size={18} color="#FDE68A" />
              <Text style={styles.statValue}>{loadingPharmacies ? '...' : linkedPharmacies.length}</Text>
              <Text style={styles.statLabel}>{language === 'hi' ? 'फार्मेसी' : 'Pharmacies'}</Text>
            </TouchableOpacity>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <CheckCircle size={18} color="#FDE68A" />
              <Text style={styles.statValue}>{user?.kycStatus === 'verified' ? '✓' : '✗'}</Text>
              <Text style={styles.statLabel}>KYC</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Identity Card ── */}
        {user && (
          <>
            <IdentityCard user={user} variant="distributor" />
            <TouchableOpacity
              style={styles.downloadBtn}
              onPress={() => generateIdCardPdf(user, 'distributor')}
            >
              <Download size={16} color="#DB2777" />
              <Text style={styles.downloadBtnText}>{t('profile', 'downloadIdCard')}</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Linked Pharmacies ── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.sectionIconBox, { backgroundColor: '#FDF2F8' }]}>
                <Store size={20} color="#DB2777" />
              </View>
              <View>
                <Text style={styles.sectionTitle}>{t('profile', 'linkedPharmacies')}</Text>
                <Text style={styles.sectionSubtitle}>
                  {linkedPharmacies.length} {language === 'hi' ? 'लिंक्ड' : 'linked'}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => router.push('/(distributor)/network' as any)}
            >
              <Text style={styles.addBtnText}>{language === 'hi' ? 'नेटवर्क' : 'Network'}</Text>
              <ChevronRight size={14} color="#DB2777" />
            </TouchableOpacity>
          </View>

          {loadingPharmacies ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="small" color="#DB2777" />
            </View>
          ) : linkedPharmacies.length > 0 ? (
            <View style={styles.pharmaciesList}>
              {linkedPharmacies.map((pharmacy, index) => (
                <View
                  key={pharmacy.id}
                  style={[
                    styles.pharmacyItem,
                    index < linkedPharmacies.length - 1 && styles.pharmacyItemBorder,
                  ]}
                >
                  <View style={styles.pharmacyAvatar}>
                    <Text style={styles.pharmacyAvatarText}>
                      {pharmacy.name?.[0]?.toUpperCase() || 'P'}
                    </Text>
                  </View>
                  <View style={styles.pharmacyInfo}>
                    <Text style={styles.pharmacyName} numberOfLines={1}>{pharmacy.name}</Text>
                    {pharmacy.shopName && (
                      <Text style={styles.pharmacyShop} numberOfLines={1}>{pharmacy.shopName}</Text>
                    )}
                    <View style={styles.pharmacyMeta}>
                      {pharmacy.phone && (
                        <Text style={styles.pharmacyMetaText}>📞 {pharmacy.phone}</Text>
                      )}
                      {pharmacy.city && (
                        <Text style={styles.pharmacyMetaText}>📍 {pharmacy.city}</Text>
                      )}
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.unlinkBtn}
                    onPress={() => handleUnlinkPharmacy(pharmacy)}
                  >
                    <Unlink size={14} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Users size={28} color="#D1D5DB" />
              </View>
              <Text style={styles.emptyTitle}>{t('network', 'noLinkedPharmacies')}</Text>
              <Text style={styles.emptyText}>{t('network', 'linkPharmacyHint')}</Text>
              {user?.couponCode && (
                <View style={styles.referralPill}>
                  <Text style={styles.referralPillLabel}>
                    {t('profile', 'shareReferralLabel')}{' '}
                  </Text>
                  <Text style={styles.referralPillCode}>{user.couponCode}</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* ── Account Details ── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.sectionIconBox, { backgroundColor: '#EFF6FF' }]}>
                <UserIcon size={20} color="#3B82F6" />
              </View>
              <Text style={styles.sectionTitle}>{t('profile', 'accountDetails')}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIconBox, { backgroundColor: '#FDF2F8' }]}>
              <Phone size={16} color="#DB2777" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('profile', 'phoneNumber')}</Text>
              <Text style={styles.detailValue}>+91 {user?.phone}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Mail size={16} color="#3B82F6" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('profile', 'emailAddress')}</Text>
              <Text style={styles.detailValue}>{user?.email}</Text>
            </View>
          </View>

          <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.detailIconBox, { backgroundColor: '#ECFDF5' }]}>
              <MapPin size={16} color="#10B981" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('profile', 'address')}</Text>
              <Text style={styles.detailValue}>
                {user?.address}, {user?.city}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Language Toggle ── */}
        <View style={styles.sectionCard}>
          <View style={styles.langRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.sectionIconBox, { backgroundColor: '#F5F3FF' }]}>
                <Globe size={20} color="#8B5CF6" />
              </View>
              <Text style={styles.sectionTitle}>{t('profile', 'language')}</Text>
            </View>
            <View style={styles.langToggle}>
              <TouchableOpacity
                style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
                onPress={() => setLanguage('en')}
              >
                <Text style={[styles.langBtnText, language === 'en' && styles.langBtnTextActive]}>EN</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langBtn, language === 'hi' && styles.langBtnActive]}
                onPress={() => setLanguage('hi')}
              >
                <Text style={[styles.langBtnText, language === 'hi' && styles.langBtnTextActive]}>हिंदी</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── Menu Sections ── */}
        {menuSections.map((section, sIdx) => (
          <View key={sIdx} style={styles.sectionCard}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            {section.items.map((item, iIdx) => (
              <TouchableOpacity
                key={iIdx}
                style={[
                  styles.menuItem,
                  iIdx < section.items.length - 1 && styles.menuItemBorder,
                ]}
                onPress={item.onPress}
                activeOpacity={0.6}
              >
                <View style={[styles.menuIconBox, { backgroundColor: item.iconBg || '#F3F4F6' }]}>
                  {item.icon}
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  {item.subtitle && (
                    <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                  )}
                </View>
                <ChevronRight size={18} color="#D1D5DB" />
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* ── Logout ── */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>{t('profile', 'logout')}</Text>
        </TouchableOpacity>

        <Text style={styles.version}>{t('profile', 'version')} 1.0.0</Text>

        <View style={{ height: spacing.xl }} />
      </ScrollView>

      <RedeemModal
        visible={showRedeemModal}
        onClose={() => setShowRedeemModal(false)}
        balance={ecoBalance}
        minimumRequired={100}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF2F8',
  },

  // ── Hero Header ──
  heroGradient: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl + spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    ...shadows.lg,
  },
  heroTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: spacing.lg,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  profileRole: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 6,
  },
  partnerIdPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 50,
  },
  partnerIdText: {
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  kycPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 50,
  },
  kycPillText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
  },

  // ── Stats Row ──
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.75)',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginVertical: 4,
  },

  // ── Download Button ──
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 50,
    gap: 6,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  downloadBtnText: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: '#DB2777',
  },

  // ── Section Card ──
  sectionCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 18,
    padding: spacing.md,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: '#FDF2F8',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#111827',
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    marginTop: 1,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FDF2F8',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 50,
  },
  addBtnText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#DB2777',
  },

  // ── Pharmacies ──
  pharmaciesList: {
    gap: 0,
  },
  pharmacyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  pharmacyItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  pharmacyAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  pharmacyAvatarText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#DB2777',
  },
  pharmacyInfo: {
    flex: 1,
  },
  pharmacyName: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#111827',
    marginBottom: 2,
  },
  pharmacyShop: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 3,
  },
  pharmacyMeta: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pharmacyMetaText: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  unlinkBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },

  // ── Empty State ──
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  referralPill: {
    flexDirection: 'row',
    backgroundColor: '#FDF2F8',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  referralPillLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  referralPillCode: {
    fontSize: 12,
    fontFamily: 'Inter-Bold',
    color: '#DB2777',
    letterSpacing: 0.5,
  },

  // ── Account Details ──
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  detailIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  detailValue: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#111827',
    marginTop: 1,
  },

  // ── Language Toggle ──
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 50,
    padding: 3,
  },
  langBtn: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 50,
  },
  langBtnActive: {
    backgroundColor: '#DB2777',
    ...shadows.sm,
  },
  langBtnText: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  langBtnTextActive: {
    color: '#FFFFFF',
  },

  // ── Menu Sections ──
  menuSectionTitle: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    paddingHorizontal: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    color: '#111827',
  },
  menuSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    marginTop: 1,
  },

  // ── Logout ──
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    paddingVertical: 14,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: '#EF4444',
  },

  // ── Version ──
  version: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#D1D5DB',
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
