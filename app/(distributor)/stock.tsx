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
import {
  AlertTriangle,
  CheckCircle,
  Package,
  TrendingDown,
  TrendingUp,
} from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Card, Badge, SkeletonCard } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { stockApi } from '../../services/api';
import { StockItem } from '../../services/types';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Stock Management Screen
 *
 * Dashboard for managing inventory levels.
 *
 * Features:
 * - Lists stock items with status indicators (Low, Healthy, Critical).
 * - Filters for Low Stock items to prioritize replenishment.
 * - Visual progress bars for stock levels.
 *
 * @component
 */
export default function StockScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const stockFilters = [
    { id: 'all', label: t('common', 'all') },
    { id: 'low', label: t('stock', 'lowStock') },
    { id: 'healthy', label: t('stock', 'healthy') },
  ];

  const fetchStock = async () => {
    try {
      const data = await stockApi.getStockItems(user?.id || '');
      setStockItems(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStock();
  };

  // Four-tier status system:
  //  - critical: below min_stock (reorder immediately)
  //  - low: < 30% capacity (plan a reorder)
  //  - moderate: 30-59% (comfortable buffer)
  //  - healthy: 60%+ (well stocked)
  const getStockStatus = (item: StockItem) => {
    const percentage = (item.current_stock / item.max_stock) * 100;
    if (item.current_stock < item.min_stock) return 'critical';
    if (percentage < 30) return 'low';
    if (percentage < 60) return 'moderate';
    return 'healthy';
  };

  // "Low Stock" filter includes critical + low so distributors see everything
  // that needs attention in a single view
  const filteredStock = stockItems.filter(item => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'low') {
      const status = getStockStatus(item);
      return status === 'critical' || status === 'low';
    }
    return getStockStatus(item) === 'healthy' || getStockStatus(item) === 'moderate';
  });

  const lowStockCount = stockItems.filter(
    item => item.current_stock < item.min_stock
  ).length;

  const renderStockItem = ({ item }: { item: StockItem }) => {
    const status = getStockStatus(item);
    const percentage = Math.round((item.current_stock / item.max_stock) * 100);

    const getStatusConfig = () => {
      switch (status) {
        case 'critical':
          return {
            color: colors.error[500],
            bgColor: colors.error[50],
            label: t('stock', 'critical'),
            icon: <AlertTriangle size={16} color={colors.error[500]} />,
          };
        case 'low':
          return {
            color: colors.warning[500],
            bgColor: colors.warning[50],
            label: t('stock', 'low'),
            icon: <TrendingDown size={16} color={colors.warning[500]} />,
          };
        case 'moderate':
          return {
            color: colors.secondary[500],
            bgColor: colors.secondary[50],
            label: t('stock', 'moderate'),
            icon: <Package size={16} color={colors.secondary[500]} />,
          };
        default:
          return {
            color: colors.success[500],
            bgColor: colors.success[50],
            label: t('stock', 'healthy'),
            icon: <CheckCircle size={16} color={colors.success[500]} />,
          };
      }
    };

    const config = getStatusConfig();

    return (
      <Card variant="elevated" padding="md" style={styles.stockCard}>
        <View style={styles.stockHeader}>
          <View style={styles.stockInfo}>
            <Text style={styles.productName}>{item.product_name}</Text>
            <Text style={styles.category}>{item.category}</Text>
          </View>
          <Badge
            label={config.label}
            variant={
              status === 'critical'
                ? 'error'
                : status === 'low'
                  ? 'warning'
                  : status === 'moderate'
                    ? 'info'
                    : 'success'
            }
            icon={config.icon}
          />
        </View>

        <View style={styles.stockDetails}>
          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>{t('stock', 'currentStock')}</Text>
            <Text style={styles.stockValue}>
              {item.current_stock} {item.unit}
            </Text>
          </View>
          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>{t('stock', 'minMax')}</Text>
            <Text style={styles.stockValueSmall}>
              {item.min_stock} / {item.max_stock} {item.unit}
            </Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(percentage, 100)}%`,
                  backgroundColor: config.color,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: config.color }]}>{percentage}%</Text>
        </View>

        <Text style={styles.lastUpdated}>
          {t('common', 'lastUpdated')}: {new Date(item.last_updated).toLocaleDateString('en-IN')}
        </Text>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('stock', 'title')}</Text>
      </View>

      {lowStockCount > 0 && (
        <Card
          variant="gradient"
          gradientColors={[colors.error[500], colors.error[600]]}
          padding="md"
          style={styles.alertCard}
        >
          <AlertTriangle size={20} color={colors.neutral[0]} />
          <Text style={styles.alertText}>
            {t('stock', 'lowStockCount', { count: lowStockCount })}
          </Text>
        </Card>
      )}

      <View style={styles.filtersContainer}>
        {stockFilters.map(filter => {
          const count =
            filter.id === 'all'
              ? stockItems.length
              : filter.id === 'low'
                ? stockItems.filter(item => {
                  const status = getStockStatus(item);
                  return status === 'critical' || status === 'low';
                }).length
                : stockItems.filter(item => {
                  const status = getStockStatus(item);
                  return status === 'healthy' || status === 'moderate';
                }).length;

          return (
            <TouchableOpacity
              key={filter.id}
              style={[styles.filterChip, activeFilter === filter.id && styles.filterChipActive]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  activeFilter === filter.id && styles.filterChipTextActive,
                ]}
              >
                {filter.label} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3].map(i => (
            <View key={i} style={styles.skeletonCard}>
              <SkeletonCard lines={3} />
            </View>
          ))}
        </View>
      ) : stockItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Package size={48} color={colors.neutral[400]} />
          <Text style={styles.emptyText}>{t('stock', 'noStockItems')}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredStock}
          renderItem={renderStockItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.stockList}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  alertText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral[0],
    flex: 1,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.neutral[0],
  },
  loadingContainer: {
    paddingHorizontal: spacing.lg,
  },
  skeletonCard: {
    marginBottom: spacing.md,
  },
  stockList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  stockCard: {
    marginBottom: spacing.md,
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  stockInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  productName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  category: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  stockDetails: {
    marginBottom: spacing.md,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  stockLabel: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  stockValue: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  stockValueSmall: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.neutral[200],
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  progressText: {
    fontSize: 13,
    fontFamily: 'Inter-Bold',
    minWidth: 40,
    textAlign: 'right',
  },
  lastUpdated: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  }
});
