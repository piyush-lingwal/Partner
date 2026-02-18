/**
 * LoginScreen — Value prop + Phone Number input.
 *
 * The official entry point for existing users.
 * 1. User enters 10-digit phone number.
 * 2. `auth.signInWithOtp` is called (Supabase).
 * 3. On success, navigates to `/auth/otp` with the phone number as a param.
 *
 * validation: checks for exactly 10 digits.
 * UI: uses a gradient button and input with icon.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
  Image,
  Animated,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Mail, ArrowRight, ArrowLeft, Lock, Sparkles } from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../../theme';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { supabase } from '../../services/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { showToast } = useToast();
  const { t } = useLanguage();

  // Animations
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Validates email and sends a magic-link OTP via Supabase.
  // On success, navigates to the OTP verification screen.
  const handleSendOTP = async () => {
    if (!email.trim()) {
      setError(t('auth', 'pleaseEnterEmail'));
      return;
    }

    // Lightweight format check — Supabase will do deeper validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t('auth', 'pleaseEnterValidEmail'));
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.toLowerCase().trim(),
        options: {
          // shouldCreateUser:false ensures this is login-only;
          // unregistered emails get a clear "not found" error instead
          // of silently creating a new account
          shouldCreateUser: false,
        },
      });

      if (error) {
        // Supabase returns various "not found" messages depending on the provider;
        // we normalize them into a single user-friendly message
        if (error.message.includes('not found') ||
          error.message.includes('not registered') ||
          error.message.includes('User not found')) {
          const errorMsg = t('auth', 'emailNotRegistered');
          setError(errorMsg);
          showToast(t('auth', 'accountNotFound'), 'error');
        } else {
          setError(error.message);
          showToast(error.message, 'error');
        }
      } else {
        showToast(t('auth', 'otpSent'), 'success');
        // Pass email as a param so OTP screen knows which account to verify
        router.push({ pathname: '/auth/otp', params: { email } });
      }
    } catch (err: any) {
      const errorMsg = err.message || t('auth', 'somethingWentWrong');
      setError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={['#FFFFFF', '#FDF2F8', '#FCE7F3'] as const}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Decorative Blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Back Button — sticky above scroll */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeft size={22} color="#BE185D" />
          </TouchableOpacity>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            {/* Logo Section */}
            <Animated.View
              style={[
                styles.logoSection,
                { opacity: fadeIn, transform: [{ translateY: slideUp }] },
              ]}
            >
              <View style={styles.logoGlow} />
              <View style={styles.logoWrapper}>
                <Image
                  source={require('../../assets/images/logo.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.appName}>
                <Text style={styles.appNameCare}>Care</Text>
                <Text style={styles.appNameSakhi}>Sakhi</Text>
              </Text>
            </Animated.View>

            {/* Login Card */}
            <Animated.View
              style={[
                styles.card,
                { opacity: fadeIn, transform: [{ translateY: slideUp }] },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{t('auth', 'welcomeBack')}</Text>
                <Text style={styles.cardSubtitle}>
                  {t('auth', 'enterEmail')}
                </Text>
              </View>

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputIconBg}>
                  <Mail size={18} color="#EC4899" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder={t('auth', 'emailPlaceholder')}
                  placeholderTextColor="#D1D5DB"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text.toLowerCase().trim());
                    setError('');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              {/* Error */}
              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Send OTP Button */}
              <TouchableOpacity
                style={[styles.sendBtn, (!email || loading) && styles.sendBtnDisabled]}
                onPress={handleSendOTP}
                disabled={!email || loading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  // Swap to a muted single-color gradient when disabled to
                  // visually signal the button is non-interactive
                  colors={(!email || loading)
                    ? ['#F9A8D4', '#F9A8D4'] as const
                    : ['#DB2777', '#EC4899'] as const
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.sendBtnGradient}
                >
                  <Text style={styles.sendBtnText}>
                    {loading ? t('auth', 'sending') : t('auth', 'sendVerificationCode')}
                  </Text>
                  {!loading && (
                    <View style={styles.sendBtnArrow}>
                      <ArrowRight size={16} color="#DB2777" />
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>{t('common', 'or')}</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Create Account */}
              <TouchableOpacity
                style={styles.createBtn}
                onPress={() => router.push('/auth/role-select')}
                activeOpacity={0.8}
              >
                <Sparkles size={16} color="#DB2777" />
                <Text style={styles.createBtnText}>{t('auth', 'createNewAccount')}</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Terms */}
            <View style={styles.termsRow}>
              <Text style={styles.termsText}>{t('auth', 'termsPrefix')}</Text>
              <TouchableOpacity onPress={() => router.push('/terms')}>
                <Text style={styles.termsLink}>{t('auth', 'terms')}</Text>
              </TouchableOpacity>
              <Text style={styles.termsText}>{t('auth', 'and')}</Text>
              <TouchableOpacity onPress={() => router.push('/privacy')}>
                <Text style={styles.termsLink}>{t('auth', 'privacyPolicy')}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },

  // ── Blobs ──
  blob1: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#F9A8D4',
    opacity: 0.12,
  },
  blob2: {
    position: 'absolute',
    bottom: 40,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#EC4899',
    opacity: 0.06,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },

  // ── Back Button ──
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    marginLeft: 24,
    marginTop: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#EC4899',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },

  // ── Logo ──
  logoSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FBCFE8',
    opacity: 0.4,
    top: 0,
  },
  logoWrapper: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#EC4899',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  logo: {
    width: 85,
    height: 85,
  },
  appName: {
    fontSize: 28,
    textAlign: 'center',
  },
  appNameCare: {
    fontFamily: 'Inter-Bold',
    color: '#BE185D',
  },
  appNameSakhi: {
    fontFamily: 'Inter-Bold',
    color: '#EC4899',
  },

  // ── Card ──
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#EC4899',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  cardHeader: {
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    lineHeight: 20,
  },

  // ── Input ──
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F8',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  inputIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    color: '#1F2937',
    paddingVertical: 16,
  },

  // ── Error ──
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: '#DC2626',
  },

  // ── Send Button ──
  sendBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#EC4899',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  sendBtnDisabled: {
    opacity: 0.7,
    ...Platform.select({
      ios: { shadowOpacity: 0 },
      android: { elevation: 0 },
    }),
  },
  sendBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  sendBtnText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  sendBtnArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Divider ──
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  dividerText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#D1D5DB',
    marginHorizontal: 12,
  },

  // ── Create Account ──
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#F9A8D4',
    backgroundColor: '#FDF2F8',
    gap: 8,
  },
  createBtnText: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: '#DB2777',
  },

  // ── Terms ──
  termsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  termsText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  termsLink: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#EC4899',
  },
});
