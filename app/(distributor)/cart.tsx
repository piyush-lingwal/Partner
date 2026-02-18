import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
} from 'react-native';
import { useToast } from '../../context/ToastContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft, Tag } from 'lucide-react-native';
import { colors, distributorColors, distributorGradients, spacing, borderRadius, shadows } from '../../theme';
import { Card, Button, EmptyState } from '../../components';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { orderApi } from '../../services/api';
import { isValidUUID } from '../../utils/validation';

/**
 * Distributor Cart Screen
 *
 * Simplified cart for distributors — no distributor selector.
 * All orders route directly to admin (distributorId = null).
 * After checkout, navigates to the distributor Orders tab.
 *
 * @component
 */
export default function DistributorCartScreen() {
    const router = useRouter();
    const { t } = useLanguage();
    const { user } = useAuth();
    const { showToast } = useToast();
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

    // Distributor orders always go to admin — no distributor selection needed.
    // We pass the distributor's own ID as the "ordering user" and null for distributorId.
    const handleCheckout = async () => {
        if (items.length === 0) return;

        if (!user?.id || !isValidUUID(user.id)) {
            showToast('Invalid user session. Please log in again.', 'error');
            return;
        }

        setLoading(true);
        try {
            // Admin-routed: distributorId = null so order goes to admin dashboard
            const result = await orderApi.createOrder(user.id, items, null as any);
            if (result.success) {
                clearCart();
                showToast('Order placed successfully!', 'success');
                // Replace prevents going "back" to an empty cart
                router.replace('/(distributor)/my-orders' as any);
            } else {
                showToast(result.message || 'Failed to place order', 'error');
            }
        } catch (error) {
            showToast('Failed to place order. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (items.length === 0) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text.primary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>{t('cart', 'title')}</Text>
                    <View style={{ width: 40 }} />
                </View>
                <EmptyState
                    type="cart"
                    actionLabel={t('cart', 'startShopping')}
                    onAction={() => router.push('/(distributor)/products' as any)}
                    buttonGradientColors={distributorGradients.primary}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <Text style={styles.title}>{t('cart', 'title')}</Text>
                <TouchableOpacity onPress={clearCart}>
                    <Text style={styles.clearText}>{t('cart', 'clearAll')}</Text>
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
                                        <Text style={styles.itemPrice}>₹{item.product.price}</Text>
                                        <Text style={styles.itemMrp}>₹{item.product.mrp}</Text>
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
                                                Math.max(item.product.min_order_qty, item.quantity - 1)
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
                                    ₹{(item.product.price * item.quantity).toLocaleString()}
                                </Text>
                            </View>
                        </Card>
                    ))}
                </View>

                {getSavings() > 0 && (
                    <View style={styles.savingsContainer}>
                        <View style={styles.savingsIcon}>
                            <Tag size={16} color={colors.success[700]} />
                        </View>
                        <Text style={styles.savingsText}>
                            {t('cart', 'youSaveAmount', { amount: getSavings().toLocaleString() })}
                        </Text>
                    </View>
                )}

                {/* Admin-routed info banner */}
                <View style={styles.adminBanner}>
                    <ShoppingBag size={18} color={distributorColors.primary[600]} />
                    <Text style={styles.adminBannerText}>
                        {t('cart', 'adminBanner')}
                    </Text>
                </View>

                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>{t('cart', 'orderSummary')}</Text>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('cart', 'subtotalItems', { qty: items.length })}</Text>
                        <Text style={styles.summaryValue}>₹{getSubtotal().toLocaleString()}</Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('cart', 'totalSavings')}</Text>
                        <Text style={[styles.summaryValue, styles.savingsValue]}>
                            -₹{getSavings().toLocaleString()}
                        </Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('cart', 'delivery')}</Text>
                        <Text style={[styles.summaryValue, styles.freeText]}>{t('cart', 'free')}</Text>
                    </View>

                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>{t('cart', 'totalAmount')}</Text>
                        <Text style={styles.totalValue}>₹{getTotal().toLocaleString()}</Text>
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
                            <Text style={styles.checkoutLabel}>{t('common', 'total')}</Text>
                            <Text style={styles.checkoutTotal}>₹{getTotal().toLocaleString()}</Text>
                        </View>
                        <Button
                            title={t('cart', 'placeOrder')}
                            onPress={handleCheckout}
                            loading={loading}
                            size="lg"
                            icon={<ArrowRight size={20} color={colors.neutral[0]} />}
                            iconPosition="right"
                            gradientColors={distributorGradients.primary}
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
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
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
        color: distributorColors.primary[600],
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
    savingsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.success[50],
        borderWidth: 1,
        borderColor: colors.success[200],
        marginHorizontal: spacing.lg,
        marginBottom: spacing.md,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        gap: spacing.sm,
    },
    savingsIcon: {
        width: 28,
        height: 28,
        borderRadius: borderRadius.full,
        backgroundColor: colors.success[100],
        alignItems: 'center',
        justifyContent: 'center',
    },
    savingsText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: colors.success[700],
        flex: 1,
    },
    adminBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FDF2F8',
        borderWidth: 1,
        borderColor: distributorColors.primary[100],
        marginHorizontal: spacing.lg,
        marginBottom: spacing.lg,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        gap: spacing.sm,
    },
    adminBannerText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: distributorColors.primary[700],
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
        paddingHorizontal: spacing.xl,
    },
});
