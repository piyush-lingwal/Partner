/**
 * OTPScreen — 6-digit code verification.
 *
 * Receives `phone` and `mode` (login/signup) from search params.
 * 1. User enters 6-digit OTP.
 * 2. `auth.verifyOtp` is called.
 * 3. On success:
 *    - If `mode=signup`: navigates to role selection or specific signup form.
 *    - If `mode=login`:
 *      - Checks if profile exists in DB.
 *      - If yes → routes to relevant home (Pharmacy/Distributor).
 *      - If no → treats as fresh signup (fallback).
 *
 * Includes a 30s countdown timer for "Resend OTP".
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, RefreshCw, Mail } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Button, Card } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { supabase } from '../../services/supabase';
import { logger } from '../../utils/logger';

const OTP_LENGTH = 6;

export default function OTPScreen() {
  const params = useLocalSearchParams<{
    email: string;
    role?: string;
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    shopName?: string;
    licenseNumber?: string;
    referralCode?: string;
  }>();
  const email = params.email || '';
  const role = params.role; // For signup flow
  const name = params.name;
  const phone = params.phone;
  const address = params.address;
  const state = params.state;
  const shopName = params.shopName;
  const licenseNumber = params.licenseNumber;
  const referralCode = params.referralCode;

  const [otp, setOtp] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const router = useRouter();
  const { showToast } = useToast();
  const { t } = useLanguage();

  // Countdown timer for resend button. Recursively schedules a 1s timeout.
  // Each tick decrements the counter; when it reaches 0, the effect stops
  // re-scheduling and the "Resend" button becomes active.
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Handles both single-digit entry and multi-digit paste.
  // When pasting (value.length > 1), distributes characters across inputs.
  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      // Paste: spread digits starting from the focused input
      const otpArray = value.slice(0, OTP_LENGTH).split('');
      const newOtp = [...otp];
      otpArray.forEach((digit, i) => {
        if (index + i < OTP_LENGTH) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      // Focus the next empty box or the last one
      const nextIndex = Math.min(index + otpArray.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
    } else {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      setError('');

      // Auto-advance focus to the next input on digit entry
      if (value && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  // On backspace in an empty input, move focus back to the previous input
  // so the user can quickly correct mistakes without tapping
  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const { refreshProfile, signalRegistrationInProgress, signalRegistrationComplete } = useAuth();

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== OTP_LENGTH) {
      setError('Please enter the complete verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // If this is a registration flow (has role & name), signal to AuthContext
      // so that onAuthStateChange(SIGNED_IN) does NOT auto-fetch stale profile data
      if (role && name) {
        signalRegistrationInProgress();
      }

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otpString,
        type: 'email',
      });

      if (error) {
        setError(error.message);
        showToast(error.message, 'error');
      } else if (data.user) {
        // ── SIGNUP FLOW: Create profile AFTER OTP verification ──
        // Profile is NOT created by any DB trigger — it's created here,
        // ONLY after the user has verified their email via OTP.
        if (role && name) {
          // Generate partner_id and coupon_code client-side
          const userRole = role || 'pharmacy';
          const randomHex = (len: number) => {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let result = '';
            for (let i = 0; i < len; i++) {
              result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
          };
          const partnerPrefix = userRole === 'distributor' ? 'D' : 'P';
          const partnerId = partnerPrefix + randomHex(8);
          const couponCode = randomHex(8);

          // Build the full profile data
          const profileData: any = {
            id: data.user.id,
            name: name,
            email: email,
            phone: phone || null,
            role: userRole,
            partner_id: partnerId,
            coupon_code: couponCode,
            kyc_status: userRole === 'distributor' ? 'pending' : null,
          };

          // Add address, city, and state if provided
          if (address) profileData.address = address;
          if (params.city) profileData.city = params.city;
          if (state) profileData.state = state;

          // Add role-specific fields
          if (role === 'pharmacy') {
            if (shopName) profileData.shop_name = shopName;
            if (licenseNumber) profileData.license_number = licenseNumber;
          } else if (role === 'distributor') {
            if (licenseNumber) profileData.license_number = licenseNumber;
          }

          // INSERT the profile — this is the ONLY place profiles are created
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert(profileData, { onConflict: 'id' });

          if (profileError) {
            logger.error('Profile creation error:', profileError);
            showToast('Profile creation failed. Please contact support.', 'error');
            signalRegistrationComplete();
            setLoading(false);
            return;
          }

          logger.info(`Profile created for ${userRole}: ${partnerId}`);

          // If pharmacy provided a referral code, try to link to distributor
          if (role === 'pharmacy' && referralCode && referralCode.trim()) {
            logger.info(`Attempting to link pharmacy to distributor with Coupon Code: ${referralCode}`);

            // Find distributor by coupon_code (normalized uppercase match)
            const { data: distributor, error: distError } = await supabase
              .from('profiles')
              .select('id, coupon_code, partner_id, name')
              .eq('coupon_code', referralCode.trim().toUpperCase())
              .eq('role', 'distributor')
              .maybeSingle();

            if (distError) {
              logger.error('Error finding distributor', distError);
            } else if (distributor) {
              logger.info(`Found distributor: ${distributor.name}, Coupon: ${distributor.coupon_code}`);

              // Link pharmacy to distributor
              const { error: linkError } = await supabase
                .from('profiles')
                .update({ linked_distributor_id: distributor.id })
                .eq('id', data.user.id);

              if (linkError) {
                logger.error('Error linking to distributor', linkError);
              } else {
                logger.info('Successfully linked pharmacy to distributor!');

                // Create link record
                await supabase
                  .from('pharmacy_distributor_links')
                  .insert({
                    pharmacy_id: data.user.id,
                    distributor_id: distributor.id,
                    status: 'active',
                  });

                // Check for duplicate — only award coins on first-ever link between this pair
                const { count } = await supabase
                  .from('pharmacy_distributor_links')
                  .select('*', { count: 'exact', head: true })
                  .eq('pharmacy_id', data.user.id)
                  .eq('distributor_id', distributor.id);

                if ((count ?? 0) <= 1) {
                  // Award 50 eco coins to the referring distributor (first-time link only)
                  await supabase.rpc('add_eco_coins', {
                    p_user_id: distributor.id,
                    p_amount: 50,
                    p_description: `Referral reward: pharmacy ${name} joined using your code`,
                    p_order_id: null,
                  });
                  logger.info('Awarded 50 eco coins to distributor for pharmacy referral');
                } else {
                  logger.info('Skipped EcoCoin award — duplicate link detected');
                }
              }
            } else {
              logger.info(`No distributor found with Coupon Code: ${referralCode}`);
            }
          }

          // If distributor provided a referral code, link to referring distributor
          if (role === 'distributor' && referralCode && referralCode.trim()) {
            logger.info(`Attempting to find referring distributor with Coupon Code: ${referralCode}`);

            const { data: referrer, error: refError } = await supabase
              .from('profiles')
              .select('id, name, coupon_code')
              .eq('coupon_code', referralCode.trim().toUpperCase())
              .eq('role', 'distributor')
              .maybeSingle();

            if (refError) {
              logger.error('Error finding referring distributor', refError);
            } else if (referrer) {
              logger.info(`Found referring distributor: ${referrer.name}`);

              // Set referred_by on the new distributor's profile
              await supabase
                .from('profiles')
                .update({ referred_by: referrer.id })
                .eq('id', data.user.id);

              // Award 50 eco coins to the referring distributor
              await supabase.rpc('add_eco_coins', {
                p_user_id: referrer.id,
                p_amount: 50,
                p_description: `Referral reward: distributor ${name} joined using your code`,
                p_order_id: null,
              });
              logger.info('Awarded 50 eco coins to referring distributor');
            } else {
              logger.info(`No distributor found with Coupon Code: ${referralCode}`);
            }
          }

          // Refresh the profile in AuthContext to get all fields
          // Pass user ID directly since React session state may not be updated yet
          await refreshProfile(data.user.id);

          // Now allow normal profile fetches from onAuthStateChange again
          signalRegistrationComplete();
        } else {
          // Login flow (not registration) — onAuthStateChange handles profile fetch
        }

        showToast('Verification successful!', 'success');

        // Navigate to the app - index.tsx will handle role-based routing
        setTimeout(() => {
          router.replace('/');
        }, 500); // Small delay to show success toast
      }
    } catch (err: any) {
      // Ensure registration flag is cleared even on error
      signalRegistrationComplete();
      logger.error('OTP verification error:', err);
      setError(err.message || 'Verification failed. Please try again.');
      showToast(err.message || 'Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
        },
      });

      if (error) {
        setError(error.message);
        showToast(error.message, 'error');
      } else {
        setResendTimer(30);
        setOtp(new Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
        showToast('Verification code resent!', 'success');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
      showToast(err.message || 'Failed to resend code', 'error');
    }
  };

  const otpValue = otp.join('');
  const isComplete = otpValue.length === OTP_LENGTH;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{t('auth', 'verifyOTP')}</Text>
          <Text style={styles.subtitle}>
            {t('auth', 'enterOTP')}{'\n'}
            <Text style={styles.emailText}>{email}</Text>
          </Text>

          <Card variant="elevated" padding="lg" style={styles.card}>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { inputRefs.current[index] = ref; }}
                  style={[
                    styles.otpInput,
                    digit && styles.otpInputFilled,
                    error && styles.otpInputError,
                  ]}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value.replace(/[^0-9]/g, ''), index)}
                  onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                  keyboardType="number-pad"
                  maxLength={OTP_LENGTH}
                  selectTextOnFocus
                />
              ))}
            </View>

            {error && <Text style={styles.error}>{error}</Text>}

            <Button
              title={t('auth', 'verifyCode')}
              onPress={handleVerify}
              loading={loading}
              disabled={!isComplete}
              fullWidth
              size="lg"
              style={styles.verifyButton}
            />

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>{t('auth', 'didntReceive')} </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendTimer > 0}
                style={styles.resendButton}
              >
                {resendTimer > 0 ? (
                  <Text style={styles.timerText}>{t('auth', 'resendIn')} {resendTimer}{t('auth', 'seconds')}</Text>
                ) : (
                  <View style={styles.resendAction}>
                    <RefreshCw size={14} color={colors.primary[500]} />
                    <Text style={styles.resendLink}>{t('auth', 'resendCode')}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </Card>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[0],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  emailText: {
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  card: {
    marginBottom: spacing.lg,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: spacing.lg,
  },
  otpInput: {
    width: 44,
    height: 56,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    backgroundColor: colors.neutral[50],
    textAlign: 'center',
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
  },
  otpInputFilled: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50],
  },
  otpInputError: {
    borderColor: colors.error[500],
    backgroundColor: colors.error[50],
  },
  error: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.error[500],
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  verifyButton: {
    marginBottom: spacing.lg,
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  resendButton: {},
  timerText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
  },
  resendAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resendLink: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[500],
  },
});
