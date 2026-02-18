import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Truck,
  Users,
  Star,
  Target,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../../theme';
import { SkeletonLoader, RedeemModal } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { rewardsApi } from '../../services/api';
import { EcoTransaction } from '../../services/types';

/**
 * Rewards Screen
 *
 * Handles the distributor's eco-coin rewards and gamification.
 *
 * Features:
 * - Displays current Eco Coin balance.
 * - Shows transaction history (Earned/Redeemed).
 * - Provides options to redeem coins or earn more via referrals.
 * - Social sharing functionality for referrals.
 *
 * @component
 */
export default function RewardsScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<EcoTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);

  // Parallel fetch: balance and transactions are independent, so use
  // Promise.all for speed. Early-return when user is missing prevents
  // unnecessary network calls.
  const fetchData = async () => {
    if (!user?.id) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const [balanceData, transactionsData] = await Promise.all([
        rewardsApi.getEcoBalance(user.id),
        rewardsApi.getTransactions(user.id),
      ]);
      setBalance(balanceData);
      setTransactions(transactionsData);
    } catch (error) {
      console.error('Error fetching rewards data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Share referral code via plain text message — no image dependency.
  const handleReferral = async () => {
    try {
      const code = user?.couponCode || '';
      const message =
        `🌿 *CareSakhi Partner — Refer & Earn!*\n\n` +
        `Join India's sustainable menstrual health supply network and earn *50 EcoCoins* on your first order!\n\n` +
        `🎁 *My Referral Code:* ${code}\n\n` +
        `✅ Use this code while signing up on the CareSakhi Partner app.\n` +
        `✅ Place your first order & we both earn 50 EcoCoins!\n` +
        `✅ Redeem EcoCoins for real rewards.\n\n` +
        `Download the app & get started today! 🚀`;

      await Share.share({ message, title: t('common', 'shareVia') });
    } catch (error) {
      console.error('Error sharing referral:', error);
      Alert.alert('Error', 'Could not share referral. Please try again.');
    }
  };

  // Aggregate earned/redeemed totals for the summary card at top of screen
  const totalEarned = transactions
    .filter(t => t.type === 'earned')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRedeemed = transactions
    .filter(t => t.type === 'redeemed')
    .reduce((sum, t) => sum + t.amount, 0);

  const renderTransaction = ({ item }: { item: EcoTransaction }) => {
    const isEarned = item.type === 'earned';
    return (
      <View style={s.txRow}>
        <View style={[s.txDot, { backgroundColor: isEarned ? '#D1FAE5' : '#FCE7F3' }]}>
          {isEarned
            ? <ArrowUpRight size={16} color="#059669" />
            : <ArrowDownRight size={16} color="#DB2777" />
          }
        </View>
        <View style={s.txMid}>
          <Text style={s.txDesc}>{item.description}</Text>
          <Text style={s.txDate}>
            {new Date(item.created_at).toLocaleDateString(t('common', 'english') === 'English' ? 'en-IN' : 'hi-IN', {
              day: 'numeric', month: 'short',
            })}
          </Text>
        </View>
        <Text style={[s.txAmt, { color: isEarned ? '#059669' : '#DB2777' }]}>
          {isEarned ? '+' : '−'}{item.amount}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#DB2777']} tintColor="#DB2777" />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.list}
        ListHeaderComponent={
          <>
            {/* ─── Balance ─── */}
            <LinearGradient
              colors={['#BE185D', '#DB2777']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.card}
            >
              <Text style={s.cardLabel}>{t('rewards', 'yourBalance')}</Text>
              {loading
                ? <SkeletonLoader width={100} height={40} />
                : <Text style={s.cardBal}>{balance}</Text>
              }
              <Text style={s.cardSub}>{t('rewards', 'ecoCoins')} · {t('rewards', 'value', { amount: balance })}</Text>

              <TouchableOpacity
                style={s.cardBtn}
                onPress={() => setShowRedeemModal(true)}
                activeOpacity={0.9}
              >
                <Wallet size={16} color="#BE185D" />
                <Text style={s.cardBtnTxt}>{t('rewards', 'redeem')}</Text>
              </TouchableOpacity>
            </LinearGradient>

            {/* ─── Summary ─── */}
            <View style={s.sumRow}>
              <View style={s.sumBox}>
                <Text style={s.sumNum}>{totalEarned}</Text>
                <Text style={s.sumLbl}>{t('rewards', 'earned')}</Text>
              </View>
              <View style={s.sumDiv} />
              <View style={s.sumBox}>
                <Text style={[s.sumNum, { color: '#DB2777' }]}>{totalRedeemed}</Text>
                <Text style={s.sumLbl}>{t('rewards', 'redeemed')}</Text>
              </View>
              <View style={s.sumDiv} />
              <View style={s.sumBox}>
                <Text style={s.sumNum}>{balance}</Text>
                <Text style={s.sumLbl}>{t('rewards', 'available')}</Text>
              </View>
            </View>

            {/* ─── Ways to Earn ─── */}
            <Text style={s.heading}>{t('rewards', 'waysToEarn')}</Text>
            <View style={s.earnWrap}>
              {[
                { Icon: Truck, label: t('rewards', 'earnDeliver'), coins: '+10–50', c: '#7C3AED' },
                {
                  Icon: Users,
                  label: t('rewards', 'earnRefer'),
                  coins: '+50',
                  c: '#2563EB',
                  onPress: () => handleReferral()
                },
                { Icon: Star, label: t('rewards', 'earnBonus'), coins: '+50/mo', c: '#D97706' },
                { Icon: Target, label: t('rewards', 'earnTarget'), coins: '+100', c: '#059669' },
              ].map((e, i) => (
                <TouchableOpacity
                  key={i}
                  style={s.earnRow}
                  onPress={e.onPress}
                  disabled={!e.onPress}
                  activeOpacity={0.7}
                >
                  <e.Icon size={18} color={e.c} />
                  <Text style={s.earnTxt}>{e.label}</Text>
                  <Text style={[s.earnTag, { color: e.c }]}>{e.coins}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ─── History label ─── */}
            <Text style={s.heading}>{t('rewards', 'history')}</Text>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={{ gap: 10 }}>
              {[1, 2, 3].map(i => (
                <View key={i} style={s.skelRow}>
                  <SkeletonLoader width={36} height={36} borderRadius={10} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <SkeletonLoader width="70%" height={13} />
                    <SkeletonLoader width="40%" height={11} style={{ marginTop: 6 }} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={s.empty}>
              <Coins size={28} color="#D4D4D8" />
              <Text style={s.emptyTxt}>{t('rewards', 'noTransactions')}</Text>
            </View>
          )
        }
      />

      <RedeemModal
        visible={showRedeemModal}
        onClose={() => setShowRedeemModal(false)}
        balance={balance}
        minimumRequired={100}
      />
    </SafeAreaView>
  );
}

/* ── Styles ────────────────────────────────────── */
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  list: { padding: 20, paddingBottom: 40 },

  /* Card */
  card: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
  },
  cardLabel: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 4,
  },
  cardBal: {
    fontSize: 44,
    fontFamily: 'Inter-Bold',
    color: '#FFF',
    lineHeight: 50,
  },
  cardSub: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
    marginBottom: 20,
  },
  cardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFF',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 10,
    gap: 8,
  },
  cardBtnTxt: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#BE185D',
  },

  /* Summary */
  sumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingVertical: 18,
    marginBottom: 28,
  },
  sumBox: { flex: 1, alignItems: 'center' },
  sumDiv: { width: 1, height: 28, backgroundColor: '#E5E5E5' },
  sumNum: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#18181B',
  },
  sumLbl: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#A1A1AA',
    marginTop: 3,
  },

  /* Heading */
  heading: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: '#27272A',
    marginBottom: 12,
  },

  /* Earn */
  earnWrap: {
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 16,
    marginBottom: 28,
  },
  earnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
    gap: 12,
  },
  earnTxt: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#3F3F46',
  },
  earnTag: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
  },

  /* Transactions */
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F4F4F5',
  },
  txDot: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txMid: { flex: 1 },
  txDesc: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#27272A',
  },
  txDate: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#A1A1AA',
    marginTop: 2,
  },
  txAmt: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
  },

  /* Skeleton / Empty */
  skelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyTxt: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#A1A1AA',
  },
});
