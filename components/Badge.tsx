/**
 * Badge — Compact status/label indicator.
 *
 * Renders a pill-shaped badge with semantic color variants:
 * - `default`  — Primary theme color background
 * - `success`  — Green (order delivered, verified, etc.)
 * - `warning`  — Amber (low stock, pending, etc.)
 * - `error`    — Red (rejected, failed, etc.)
 * - `info`     — Blue (informational)
 * - `outline`  — Transparent with border
 *
 * Accepts an optional leading `icon` (any React node).
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, borderRadius, spacing } from '../theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'outline';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function Badge({
  label,
  variant = 'default',
  size = 'sm',
  icon,
  style,
}: BadgeProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return { bg: colors.success[50], text: colors.success[700], border: colors.success[200] };
      case 'warning':
        return { bg: colors.warning[50], text: colors.warning[700], border: colors.warning[200] };
      case 'error':
        return { bg: colors.error[50], text: colors.error[700], border: colors.error[200] };
      case 'info':
        return { bg: colors.secondary[50], text: colors.secondary[700], border: colors.secondary[200] };
      case 'outline':
        return { bg: 'transparent', text: colors.text.secondary, border: colors.border.medium };
      default:
        return { bg: colors.primary[50], text: colors.primary[700], border: colors.primary[200] };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        { backgroundColor: variantStyles.bg },
        variant === 'outline' && { borderWidth: 1, borderColor: variantStyles.border },
        style,
      ]}
    >
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text
        style={[
          styles.text,
          size === 'sm' ? styles.textSm : styles.textMd,
          { color: variantStyles.text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.full,
  },
  badgeSm: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  badgeMd: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  icon: {
    marginRight: spacing.xs,
  },
  text: {
    fontFamily: 'Inter-Medium',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 13,
  },
});
