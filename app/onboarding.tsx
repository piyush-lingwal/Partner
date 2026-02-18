/**
 * OnboardingScreen — First-launch carousel introducing CareSakhi features.
 *
 * Shows 4 horizontally pageable slides (Welcome, Ordering, Management,
 * EcoCoins). Animated pagination dots expand/contract in sync with scroll
 * offset via `Animated.event`. "Skip" jumps straight to `/welcome`;
 * the "Next" button advances one slide, becoming "Get Started" on the
 * final slide. `completeOnboarding()` persists a flag in AsyncStorage
 * so the carousel is only shown once per install.
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Heart, Package, Coins, Users, ArrowRight, Check } from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius } from '../theme';
import { Button } from '../components';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  gradient: string[];
}

const slides: OnboardingSlide[] = [
  {
    id: '1',
    title: 'Welcome to CareSakhi',
    subtitle: 'Your Healthcare Supply Partner',
    description:
      'A digital supply-chain platform connecting pharmacies and distributors for seamless ordering and fulfillment of essential healthcare products.',
    icon: <Heart size={80} color={colors.neutral[0]} strokeWidth={1.5} />,
    gradient: gradients.primary,
  },
  {
    id: '2',
    title: 'Simplified Ordering',
    subtitle: 'For Pharmacies',
    description:
      'Easy access to trusted distributors. Browse products, place orders, and track deliveries - all in one app. Reduce delays and stock-outs.',
    icon: <Package size={80} color={colors.neutral[0]} strokeWidth={1.5} />,
    gradient: gradients.secondary,
  },
  {
    id: '3',
    title: 'Digital Management',
    subtitle: 'For Distributors',
    description:
      'Manage orders, track inventory, and fulfill requests digitally. Accept orders, update stock, and grow your business efficiently.',
    icon: <Users size={80} color={colors.neutral[0]} strokeWidth={1.5} />,
    gradient: gradients.eco,
  },
  {
    id: '4',
    title: 'Earn EcoCoins',
    subtitle: 'Reward-Based Ecosystem',
    description:
      'Get rewarded for every transaction. Earn EcoCoins, redeem benefits, and build loyalty in the CareSakhi ecosystem.',
    icon: <Coins size={80} color={colors.neutral[0]} strokeWidth={1.5} />,
    gradient: gradients.warmth,
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const router = useRouter();
  const { completeOnboarding } = useAuth();

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      handleGetStarted();
    }
  };

  // Skip bypasses remaining slides — same destination as finishing
  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = async () => {
    // Persist flag in AsyncStorage so onboarding is only shown once per install
    await completeOnboarding();
    // replace() prevents back-navigation to onboarding
    router.replace('/welcome');
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
    <View style={styles.slide}>
      <LinearGradient
        colors={item.gradient as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconContainer}
      >
        <View style={styles.iconInner}>{item.icon}</View>
      </LinearGradient>

      <View style={styles.textContainer}>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>

      {/* Last slide shows summary bullet points to reinforce value props before CTA */}
      {index === slides.length - 1 && (
        <View style={styles.features}>
          {[
            'One unified app for all stakeholders',
            'Transparent order lifecycle',
            'Designed for speed, trust, and scale',
          ].map((feature, i) => (
            <View key={i} style={styles.featureItem}>
              <View style={styles.checkIcon}>
                <Check size={14} color={colors.primary[500]} strokeWidth={3} />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  // Pagination dots that expand/shrink based on scroll position.
  // Each dot interpolates the scroll offset to derive its own width/opacity,
  // giving the active dot a wider, fully opaque appearance.
  const renderPagination = () => (
    <View style={styles.pagination}>
      {slides.map((_, index) => {
        // inputRange maps the scroll offset for the previous, current, and next slide
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 24, 8],  // active dot is 3× wider
          extrapolate: 'clamp',
        });
        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.4, 1, 0.4],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                opacity,
                backgroundColor: colors.primary[500],
              },
            ]}
          />
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>CareSakhi</Text>
        {currentIndex < slides.length - 1 && (
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        // useNativeDriver must be false here because dot width is a layout
        // property that can't be animated on the native thread
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        keyExtractor={(item) => item.id}
        bounces={false}
      />

      {renderPagination()}

      <View style={styles.footer}>
        <Button
          title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
          variant="primary"
          size="lg"
          fullWidth
          icon={
            currentIndex === slides.length - 1 ? null : (
              <ArrowRight size={20} color={colors.neutral[0]} />
            )
          }
          iconPosition="right"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  logo: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.primary[600],
  },
  skipText: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
  },
  slide: {
    width,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: borderRadius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  iconInner: {
    opacity: 1,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[500],
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 36,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  features: {
    marginTop: spacing.xl,
    width: '100%',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  checkIcon: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  featureText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  dot: {
    height: 8,
    borderRadius: borderRadius.full,
    marginHorizontal: 4,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
