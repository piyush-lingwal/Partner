import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Modal,
    ScrollView,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
    Search,
    ShoppingCart,
    Plus,
    Minus,
    X,
    Check,
    Package,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, distributorColors, distributorGradients, spacing, borderRadius, shadows } from '../../theme';
import { Badge, Button, SkeletonCard } from '../../components';
import { useCart } from '../../context/CartContext';
import { productApi } from '../../services/api';
import { Product } from '../../services/types';

import { useLanguage } from '../../context/LanguageContext';

/**
 * Distributor Products Catalog Screen
 *
 * Same product catalog as pharmacy, restyled with distributor (pink) branding.
 * Distributors can browse, search, filter by category, and add products to cart.
 * Orders placed from here always route to admin (no distributor selection).
 *
 * Features:
 * - Category filtering (Sanitary Pads, Cups, etc.)
 * - Search functionality (name, brand, description)
 * - Product grid with quick-add to cart
 * - Detailed product modal with quantity selection
 *
 * @component
 */
export default function DistributorProductsScreen() {
    const router = useRouter();
    const { t } = useLanguage();
    const { items, addToCart, getItemCount } = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [addedToCart, setAddedToCart] = useState<string | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    // Re-fetch products when category or search changes
    useEffect(() => {
        loadProducts();
    }, [selectedCategory, searchQuery]);

    const loadData = async () => {
        const cats = await productApi.getCategories();
        setCategories(cats);
    };

    const loadProducts = async () => {
        setLoading(true);
        const data = await productApi.getProducts(
            selectedCategory || undefined,
            searchQuery || undefined
        );
        setProducts(data);
        setLoading(false);
    };

    const handleAddToCart = () => {
        if (selectedProduct) {
            addToCart(selectedProduct, quantity);
            setAddedToCart(selectedProduct.id);
            setTimeout(() => setAddedToCart(null), 1500);
            setSelectedProduct(null);
            setQuantity(1);
        }
    };

    // Quick-add adds 1 unit directly, bypassing the detail modal.
    // The "added" state triggers a brief checkmark flash for visual confirmation.
    const handleQuickAdd = (product: Product) => {
        if (!product.in_stock) return; // Block adding out-of-stock products
        addToCart(product, 1);
        setAddedToCart(product.id);
        setTimeout(() => setAddedToCart(null), 1500);
    };

    const getCartQuantity = (productId: string) => {
        const item = items.find(i => i.product.id === productId);
        return item?.quantity || 0;
    };

    const renderProduct = ({ item }: { item: Product }) => {
        const cartQty = getCartQuantity(item.id);
        const outOfStock = !item.in_stock || item.stock_qty <= 0;

        return (
            <TouchableOpacity
                style={[styles.productCard, outOfStock && styles.productCardOutOfStock]}
                onPress={() => {
                    setSelectedProduct(item);
                    setQuantity(item.min_order_qty);
                }}
                activeOpacity={0.9}
            >
                <View>
                    <View style={styles.productImagePlaceholder}>
                        <Package size={36} color={distributorColors.primary[300]} />
                    </View>
                    {outOfStock && (
                        <View style={styles.outOfStockOverlay}>
                            <Text style={styles.outOfStockText}>{t('products', 'outOfStock')}</Text>
                        </View>
                    )}
                </View>

                {cartQty > 0 && !outOfStock && (
                    <View style={styles.cartBadge}>
                        <Text style={styles.cartBadgeText}>{cartQty}</Text>
                    </View>
                )}

                <View style={styles.productInfo}>
                    <Text style={[styles.productName, outOfStock && styles.textMuted]} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.productBrand}>{item.brand}</Text>

                    <View style={styles.productPriceRow}>
                        <Text style={[styles.productPrice, outOfStock && styles.textMuted]}>₹{item.price}</Text>
                        <Text style={styles.productMrp}>₹{item.mrp}</Text>
                    </View>
                </View>

                {/* Circular Add Button — disabled when out of stock */}
                {!outOfStock && (
                    <TouchableOpacity
                        style={styles.addBtn}
                        onPress={(e) => {
                            e.stopPropagation();
                            handleQuickAdd(item);
                        }}
                    >
                        {addedToCart === item.id ? (
                            <Check size={18} color="#FFFFFF" />
                        ) : (
                            <Plus size={20} color="#FFFFFF" />
                        )}
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={distributorColors.primary[500]} />

            {/* Curved Pink Header — matches distributor branding */}
            <View style={styles.headerContainer}>
                <LinearGradient
                    colors={distributorGradients.primary as any}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.curvedHeader}
                >
                    <SafeAreaView edges={['top']} style={styles.headerContent}>
                        <View style={styles.headerTop}>
                            <Text style={styles.headerTitle}>{t('products', 'orderProducts')}</Text>
                            <TouchableOpacity
                                style={styles.cartButton}
                                onPress={() => router.push('/(distributor)/cart' as any)}
                            >
                                <ShoppingCart size={22} color={distributorColors.primary[500]} />
                                {getItemCount() > 0 && (
                                    <View style={styles.cartCount}>
                                        <Text style={styles.cartCountText}>{getItemCount()}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.searchContainer}>
                            <Search size={20} color="#9CA3AF" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder={t('products', 'searchPlaceholder')}
                                placeholderTextColor="#9CA3AF"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>
                    </SafeAreaView>
                </LinearGradient>
            </View>

            <View style={styles.contentContainer}>
                {/* Category Chips */}
                <View style={styles.categoriesWrapper}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesContent}
                    >
                        <TouchableOpacity
                            style={[styles.categoryChip, !selectedCategory && styles.categoryChipActive]}
                            onPress={() => setSelectedCategory('')}
                        >
                            <Text
                                style={[styles.categoryChipText, !selectedCategory && styles.categoryChipTextActive]}
                            >
                                {t('products', 'allProducts')}
                            </Text>
                        </TouchableOpacity>
                        {categories.map(cat => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[styles.categoryChip, selectedCategory === cat.name && styles.categoryChipActive]}
                                onPress={() => setSelectedCategory(cat.name)}
                            >
                                <Text
                                    style={[
                                        styles.categoryChipText,
                                        selectedCategory === cat.name && styles.categoryChipTextActive,
                                    ]}
                                >
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {loading ? (
                    <View style={styles.loadingGrid}>
                        {[1, 2, 3, 4].map(i => (
                            <View key={i} style={styles.skeletonCard}>
                                <SkeletonCard showImage lines={3} />
                            </View>
                        ))}
                    </View>
                ) : (
                    <FlatList
                        data={products}
                        renderItem={renderProduct}
                        keyExtractor={item => item.id}
                        numColumns={2}
                        contentContainerStyle={styles.productList}
                        columnWrapperStyle={styles.productRow}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>

            {/* Product Details Modal */}
            <Modal
                visible={!!selectedProduct}
                animationType="slide"
                transparent
                onRequestClose={() => setSelectedProduct(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <TouchableOpacity
                            style={styles.modalClose}
                            onPress={() => setSelectedProduct(null)}
                        >
                            <X size={24} color={colors.text.primary} />
                        </TouchableOpacity>

                        {selectedProduct && (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.modalImagePlaceholder}>
                                    <Package size={64} color={distributorColors.primary[300]} />
                                    <Text style={styles.modalPlaceholderText}>{selectedProduct.brand}</Text>
                                </View>
                                <View style={styles.modalInfo}>
                                    <Text style={styles.modalBrand}>{selectedProduct.brand}</Text>
                                    <Text style={styles.modalName}>{selectedProduct.name}</Text>
                                    <Text style={styles.modalUnit}>{selectedProduct.unit} {t('products', 'perUnit')}</Text>

                                    <View style={styles.modalPriceRow}>
                                        <View>
                                            <Text style={styles.modalPrice}>₹{selectedProduct.price}</Text>
                                            <Text style={styles.modalMrp}>{t('products', 'mrp')}: ₹{selectedProduct.mrp}</Text>
                                        </View>
                                        <Badge
                                            label={`${t('products', 'saveAmount')}${selectedProduct.mrp - selectedProduct.price}`}
                                            variant="success"
                                        />
                                    </View>

                                    <Text style={styles.modalDescription}>{selectedProduct.description}</Text>

                                    <View style={styles.quantitySection}>
                                        <Text style={styles.quantityLabel}>{t('products', 'quantity')}</Text>
                                        <Text style={styles.minQty}>
                                            {t('products', 'minOrderUnits', { qty: selectedProduct.min_order_qty })}
                                        </Text>
                                        <View style={styles.quantityControls}>
                                            <TouchableOpacity
                                                style={styles.quantityButton}
                                                onPress={() =>
                                                    setQuantity(Math.max(selectedProduct.min_order_qty, quantity - 1))
                                                }
                                            >
                                                <Minus size={20} color={colors.text.primary} />
                                            </TouchableOpacity>
                                            <Text style={styles.quantityValue}>{quantity}</Text>
                                            <TouchableOpacity
                                                style={styles.quantityButton}
                                                onPress={() => setQuantity(quantity + 1)}
                                            >
                                                <Plus size={20} color={colors.text.primary} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={styles.modalTotal}>
                                        <Text style={styles.totalLabel}>{t('products', 'total')}</Text>
                                        <Text style={styles.totalValue}>
                                            ₹{(selectedProduct.price * quantity).toLocaleString()}
                                        </Text>
                                    </View>

                                    <Button
                                        title={selectedProduct.in_stock ? t('products', 'addToCart') : t('products', 'outOfStock')}
                                        onPress={handleAddToCart}
                                        disabled={!selectedProduct.in_stock}
                                        fullWidth
                                        size="lg"
                                        gradientColors={distributorGradients.primary}
                                        icon={<ShoppingCart size={20} color={colors.neutral[0]} />}
                                    />
                                </View>
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    headerContainer: {
        height: 180,
        backgroundColor: 'transparent',
        overflow: 'hidden',
    },
    curvedHeader: {
        height: 180,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        paddingHorizontal: spacing.lg,
    },
    headerContent: {
        flex: 1,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.sm,
        marginBottom: spacing.md,
    },
    headerTitle: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
    },
    cartButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.full,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.sm,
    },
    cartCount: {
        position: 'absolute',
        top: -4,
        right: -4,
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#EF4444',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    cartCountText: {
        fontSize: 10,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 30,
        paddingHorizontal: spacing.lg,
        height: 50,
        ...shadows.md,
    },
    searchInput: {
        flex: 1,
        marginLeft: spacing.sm,
        fontSize: 15,
        fontFamily: 'Inter-Regular',
        color: colors.text.primary,
    },
    contentContainer: {
        flex: 1,
        marginTop: -20,
    },
    categoriesWrapper: {
        marginBottom: spacing.md,
    },
    categoriesContent: {
        paddingHorizontal: spacing.lg,
        paddingRight: spacing.sm,
    },
    categoryChip: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 25,
        backgroundColor: '#FFFFFF',
        marginRight: 10,
        ...shadows.sm,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    categoryChipActive: {
        backgroundColor: distributorColors.primary[500],
        borderColor: distributorColors.primary[500],
    },
    categoryChipText: {
        fontSize: 14,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
    },
    categoryChipTextActive: {
        color: '#FFFFFF',
        fontFamily: 'Inter-SemiBold',
    },
    loadingGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
    },
    skeletonCard: {
        width: '48%',
    },
    productList: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl * 4,
        paddingTop: spacing.sm,
    },
    productRow: {
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    productCard: {
        width: '48%',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        ...shadows.md,
        paddingBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(236, 72, 153, 0.1)',
        overflow: 'hidden',
        position: 'relative',
    },
    productImagePlaceholder: {
        width: '100%',
        height: 90,
        backgroundColor: '#FCE7F3',
        alignItems: 'center',
        justifyContent: 'center',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    productInfo: {
        padding: 10,
        paddingBottom: 4,
    },
    productName: {
        fontSize: 13,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
        marginBottom: 4,
        height: 36,
    },
    productBrand: {
        fontSize: 10,
        fontFamily: 'Inter-Medium',
        color: colors.text.tertiary,
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    productPriceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 4,
        marginBottom: 8,
    },
    productPrice: {
        fontSize: 15,
        fontFamily: 'Inter-Bold',
        color: distributorColors.primary[600],
    },
    productMrp: {
        fontSize: 11,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        textDecorationLine: 'line-through',
    },
    addBtn: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: distributorColors.primary[500],
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        zIndex: 10,
    },
    cartBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#EF4444',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 5,
        zIndex: 5,
    },
    cartBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontFamily: 'Inter-Bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.neutral[0],
        borderTopLeftRadius: borderRadius.xxl,
        borderTopRightRadius: borderRadius.xxl,
        maxHeight: '90%',
    },
    modalClose: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
        zIndex: 10,
        width: 40,
        height: 40,
        borderRadius: borderRadius.full,
        backgroundColor: colors.neutral[0],
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.md,
    },
    modalImagePlaceholder: {
        width: '100%',
        height: 180,
        backgroundColor: '#FCE7F3',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
    },
    modalPlaceholderText: {
        fontSize: 14,
        fontFamily: 'Inter-SemiBold',
        color: distributorColors.primary[400],
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    modalInfo: {
        padding: spacing.lg,
    },
    modalBrand: {
        fontSize: 13,
        fontFamily: 'Inter-SemiBold',
        color: distributorColors.primary[500],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    modalName: {
        fontSize: 22,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
        marginTop: 4,
    },
    modalUnit: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
        marginTop: 4,
    },
    modalPriceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
    },
    modalPrice: {
        fontSize: 28,
        fontFamily: 'Inter-Bold',
        color: distributorColors.primary[600],
    },
    modalMrp: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        textDecorationLine: 'line-through',
    },
    modalDescription: {
        fontSize: 14,
        fontFamily: 'Inter-Regular',
        color: colors.text.secondary,
        lineHeight: 22,
        marginTop: spacing.md,
    },
    quantitySection: {
        marginTop: spacing.lg,
        paddingTop: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
    },
    quantityLabel: {
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
        color: colors.text.primary,
    },
    minQty: {
        fontSize: 13,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
        marginTop: 2,
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.md,
    },
    quantityButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.md,
        backgroundColor: colors.neutral[100],
        alignItems: 'center',
        justifyContent: 'center',
    },
    quantityValue: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
        marginHorizontal: spacing.lg,
        minWidth: 40,
        textAlign: 'center',
    },
    modalTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.lg,
        marginBottom: spacing.lg,
        paddingTop: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.border.light,
    },
    totalLabel: {
        fontSize: 16,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
    },
    totalValue: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
        color: colors.text.primary,
    },
    productCardOutOfStock: {
        opacity: 0.7,
    },
    outOfStockOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    outOfStockText: {
        fontSize: 13,
        fontFamily: 'Inter-Bold',
        color: '#FFFFFF',
        textTransform: 'uppercase',
        letterSpacing: 1,
        backgroundColor: 'rgba(239,68,68,0.85)',
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 6,
        overflow: 'hidden',
    },
    textMuted: {
        color: colors.text.tertiary,
    },
});
