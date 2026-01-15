import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Coins,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Gift,
  Star,
  Wallet,
} from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius } from '../../theme';
import { Card, SkeletonLoader, RedeemModal } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { rewardsApi } from '../../services/api';
import { EcoTransaction } from '../../services/mockData';

export default function RewardsScreen() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<EcoTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showRedeemModal, setShowRedeemModal] = useState(false);

  const fetchData = async () => {
    try {
      const [balanceData, transactionsData] = await Promise.all([
        rewardsApi.getEcoBalance(user?.id || ''),
        rewardsApi.getTransactions(user?.id || ''),
      ]);
      setBalance(balanceData);
      setTransactions(transactionsData);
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

  const totalEarned = transactions
    .filter(t => t.type === 'earned')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRedeemed = transactions
    .filter(t => t.type === 'redeemed')
    .reduce((sum, t) => sum + t.amount, 0);

  const renderTransaction = ({ item }: { item: EcoTransaction }) => {
    const isEarned = item.type === 'earned';

    return (
      <View style={styles.transactionItem}>
        <View
          style={[
            styles.transactionIcon,
            { backgroundColor: isEarned ? colors.success[50] : colors.error[50] },
          ]}
        >
          {isEarned ? (
            <ArrowUpRight size={20} color={colors.success[500]} />
          ) : (
            <ArrowDownRight size={20} color={colors.error[500]} />
          )}
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <Text style={styles.transactionDate}>
            {new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
        </View>
        <Text
          style={[
            styles.transactionAmount,
            { color: isEarned ? colors.success[600] : colors.error[600] },
          ]}
        >
          {isEarned ? '+' : '-'}{item.amount}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>EcoCoins</Text>
      </View>

      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Card
              variant="gradient"
              gradientColors={gradients.eco}
              padding="lg"
              style={styles.balanceCard}
            >
              <View style={styles.balanceHeader}>
                <View style={styles.coinIconContainer}>
                  <Coins size={32} color={colors.neutral[0]} />
                </View>
                <View style={styles.balanceInfo}>
                  <Text style={styles.balanceLabel}>Available Balance</Text>
                  {loading ? (
                    <SkeletonLoader width={100} height={36} />
                  ) : (
                    <Text style={styles.balanceValue}>{balance}</Text>
                  )}
                  <Text style={styles.balanceUnit}>EcoCoins</Text>
                </View>
              </View>

              <View style={styles.motivationBanner}>
                <Star size={16} color={colors.warning[400]} />
                <Text style={styles.motivationText}>
                  Keep delivering to earn more rewards!
                </Text>
              </View>

              <TouchableOpacity
                style={styles.redeemButton}
                onPress={() => setShowRedeemModal(true)}
              >
                <Wallet size={20} color={colors.neutral[0]} />
                <Text style={styles.redeemButtonText}>Redeem EcoCoins</Text>
              </TouchableOpacity>
            </Card>

            <View style={styles.statsRow}>
              <Card variant="elevated" padding="md" style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: colors.success[50] }]}>
                  <TrendingUp size={20} color={colors.success[500]} />
                </View>
                <Text style={styles.statValue}>{totalEarned}</Text>
                <Text style={styles.statLabel}>Total Earned</Text>
              </Card>

              <Card variant="elevated" padding="md" style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: colors.secondary[50] }]}>
                  <Gift size={20} color={colors.secondary[500]} />
                </View>
                <Text style={styles.statValue}>{totalRedeemed}</Text>
                <Text style={styles.statLabel}>Redeemed</Text>
              </Card>
            </View>

            <Card variant="elevated" padding="lg" style={styles.howToEarnCard}>
              <Text style={styles.howToEarnTitle}>How to Earn EcoCoins</Text>
              {[
                { text: 'Complete order deliveries on time', coins: '+10-50' },
                { text: 'Refer new pharmacies using your code', coins: '+15' },
                { text: 'Maintain high performance rating', coins: '+50/month' },
                { text: 'Achieve monthly delivery targets', coins: '+100' },
              ].map((item, index) => (
                <View key={index} style={styles.earnItem}>
                  <Text style={styles.earnText}>{item.text}</Text>
                  <Text style={styles.earnCoins}>{item.coins}</Text>
                </View>
              ))}
            </Card>

            <Text style={styles.sectionTitle}>Transaction History</Text>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingTransactions}>
              {[1, 2, 3].map(i => (
                <View key={i} style={styles.transactionSkeleton}>
                  <SkeletonLoader width={44} height={44} borderRadius={borderRadius.md} />
                  <View style={styles.transactionSkeletonText}>
                    <SkeletonLoader width="80%" height={14} />
                    <SkeletonLoader width="50%" height={12} style={{ marginTop: 4 }} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyTransactions}>
              <Coins size={40} color={colors.neutral[300]} />
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          )
        }
        contentContainerStyle={styles.listContent}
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
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  balanceCard: {
    marginBottom: spacing.lg,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  coinIconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  balanceInfo: {},
  balanceLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.neutral[0],
    opacity: 0.9,
  },
  balanceValue: {
    fontSize: 36,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
    lineHeight: 44,
  },
  balanceUnit: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.neutral[0],
    opacity: 0.8,
  },
  motivationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  motivationText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.neutral[0],
    flex: 1,
  },
  redeemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral[0],
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  redeemButtonText: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.success[600],
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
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
  howToEarnCard: {
    marginBottom: spacing.lg,
  },
  howToEarnTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  earnItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  earnText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    flex: 1,
    marginRight: spacing.sm,
  },
  earnCoins: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: colors.success[600],
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
  },
  transactionDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
  loadingTransactions: {
    gap: spacing.sm,
  },
  transactionSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  transactionSkeletonText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  emptyTransactions: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
});
