import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Search,
  Filter,
  ShoppingCart,
  Plus,
  Minus,
  X,
  Check,
  Star,
} from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../../theme';
import { Card, Badge, Button, SkeletonCard } from '../../components';
import { useCart } from '../../context/CartContext';
import { productApi } from '../../services/api';
import { Product } from '../../services/mockData';

export default function ProductsScreen() {
  const router = useRouter();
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

  const getCartQuantity = (productId: string) => {
    const item = items.find(i => i.product.id === productId);
    return item?.quantity || 0;
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const cartQty = getCartQuantity(item.id);
    const discount = Math.round(((item.mrp - item.price) / item.mrp) * 100);

    return (
      <Card
        variant="elevated"
        padding="none"
        style={styles.productCard}
        onPress={() => {
          setSelectedProduct(item);
          setQuantity(item.minOrderQty);
        }}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.productImage} />
          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discount}% OFF</Text>
            </View>
          )}
          {cartQty > 0 && (
            <View style={styles.cartBadge}>
              <ShoppingCart size={12} color={colors.neutral[0]} />
              <Text style={styles.cartBadgeText}>{cartQty}</Text>
            </View>
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.brandName}>{item.brand}</Text>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.unit}>{item.unit}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>Rs.{item.price}</Text>
            <Text style={styles.mrp}>Rs.{item.mrp}</Text>
          </View>
          {!item.inStock && (
            <Badge label="Out of Stock" variant="error" size="sm" style={styles.stockBadge} />
          )}
        </View>
        {addedToCart === item.id && (
          <View style={styles.addedOverlay}>
            <Check size={24} color={colors.success[500]} />
            <Text style={styles.addedText}>Added!</Text>
          </View>
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Products</Text>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => router.push('/(pharmacy)/cart')}
        >
          <ShoppingCart size={22} color={colors.text.primary} />
          {getItemCount() > 0 && (
            <View style={styles.cartCount}>
              <Text style={styles.cartCountText}>{getItemCount()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Search size={20} color={colors.neutral[400]} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor={colors.neutral[400]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        <TouchableOpacity
          style={[styles.categoryChip, !selectedCategory && styles.categoryChipActive]}
          onPress={() => setSelectedCategory('')}
        >
          <Text
            style={[styles.categoryChipText, !selectedCategory && styles.categoryChipTextActive]}
          >
            All
          </Text>
        </TouchableOpacity>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === cat.id && styles.categoryChipTextActive,
              ]}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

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
                <Image
                  source={{ uri: selectedProduct.image }}
                  style={styles.modalImage}
                />
                <View style={styles.modalInfo}>
                  <Text style={styles.modalBrand}>{selectedProduct.brand}</Text>
                  <Text style={styles.modalName}>{selectedProduct.name}</Text>
                  <Text style={styles.modalUnit}>{selectedProduct.unit}</Text>

                  <View style={styles.modalPriceRow}>
                    <View>
                      <Text style={styles.modalPrice}>Rs. {selectedProduct.price}</Text>
                      <Text style={styles.modalMrp}>MRP: Rs. {selectedProduct.mrp}</Text>
                    </View>
                    <Badge
                      label={`Save Rs.${selectedProduct.mrp - selectedProduct.price}`}
                      variant="success"
                    />
                  </View>

                  <Text style={styles.modalDescription}>{selectedProduct.description}</Text>

                  <View style={styles.quantitySection}>
                    <Text style={styles.quantityLabel}>Quantity</Text>
                    <Text style={styles.minQty}>
                      Min order: {selectedProduct.minOrderQty} units
                    </Text>
                    <View style={styles.quantityControls}>
                      <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() =>
                          setQuantity(Math.max(selectedProduct.minOrderQty, quantity - 1))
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
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>
                      Rs. {(selectedProduct.price * quantity).toLocaleString()}
                    </Text>
                  </View>

                  <Button
                    title={selectedProduct.inStock ? 'Add to Cart' : 'Out of Stock'}
                    onPress={handleAddToCart}
                    disabled={!selectedProduct.inStock}
                    fullWidth
                    size="lg"
                    icon={<ShoppingCart size={20} color={colors.neutral[0]} />}
                  />
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
  cartButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[0],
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
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  cartCountText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    ...shadows.sm,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: colors.text.primary,
  },
  categoriesContainer: {
    maxHeight: 50,
    marginBottom: spacing.md,
  },
  categoriesContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  categoryChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.border.light,
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  categoryChipText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  categoryChipTextActive: {
    color: colors.neutral[0],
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
    paddingBottom: spacing.xl,
  },
  productRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  productCard: {
    width: '48%',
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 140,
    backgroundColor: colors.neutral[100],
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.error[500],
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: borderRadius.xs,
  },
  discountText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
  },
  cartBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: borderRadius.xs,
    gap: 2,
  },
  cartBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
  },
  productInfo: {
    padding: spacing.sm,
  },
  brandName: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  productName: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginTop: 2,
    height: 38,
  },
  unit: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: spacing.sm,
  },
  price: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.primary[600],
  },
  mrp: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
  stockBadge: {
    marginTop: spacing.sm,
  },
  addedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.success[500],
    marginTop: 4,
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
  modalImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  modalInfo: {
    padding: spacing.lg,
  },
  modalBrand: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[500],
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
    color: colors.primary[600],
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
});
