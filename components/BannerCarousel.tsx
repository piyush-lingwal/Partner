/**
 * BannerCarousel — Auto-scrolling promotional banner slider.
 *
 * Features:
 * - Snap-to-interval horizontal ScrollView (not pagingEnabled — allows
 *   edge-to-edge banners with consistent gap)
 * - Auto-play with configurable interval (default 3.5s)
 * - Two layout modes per banner:
 *   - `fullImage: true`  → Image fills the entire card (promotional posters)
 *   - `fullImage: false` → Gradient background with title/subtitle + side image
 * - Responsive: scales banner width to viewport, adjusts font sizes for
 *   small screens (<380px)
 * - Dot pagination indicator
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
  Dimensions,
  StyleSheet,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from 'react-native';
import { spacing, borderRadius } from '../theme';

interface Banner {
  id: string;
  title?: string;
  subtitle?: string;
  image: any; // string (URL) or number (require result)
  gradientColors?: string[];
  fullImage?: boolean;
}

interface BannerCarouselProps {
  banners: Banner[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export function BannerCarousel({
  banners,
  autoPlay = true,
  autoPlayInterval = 3500,
}: BannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { width: screenWidth } = useWindowDimensions();

  // Calculate responsive banner width
  const horizontalPadding = spacing.md * 2;
  const bannerWidth = screenWidth - horizontalPadding;
  const bannerGap = spacing.sm;
  const isSmallScreen = screenWidth < 380;

  useEffect(() => {
    if (autoPlay && banners.length > 1) {
      const interval = setInterval(() => {
        setActiveIndex((current) => {
          const nextIndex = (current + 1) % banners.length;
          scrollViewRef.current?.scrollTo({
            x: nextIndex * (bannerWidth + bannerGap),
            animated: true,
          });
          return nextIndex;
        });
      }, autoPlayInterval);

      return () => clearInterval(interval);
    }
  }, [autoPlay, autoPlayInterval, banners.length, bannerWidth]);

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / (bannerWidth + bannerGap));
    setActiveIndex(index);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={bannerWidth + bannerGap}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: spacing.md },
        ]}
      >
        {banners.map((banner) => (
          <TouchableOpacity
            key={banner.id}
            activeOpacity={0.9}
            style={[
              styles.banner,
              {
                width: bannerWidth,
                height: isSmallScreen ? 120 : 140,
                marginRight: bannerGap,
              },
            ]}
          >
            {banner.fullImage ? (
              <Image
                source={
                  typeof banner.image === 'string'
                    ? { uri: banner.image }
                    : banner.image
                }
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <LinearGradient
                colors={(banner.gradientColors || ['#000000', '#000000']) as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
              >
                <View style={styles.textContainer}>
                  <Text
                    style={[
                      styles.bannerTitle,
                      isSmallScreen && styles.bannerTitleSmall,
                    ]}
                    numberOfLines={2}
                  >
                    {banner.title}
                  </Text>
                  <Text
                    style={[
                      styles.bannerSubtitle,
                      isSmallScreen && styles.bannerSubtitleSmall,
                    ]}
                    numberOfLines={2}
                  >
                    {banner.subtitle}
                  </Text>
                </View>
                <Image
                  source={
                    typeof banner.image === 'string'
                      ? { uri: banner.image }
                      : banner.image
                  }
                  style={[
                    styles.bannerImage,
                    isSmallScreen && styles.bannerImageSmall,
                  ]}
                  resizeMode="cover"
                />
              </LinearGradient>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {banners.length > 1 && (
        <View style={styles.pagination}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                activeIndex === index && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  scrollContent: {
    // paddingHorizontal set dynamically
  },
  banner: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.md,
    paddingRight: 0,
    paddingVertical: spacing.md,
  },
  textContainer: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  bannerTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 4,
    lineHeight: 22,
  },
  bannerTitleSmall: {
    fontSize: 15,
    lineHeight: 19,
  },
  bannerSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#FFFFFF',
    opacity: 0.9,
    lineHeight: 16,
  },
  bannerSubtitleSmall: {
    fontSize: 11,
    lineHeight: 14,
  },
  bannerImage: {
    width: 110,
    height: '100%',
    borderTopRightRadius: borderRadius.lg,
    borderBottomRightRadius: borderRadius.lg,
  },
  bannerImageSmall: {
    width: 90,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: 6,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB',
  },
  paginationDotActive: {
    width: 18,
    backgroundColor: '#9333EA',
  },
});
