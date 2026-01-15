import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, RefreshCw } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Button, Card } from '../../components';
import { authApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';

const OTP_LENGTH = 6;

export default function OTPScreen() {
  const params = useLocalSearchParams<{
    phone: string;
    isSignup?: string;
    role?: string;
    name?: string;
    address?: string;
    gstNumber?: string;
  }>();
  const phone = params.phone || '';
  const isSignup = params.isSignup === 'true';
  const role = params.role || 'pharmacy';
  const name = params.name || '';
  const address = params.address || '';
  const gstNumber = params.gstNumber || '';

  const [otp, setOtp] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const router = useRouter();
  const { verifyOtp } = useAuth();

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      const otpArray = value.slice(0, OTP_LENGTH).split('');
      const newOtp = [...otp];
      otpArray.forEach((digit, i) => {
        if (index + i < OTP_LENGTH) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      const nextIndex = Math.min(index + otpArray.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
    } else {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      setError('');

      if (value && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== OTP_LENGTH) {
      setError('Please enter the complete OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Verify OTP with Supabase
      const result = await verifyOtp(phone, otpString);

      if (result.success) {
        // If signup, update the profile with additional info
        if (isSignup) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from('profiles').update({
              name: name,
              role: role,
              address: address,
              gst_number: gstNumber || null,
              kyc_status: role === 'distributor' ? 'pending' : null,
              coupon_code: role === 'distributor'
                ? `CARE${Math.random().toString(36).substring(2, 8).toUpperCase()}`
                : null,
            }).eq('id', user.id);
          }
        }

        // Navigate based on role
        const userRole = role as 'pharmacy' | 'distributor';
        router.replace(userRole === 'pharmacy' ? '/(pharmacy)' : '/(distributor)');
      } else {
        setError(result.error || 'Invalid OTP. Please try again.');
      }
    } catch (err: any) {
      console.error('OTP verification error:', err);
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;

    try {
      const result = await authApi.sendOTP(phone);
      if (result.success) {
        setResendTimer(30);
        setOtp(new Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
        Alert.alert('OTP Sent', 'A new OTP has been sent to your phone.');
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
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
          <Text style={styles.title}>Verify Phone</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to{'\n'}
            <Text style={styles.phoneNumber}>+91 {phone}</Text>
          </Text>

          <Card variant="elevated" padding="lg" style={styles.card}>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => (inputRefs.current[index] = ref)}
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
              title="Verify & Continue"
              onPress={handleVerify}
              loading={loading}
              disabled={!isComplete}
              fullWidth
              size="lg"
              style={styles.verifyButton}
            />

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive the code? </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendTimer > 0}
                style={styles.resendButton}
              >
                {resendTimer > 0 ? (
                  <Text style={styles.timerText}>Resend in {resendTimer}s</Text>
                ) : (
                  <View style={styles.resendAction}>
                    <RefreshCw size={14} color={colors.primary[500]} />
                    <Text style={styles.resendLink}>Resend OTP</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </Card>

          <View style={styles.hint}>
            <Text style={styles.hintText}>
              Make sure Phone auth is enabled in Supabase with Twilio
            </Text>
          </View>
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
    marginBottom: spacing.xl,
  },
  phoneNumber: {
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  card: {
    marginBottom: spacing.lg,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  otpInput: {
    width: 48,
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
  hint: {
    padding: spacing.md,
    backgroundColor: colors.warning[50],
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.warning[200],
  },
  hintText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.warning[700],
    textAlign: 'center',
  },
});
