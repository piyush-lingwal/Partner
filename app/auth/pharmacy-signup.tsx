/**
 * PharmacySignupScreen — Registration form for Pharmacy role.
 *
 * Collects:
 * - Basic info: Name, Email
 * - Business info: Shop Name, License Number (Optional)
 * - Location: Address, City, State
 *
 * On submit:
 * 1. Creates auth user (if not already existing from OTP).
 * 2. Inserts row into `users` table with `role: 'pharmacy'`.
 * 3. Redirects to Pharmacy Home.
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
  TextInput,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Store,
  Phone,
  MapPin,
  User,
  Mail,
  Building2,
  FileText,
  ArrowRight,
  Gift,
  Info,
} from 'lucide-react-native';
import { supabase } from '../../services/supabase';

// ── Custom Input Component ──
function FormInput({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  icon: Icon,
  keyboardType,
  autoCapitalize,
  maxLength,
  multiline,
  optional,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  error?: string;
  icon: any;
  keyboardType?: any;
  autoCapitalize?: any;
  maxLength?: number;
  multiline?: boolean;
  optional?: boolean;
}) {
  return (
    <View style={inputStyles.wrapper}>
      <View style={inputStyles.labelRow}>
        <Text style={inputStyles.label}>{label}</Text>
        {optional && <Text style={inputStyles.optionalTag}>Optional</Text>}
      </View>
      <View style={[inputStyles.container, error ? inputStyles.containerError : null]}>
        <View style={inputStyles.iconBg}>
          <Icon size={16} color={error ? '#EF4444' : '#EC4899'} />
        </View>
        <TextInput
          style={[inputStyles.input, multiline && { minHeight: 60, textAlignVertical: 'top' }]}
          placeholder={placeholder}
          placeholderTextColor="#D1D5DB"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          multiline={multiline}
        />
      </View>
      {error ? <Text style={inputStyles.error}>{error}</Text> : null}
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  label: { fontSize: 13, fontFamily: 'Inter-SemiBold', color: '#374151' },
  optionalTag: {
    fontSize: 10, fontFamily: 'Inter-Medium', color: '#EC4899',
    backgroundColor: '#FDF2F8', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
  },
  container: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FAFAFA', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#F3F4F6', paddingHorizontal: 12,
  },
  containerError: { borderColor: '#FECACA', backgroundColor: '#FEF2F2' },
  iconBg: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  input: {
    flex: 1, fontSize: 14, fontFamily: 'Inter-Medium', color: '#1F2937', paddingVertical: 14,
  },
  error: { fontSize: 12, fontFamily: 'Inter-Medium', color: '#EF4444', marginTop: 4, marginLeft: 4 },
});

// ── Main Screen ──
export default function PharmacySignupScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    pharmacyName: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    licenseNumber: '',
    distributorCode: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  // Clears the field-level error on edit so the user sees instant feedback
  const update = (key: string, value: string) => {
    setFormData((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: '' }));
  };

  const validateForm = () => {
    const e: Record<string, string> = {};
    if (!formData.pharmacyName.trim()) e.pharmacyName = 'Pharmacy name is required';
    if (!formData.ownerName.trim()) e.ownerName = 'Owner name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Invalid email format';
    if (!formData.phone || formData.phone.length !== 10) e.phone = 'Valid 10-digit phone required';
    if (!formData.address.trim()) e.address = 'Address is required';
    if (!formData.city.trim()) e.city = 'City is required';
    if (!formData.state.trim()) e.state = 'State is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      const emailLower = formData.email.toLowerCase().trim();

      // Check for existing accounts BEFORE sending OTP to avoid confusion
      const { data: checkResult, error: checkError } = await supabase
        .rpc('check_existing_user', { p_email: emailLower, p_phone: formData.phone });

      if (checkError) {
        console.error('Duplicate check error:', checkError);
        setErrors({ email: 'Unable to verify email. Please try again.' });
        setLoading(false);
        return;
      }
      if (checkResult) {
        if (checkResult.email_exists) {
          setErrors({ email: 'This email is already registered. Please login.' });
          setLoading(false);
          return;
        }
        if (checkResult.phone_exists) {
          setErrors({ phone: 'This phone is already registered.' });
          setLoading(false);
          return;
        }
      }

      // shouldCreateUser:true creates the auth user on OTP send;
      // the DB trigger will initialize the profile row with role metadata
      const { error } = await supabase.auth.signInWithOtp({
        email: emailLower,
        options: {
          shouldCreateUser: true,
          data: { name: formData.ownerName, role: 'pharmacy', phone: formData.phone },
        },
      });

      if (error) {
        setErrors({ email: error.message });
      } else {
        // Forward all form data to OTP screen as params; after verification,
        // OTP screen will persist these into the profiles table
        router.push({
          pathname: '/auth/otp',
          params: {
            email: emailLower,
            role: 'pharmacy',
            name: formData.ownerName,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            shopName: formData.pharmacyName,
            licenseNumber: formData.licenseNumber,
            referralCode: formData.distributorCode,
          },
        });
      }
    } catch (err: any) {
      setErrors({ email: err.message || 'Failed to send OTP' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFFFFF', '#FDF2F8', '#FCE7F3'] as const}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* Back — sticky above scroll */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={22} color="#BE185D" />
          </TouchableOpacity>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            {/* Header */}
            <Animated.View style={[styles.header, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
              <View style={styles.headerIconBg}>
                <Store size={24} color="#DB2777" />
              </View>
              <Text style={styles.title}>Pharmacy Registration</Text>
              <Text style={styles.subtitle}>Create your account to start ordering</Text>
            </Animated.View>

            {/* Step Indicator */}
            <View style={styles.stepBar}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={styles.stepLine} />
              <View style={styles.stepDot} />
              <View style={styles.stepLineInactive} />
              <View style={styles.stepDot} />
            </View>

            {/* Form Card */}
            <Animated.View style={[styles.formCard, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
              {/* Section: Business Details */}
              <Text style={styles.sectionTitle}>Business Details</Text>

              <FormInput
                label="Pharmacy Name" placeholder="Enter pharmacy name"
                value={formData.pharmacyName} onChangeText={(t) => update('pharmacyName', t)}
                error={errors.pharmacyName} icon={Store}
              />
              <FormInput
                label="Owner Name" placeholder="Enter owner name"
                value={formData.ownerName} onChangeText={(t) => update('ownerName', t)}
                error={errors.ownerName} icon={User}
              />
              <FormInput
                label="Email Address" placeholder="Enter email address"
                value={formData.email} onChangeText={(t) => update('email', t.toLowerCase())}
                error={errors.email} icon={Mail} keyboardType="email-address" autoCapitalize="none"
              />
              <FormInput
                label="Phone Number" placeholder="Enter 10-digit number"
                value={formData.phone}
                onChangeText={(t) => update('phone', t.replace(/[^0-9]/g, '').slice(0, 10))}
                error={errors.phone} icon={Phone} keyboardType="phone-pad" maxLength={10}
              />

              {/* Divider */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionTitle}>Location</Text>

              <FormInput
                label="Address" placeholder="Enter pharmacy address"
                value={formData.address} onChangeText={(t) => update('address', t)}
                error={errors.address} icon={MapPin} multiline
              />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <FormInput
                    label="City" placeholder="City"
                    value={formData.city} onChangeText={(t) => update('city', t)}
                    error={errors.city} icon={Building2}
                  />
                </View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}>
                  <FormInput
                    label="State" placeholder="State"
                    value={formData.state} onChangeText={(t) => update('state', t)}
                    error={errors.state} icon={MapPin}
                  />
                </View>
              </View>

              {/* Optional Section */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionTitle}>Additional Info</Text>

              <FormInput
                label="License Number" placeholder="e.g. DL-20-1234567"
                value={formData.licenseNumber}
                onChangeText={(t) => update('licenseNumber', t.toUpperCase())}
                icon={FileText} optional
              />
              <FormInput
                label="Distributor Coupon Code" placeholder="e.g. ABCD1234"
                value={formData.distributorCode}
                onChangeText={(t) => update('distributorCode', t.toUpperCase())}
                icon={Gift} optional maxLength={8}
              />

              {/* Info Tip */}
              <View style={styles.infoTip}>
                <Info size={14} color="#EC4899" />
                <Text style={styles.infoTipText}>
                  Have a coupon code? Enter it to link with a distributor and get exclusive benefits!
                </Text>
              </View>

              {/* Submit */}
              <TouchableOpacity
                style={[styles.submitBtn, loading && { opacity: 0.6 }]}
                onPress={handleSignup}
                disabled={loading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#DB2777', '#EC4899'] as const}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitGradient}
                >
                  <Text style={styles.submitText}>
                    {loading ? 'Sending OTP...' : 'Send Verification Code'}
                  </Text>
                  {!loading && (
                    <View style={styles.submitArrow}>
                      <ArrowRight size={16} color="#DB2777" />
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/auth/login')}>
                <Text style={styles.footerLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scrollContent: {
    flexGrow: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 32,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    marginBottom: 16, marginLeft: 24, marginTop: 12,
    ...Platform.select({
      ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  header: { alignItems: 'center', marginBottom: 20 },
  headerIconBg: {
    width: 56, height: 56, borderRadius: 18,
    backgroundColor: '#FCE7F3', alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 24, fontFamily: 'Inter-Bold', color: '#1F2937', marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: 'Inter-Regular', color: '#9CA3AF' },

  // Step bar
  stepBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginBottom: 24, gap: 6,
  },
  stepDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5E7EB',
  },
  stepDotActive: { backgroundColor: '#EC4899', width: 24, borderRadius: 4 },
  stepLine: { width: 24, height: 2, backgroundColor: '#EC4899', borderRadius: 1 },
  stepLineInactive: { width: 24, height: 2, backgroundColor: '#E5E7EB', borderRadius: 1 },

  // Form card
  formCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20,
    ...Platform.select({
      ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 16 },
      android: { elevation: 4 },
    }),
  },
  sectionTitle: {
    fontSize: 13, fontFamily: 'Inter-Bold', color: '#BE185D',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14,
  },
  sectionDivider: {
    height: 1, backgroundColor: '#F3F4F6', marginVertical: 18,
  },
  row: { flexDirection: 'row' },

  // Info tip
  infoTip: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#FDF2F8', borderRadius: 12, padding: 12, gap: 8, marginBottom: 18,
  },
  infoTipText: {
    flex: 1, fontSize: 12, fontFamily: 'Inter-Regular', color: '#9CA3AF', lineHeight: 18,
  },

  // Submit
  submitBtn: {
    borderRadius: 14, overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
      android: { elevation: 6 },
    }),
  },
  submitGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, paddingHorizontal: 20,
  },
  submitText: {
    fontSize: 16, fontFamily: 'Inter-Bold', color: '#FFFFFF', flex: 1, textAlign: 'center',
  },
  submitArrow: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
  },

  // Footer
  footer: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
  },
  footerText: { fontSize: 14, fontFamily: 'Inter-Regular', color: '#9CA3AF' },
  footerLink: { fontSize: 14, fontFamily: 'Inter-SemiBold', color: '#EC4899' },
});
