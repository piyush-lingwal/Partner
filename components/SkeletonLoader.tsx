/**
 * SkeletonLoader / SkeletonCard — Loading placeholders with pulse animation.
 *
 * `SkeletonLoader` is a single animated rectangle that fades its opacity
 * between 0.4 and 0.7 in a continuous loop, simulating a shimmer effect.
 * Width, height, and border radius are fully configurable.
 *
 * `SkeletonCard` composes multiple SkeletonLoader lines into a card-like
 * layout, optionally including a large image placeholder at the top.
 * The last line is shorter (60%) to visually imply a truncated sentence.
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { colors, borderRadius } from '../theme';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonLoader({
  width = '100%',
  height = 20,
  borderRadius: radius = borderRadius.sm,
  style,
}: SkeletonLoaderProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as import('react-native').DimensionValue,
          height,
          borderRadius: radius,
          opacity,
        },
        style,
      ]}
    />
  );
}

interface SkeletonCardProps {
  lines?: number;
  showImage?: boolean;
}

export function SkeletonCard({ lines = 3, showImage = false }: SkeletonCardProps) {
  return (
    <View style={styles.card}>
      {showImage && <SkeletonLoader height={120} borderRadius={borderRadius.md} style={styles.cardImage} />}
      <View style={styles.cardContent}>
        {Array.from({ length: lines }).map((_, index) => (
          <SkeletonLoader
            key={index}
            width={index === lines - 1 ? '60%' : '100%'}
            height={index === 0 ? 18 : 14}
            style={styles.line}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.neutral[200],
  },
  card: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: 12,
  },
  cardImage: {
    marginBottom: 12,
  },
  cardContent: {
    padding: 16,
  },
  line: {
    marginBottom: 8,
  },
});
