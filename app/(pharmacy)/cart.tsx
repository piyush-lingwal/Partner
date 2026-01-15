import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius, shadows } from '../../theme';
import { Card, Button, EmptyState } from '../../components';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderApi } from '../../services/api';

export default function CartScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    getSubtotal,
    getSavings,
    getTotal,
  } = useCart();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;

    setLoading(true);
    try {
      const result = await orderApi.createOrder(user?.id || '', items, 'distributor1');
      if (result.success) {
        clearCart();
        router.push(`/(pharmacy)/order/${result.order?.id}` as any);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Cart</Text>
        </View>
        <EmptyState
          type="cart"
          actionLabel="Browse Products"
          onAction={() => router.push('/(pharmacy)/products')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Cart</Text>
        <TouchableOpacity onPress={clearCart}>
          <Text style={styles.clearText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        <View style={styles.itemsContainer}>
          {items.map(item => (
            <Card key={item.product.id} variant="elevated" padding="md" style={styles.cartItem}>
              <View style={styles.itemRow}>
                <Image source={{ uri: item.product.image }} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemBrand}>{item.product.brand}</Text>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.itemUnit}>{item.product.unit}</Text>
                  <View style={styles.itemPriceRow}>
                    <Text style={styles.itemPrice}>Rs.{item.product.price}</Text>
                    <Text style={styles.itemMrp}>Rs.{item.product.mrp}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.itemActions}>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => removeFromCart(item.product.id)}
                >
                  <Trash2 size={18} color={colors.error[500]} />
                </TouchableOpacity>

                <View style={styles.quantityControls}>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() =>
                      updateQuantity(
                        item.product.id,
                        Math.max(item.product.minOrderQty, item.quantity - 1)
                      )
                    }
                  >
                    <Minus size={16} color={colors.text.primary} />
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{item.quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                  >
                    <Plus size={16} color={colors.text.primary} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.itemTotal}>
                  Rs.{(item.product.price * item.quantity).toLocaleString()}
                </Text>
              </View>
            </Card>
          ))}
        </View>

        {getSavings() > 0 && (
          <Card
            variant="gradient"
            gradientColors={gradients.success}
            padding="md"
            style={styles.savingsCard}
          >
            <Tag size={20} color={colors.neutral[0]} />
            <Text style={styles.savingsText}>
              You're saving Rs.{getSavings().toLocaleString()} on this order!
            </Text>
          </Card>
        )}

        <View style={styles.summaryContainer}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal ({items.length} items)</Text>
            <Text style={styles.summaryValue}>Rs.{getSubtotal().toLocaleString()}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Savings</Text>
            <Text style={[styles.summaryValue, styles.savingsValue]}>
              -Rs.{getSavings().toLocaleString()}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery</Text>
            <Text style={[styles.summaryValue, styles.freeText]}>FREE</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>Rs.{getTotal().toLocaleString()}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.checkoutContainer}>
        <LinearGradient
          colors={[colors.neutral[0], colors.neutral[0]]}
          style={styles.checkoutGradient}
        >
          <View style={styles.checkoutContent}>
            <View>
              <Text style={styles.checkoutLabel}>Total</Text>
              <Text style={styles.checkoutTotal}>Rs.{getTotal().toLocaleString()}</Text>
            </View>
            <Button
              title="Place Order"
              onPress={handleCheckout}
              loading={loading}
              size="lg"
              icon={<ArrowRight size={20} color={colors.neutral[0]} />}
              iconPosition="right"
              style={styles.checkoutButton}
            />
          </View>
        </LinearGradient>
      </View>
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
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  clearText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.error[500],
  },
  content: {
    flex: 1,
  },
  itemsContainer: {
    paddingHorizontal: spacing.lg,
  },
  cartItem: {
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    backgroundColor: colors.neutral[100],
  },
  itemInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  itemBrand: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  itemName: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginTop: 2,
  },
  itemUnit: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: spacing.sm,
  },
  itemPrice: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.primary[600],
  },
  itemMrp: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  deleteButton: {
    padding: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.md,
    padding: 4,
  },
  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginHorizontal: spacing.sm,
    minWidth: 30,
    textAlign: 'center',
  },
  itemTotal: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  savingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  savingsText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral[0],
    flex: 1,
  },
  summaryContainer: {
    backgroundColor: colors.neutral[0],
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
  },
  savingsValue: {
    color: colors.success[600],
  },
  freeText: {
    color: colors.success[600],
    fontFamily: 'Inter-SemiBold',
  },
  totalRow: {
    marginTop: spacing.sm,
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
    color: colors.text.primary,
  },
  checkoutContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  checkoutGradient: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    ...shadows.lg,
  },
  checkoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkoutLabel: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  checkoutTotal: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  checkoutButton: {
    minWidth: 160,
  },
});
