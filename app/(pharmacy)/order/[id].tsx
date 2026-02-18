import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  Truck,
  MapPin,
  Building,
  Phone,
  FileText,
} from 'lucide-react-native';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext'; // Added hook import
import { generateOrderReceiptPdf } from '../../../utils/pdfGenerator';
import { colors, spacing, borderRadius } from '../../../theme';
import { Card, Badge, SkeletonLoader, Button } from '../../../components';
import { orderApi } from '../../../services/api';
import { Order, OrderStatus } from '../../../services/types';

const statusSteps: { status: OrderStatus; labelKey: string; icon: React.ReactNode }[] = [
  { status: 'pending', labelKey: 'orderPlaced', icon: <Clock size={18} color={colors.neutral[0]} /> },
  { status: 'accepted', labelKey: 'confirmed', icon: <CheckCircle size={18} color={colors.neutral[0]} /> },
  { status: 'processing', labelKey: 'processing', icon: <Package size={18} color={colors.neutral[0]} /> },
  { status: 'packed', labelKey: 'packed', icon: <Package size={18} color={colors.neutral[0]} /> },
  { status: 'dispatched', labelKey: 'dispatched', icon: <Truck size={18} color={colors.neutral[0]} /> },
  { status: 'delivered', labelKey: 'delivered', icon: <CheckCircle size={18} color={colors.neutral[0]} /> },
];

/**
 * Order Detail Screen
 *
 * Displays comprehensive details for a specific order.
 *
 * Features:
 * - Order status visualizer (Timeline).
 * - List of purchased items with quantities and prices.
 * - Distributor contact information.
 * - Receipt download functionality.
 *
 * @component
 */
export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage(); // Added hook
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const data = await orderApi.getOrder(id || '');
      setOrder(data);
    } finally {
      setLoading(false);
    }
  };

  // Receipt is a PDF generated on-device via the pdfGenerator utility;
  // avoids sending order data to an external service
  const handleDownloadReceipt = async () => {
    if (!order || !user) return;
    try {
      await generateOrderReceiptPdf(order, user);
    } catch (error) {
      showToast('Failed to generate receipt', 'error');
    }
  };

  // Map current status to its position in the timeline array
  // so the progress bar can highlight completed steps
  const getCurrentStepIndex = () => {
    if (!order) return 0;
    const index = statusSteps.findIndex(s => s.status === order.status);
    return index >= 0 ? index : 0;
  };

  const getStatusVariant = (status: string): 'warning' | 'info' | 'success' | 'error' | 'default' => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'accepted':
      case 'processing':
      case 'packed':
      case 'dispatched':
        return 'info';
      case 'delivered':
        return 'success';
      case 'rejected':
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <SkeletonLoader width={150} height={20} />
        </View>
        <View style={styles.loadingContent}>
          <SkeletonLoader height={200} style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={150} style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={100} />
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('orders', 'noOrdersFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentStep = getCurrentStepIndex();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{order.order_number}</Text>
          <Badge
            label={order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            variant={getStatusVariant(order.status)}
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        <Card variant="elevated" padding="lg" style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>{t('orders', 'orderTimeline')}</Text>
          <View style={styles.timeline}>
            {statusSteps.slice(0, order.status === 'delivered' ? 6 : currentStep + 2).map((step, index) => {
              const isCompleted = index <= currentStep;
              const isCurrent = index === currentStep;
              const timelineEvent = order.timeline.find(t => t.status === step.status);

              return (
                <View key={step.status} style={styles.timelineStep}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.timelineDot,
                        isCompleted && styles.timelineDotCompleted,
                        isCurrent && styles.timelineDotCurrent,
                      ]}
                    >
                      {step.icon}
                    </View>
                    {index < statusSteps.length - 1 && index < currentStep + 1 && (
                      <View
                        style={[
                          styles.timelineLine,
                          isCompleted && styles.timelineLineCompleted,
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text
                      style={[styles.timelineLabel, isCompleted && styles.timelineLabelCompleted]}
                    >
                      {t('orders', step.labelKey)}
                    </Text>
                    {timelineEvent && (
                      <Text style={styles.timelineTime}>
                        {new Date(timelineEvent.timestamp).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    )}
                    {timelineEvent?.note && (
                      <Text style={styles.timelineNote}>{timelineEvent.note}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        <Card variant="elevated" padding="lg" style={styles.itemsCard}>
          <Text style={styles.sectionTitle}>{t('orders', 'items')}</Text>
          {order.items.map((item, index) => (
            <View
              key={item.id}
              style={[styles.itemRow, index === order.items.length - 1 && styles.itemRowLast]}
            >
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.product_name}</Text>
                <Text style={styles.itemQuantity}>{t('cart', 'quantity')}: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>Rs.{item.total.toLocaleString()}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('orders', 'total')}</Text>
            <Text style={styles.totalValue}>Rs.{order.total_amount.toLocaleString()}</Text>
          </View>
        </Card>

        <Card variant="elevated" padding="lg" style={styles.distributorCard}>
          <Text style={styles.sectionTitle}>{t('orders', 'distributorDetails')}</Text>
          <View style={styles.distributorInfo}>
            <View style={styles.distributorIcon}>
              <Building size={24} color={colors.primary[500]} />
            </View>
            <View style={styles.distributorText}>
              <Text style={styles.distributorName}>{order.distributor_name || t('orders', 'directOrderAdmin')}</Text>
              <View style={styles.distributorContact}>
                <Phone size={14} color={colors.text.tertiary} />
                <Text style={styles.distributorPhone}>+91 98765 43211</Text>
              </View>
            </View>
          </View>
        </Card>

        <Button
          title={t('orders', 'downloadReceipt')}
          onPress={handleDownloadReceipt}
          variant="outline"
          icon={<FileText size={20} color={colors.primary[600]} />}
          style={styles.receiptButton}
        />

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  receiptButton: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    borderColor: colors.primary[200],
    backgroundColor: colors.primary[50],
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: spacing.sm,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  loadingContent: {
    padding: spacing.lg,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  timelineCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  timeline: {
    paddingLeft: spacing.xs,
  },
  timelineStep: {
    flexDirection: 'row',
    minHeight: 60,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 36,
  },
  timelineDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.neutral[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotCompleted: {
    backgroundColor: colors.success[500],
  },
  timelineDotCurrent: {
    backgroundColor: colors.primary[500],
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.neutral[200],
    marginVertical: 4,
  },
  timelineLineCompleted: {
    backgroundColor: colors.success[500],
  },
  timelineContent: {
    flex: 1,
    marginLeft: spacing.md,
    paddingBottom: spacing.md,
  },
  timelineLabel: {
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
  },
  timelineLabelCompleted: {
    color: colors.text.primary,
  },
  timelineTime: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  timelineNote: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.success[600],
    marginTop: 4,
  },
  itemsCard: {
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  itemRowLast: {
    borderBottomWidth: 0,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
  },
  itemQuantity: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  totalValue: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.primary[600],
  },
  distributorCard: {
    marginBottom: spacing.md,
  },
  distributorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distributorIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  distributorText: {
    flex: 1,
  },
  distributorName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  distributorContact: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  distributorPhone: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
});
