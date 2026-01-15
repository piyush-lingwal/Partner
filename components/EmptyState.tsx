import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Package, ShoppingCart, Bell, FileText } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../theme';
import { Button } from './Button';

type EmptyStateType = 'orders' | 'cart' | 'notifications' | 'products' | 'custom';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

const defaultContent = {
  orders: {
    title: 'No Orders Yet',
    message: 'Your order history will appear here once you place your first order.',
    icon: <FileText size={64} color={colors.neutral[300]} />,
  },
  cart: {
    title: 'Your Cart is Empty',
    message: 'Add products to your cart to get started with your order.',
    icon: <ShoppingCart size={64} color={colors.neutral[300]} />,
  },
  notifications: {
    title: 'No Notifications',
    message: "You're all caught up! New notifications will appear here.",
    icon: <Bell size={64} color={colors.neutral[300]} />,
  },
  products: {
    title: 'No Products Found',
    message: 'Try adjusting your search or browse different categories.',
    icon: <Package size={64} color={colors.neutral[300]} />,
  },
  custom: {
    title: 'Nothing Here',
    message: '',
    icon: null,
  },
};

export function EmptyState({
  type = 'custom',
  title,
  message,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const content = defaultContent[type];

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        {icon || content.icon}
      </View>
      <Text style={styles.title}>{title || content.title}</Text>
      <Text style={styles.message}>{message || content.message}</Text>
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          size="md"
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    marginTop: spacing.lg,
  },
});
