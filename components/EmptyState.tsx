/**
 * EmptyState — Full-screen placeholder for empty data lists.
 *
 * Provides built-in defaults for common empty states (orders, cart,
 * notifications, products) so screens only need to pass a `type` prop.
 * Custom title/message/icon overrides are supported via corresponding props.
 * An optional CTA button can be shown via `actionLabel` + `onAction`.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Package, ShoppingCart, Bell, FileText } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../theme';
import { Button } from './Button';
import { useLanguage } from '../context/LanguageContext';

type EmptyStateType = 'orders' | 'cart' | 'notifications' | 'products' | 'custom';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  buttonGradientColors?: string[];
}

const EmptyStateContent = ({ type }: { type: EmptyStateType }) => {
  const { t } = useLanguage();
  return {
    orders: {
      title: t('orders', 'noOrders'),
      message: t('orders', 'noOrdersMessage'),
      icon: <FileText size={64} color={colors.neutral[300]} />,
    },
    cart: {
      title: t('cart', 'emptyCart'),
      message: t('cart', 'startShopping'),
      icon: <ShoppingCart size={64} color={colors.neutral[300]} />,
    },
    notifications: {
      title: t('notifications', 'noNotifications'),
      message: t('notifications', 'noNotificationsMessage'),
      icon: <Bell size={64} color={colors.neutral[300]} />,
    },
    products: {
      title: t('products', 'noProducts'),
      message: t('products', 'noProductsMessage'),
      icon: <Package size={64} color={colors.neutral[300]} />,
    },
    custom: {
      title: t('common', 'noResults'),
      message: '',
      icon: null,
    },
  }[type];
};

export function EmptyState({
  type = 'custom',
  title,
  message,
  icon,
  actionLabel,
  onAction,
  buttonGradientColors,
}: EmptyStateProps) {
  const content = EmptyStateContent({ type });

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
          gradientColors={buttonGradientColors}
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
