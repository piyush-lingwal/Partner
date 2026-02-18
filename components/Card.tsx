/**
 * Card — Surface container with optional press handling and gradient fill.
 *
 * Variants:
 * - `default`   — White background with subtle shadow
 * - `elevated`  — Stronger shadow for prominent cards
 * - `outlined`  — No shadow, thin border instead
 * - `gradient`  — LinearGradient fill (requires `gradientColors` prop)
 *
 * If `onPress` is provided, the card is automatically wrapped in a
 * TouchableOpacity, making the entire surface tappable.
 */

import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, spacing, shadows } from '../theme';

interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient';
  gradientColors?: string[];
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Card({
  children,
  variant = 'default',
  gradientColors,
  padding = 'md',
  onPress,
  style,
}: CardProps) {
  const paddingValues = {
    none: 0,
    sm: spacing.sm,
    md: spacing.md,
    lg: spacing.lg,
  };

  const cardStyle = [
    styles.card,
    variant === 'elevated' && styles.elevated,
    variant === 'outlined' && styles.outlined,
    { padding: paddingValues[padding] },
    style,
  ];

  if (variant === 'gradient' && gradientColors) {
    const content = (
      <LinearGradient
        colors={gradientColors as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { padding: paddingValues[padding] }]}
      >
        {children}
      </LinearGradient>
    );

    if (onPress) {
      return (
        <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.gradientWrapper, style]}>
          {content}
        </TouchableOpacity>
      );
    }

    return <View style={[styles.gradientWrapper, style]}>{content}</View>;
  }

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  elevated: {
    ...shadows.lg,
  },
  outlined: {
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.border.light,
    shadowOpacity: 0,
    elevation: 0,
  },
  gradientWrapper: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  gradient: {
    borderRadius: borderRadius.lg,
  },
});
