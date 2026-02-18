/**
 * WelcomeScreen — Clean, professional landing page for CareSakhi Partner.
 *
 * Logo with glow + written branding + PARTNER pill, tagline,
 * Login / Sign Up CTAs, and footer links. Language toggle at top-right.
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowRight, UserPlus, Globe } from 'lucide-react-native';
import { useLanguage } from '../context/LanguageContext';

const { width: SW, height: SH } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();

  /* ── Animations ── */
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const brandOpacity = useRef(new Animated.Value(0)).current;
  const brandY = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.stagger(220, [
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(brandY, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(brandOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(ctaY, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(ctaOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#FFFFFF', '#FEF7FA', '#FDF2F8', '#FCE7F3'] as const}
        locations={[0, 0.3, 0.65, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Subtle decorative circles */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Language Toggle */}
        <View style={styles.langRow}>
          <TouchableOpacity
            style={styles.langBtn}
            activeOpacity={0.7}
            onPress={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          >
            <Globe size={13} color="#9CA3AF" />
            <Text style={styles.langText}>
              {language === 'en' ? 'हिंदी' : 'English'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main content — vertically centered */}
        <View style={styles.content}>
          {/* ── Branding Section ── */}
          <View style={styles.heroSection}>
            {/* Logo */}
            <Animated.View
              style={[
                styles.logoWrap,
                { transform: [{ scale: logoScale }], opacity: logoOpacity },
              ]}
            >
              <View style={styles.logoGlow} />
              <View style={styles.logoCircle}>
                <Image
                  source={require('../assets/images/welcome-Logo.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
            </Animated.View>

            {/* Written name + PARTNER */}
            <Animated.View
              style={[
                styles.brandBlock,
                { opacity: brandOpacity, transform: [{ translateY: brandY }] },
              ]}
            >
              <Image
                source={require('../assets/images/welcomeWritten-logo.png')}
                style={styles.writtenLogo}
                resizeMode="contain"
              />
              <LinearGradient
                colors={['#BE185D', '#DB2777', '#EC4899'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.partnerPill}
              >
                <Text style={styles.partnerPillText}>P A R T N E R</Text>
              </LinearGradient>
              <Text style={styles.tagline}>{t('welcome', 'tagline')}</Text>
            </Animated.View>
          </View>

          {/* ── CTAs ── */}
          <Animated.View
            style={[
              styles.ctaSection,
              { opacity: ctaOpacity, transform: [{ translateY: ctaY }] },
            ]}
          >
            {/* Login */}
            <TouchableOpacity
              style={styles.loginBtn}
              onPress={() => router.push('/auth/login')}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#DB2777', '#EC4899'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.loginGradient}
              >
                <Text style={styles.loginBtnText}>{t('welcome', 'login')}</Text>
                <View style={styles.loginArrow}>
                  <ArrowRight size={16} color="#DB2777" />
                </View>
              </LinearGradient>
            </TouchableOpacity>

            {/* Sign Up */}
            <TouchableOpacity
              style={styles.signupBtn}
              onPress={() => router.push('/auth/role-select')}
              activeOpacity={0.8}
            >
              <UserPlus size={16} color="#DB2777" />
              <Text style={styles.signupBtnText}>{t('welcome', 'createAccount')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Footer — always at bottom */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={() => router.push('/privacy')}>
            <Text style={styles.footerLink}>{t('welcome', 'privacyPolicy')}</Text>
          </TouchableOpacity>
          <View style={styles.footerDot} />
          <TouchableOpacity onPress={() => router.push('/terms')}>
            <Text style={styles.footerLink}>{t('welcome', 'termsAndConditions')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

/* ══════════════════════════════════════════════════════════════ */

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },

  // ── Language ──
  langRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 4 : 8,
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
    borderWidth: 1,
    borderColor: '#F3E8FF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  langText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },

  // ── Decorative blobs ──
  blob1: {
    position: 'absolute',
    top: -60,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FBCFE8',
    opacity: 0.18,
  },
  blob2: {
    position: 'absolute',
    bottom: 40,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F9A8D4',
    opacity: 0.12,
  },

  // ── Content ──
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },

  // ── Hero / Branding ──
  heroSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#FBCFE8',
    opacity: 0.45,
  },
  logoCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    ...Platform.select({
      ios: {
        shadowColor: '#EC4899',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
      },
      android: { elevation: 10 },
    }),
  },
  logo: {
    width: 100,
    height: 100,
  },
  brandBlock: {
    alignItems: 'center',
  },
  writtenLogo: {
    width: SW * 0.52,
    height: 55,
    marginBottom: 8,
  },
  partnerPill: {
    paddingHorizontal: 26,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  partnerPillText: {
    fontSize: 11,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    letterSpacing: 5,
  },
  tagline: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 19,
  },

  // ── CTAs ──
  ctaSection: {
    paddingBottom: 24,
    gap: 10,
  },
  loginBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#DB2777',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 24,
  },
  loginBtnText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  loginArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#F9A8D4',
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  signupBtnText: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: '#DB2777',
  },

  // ── Footer ──
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Platform.OS === 'ios' ? 4 : 12,
    paddingTop: 6,
  },
  footerLink: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#9CA3AF',
  },
  footerDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 10,
  },
});
