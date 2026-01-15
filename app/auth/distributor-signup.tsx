import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Package, Phone, MapPin, User, Building2 } from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Button, Input, Card } from '../../components';
import { authApi } from '../../services/api';

export default function DistributorSignupScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    phone: '',
    address: '',
    gstNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.businessName.trim()) {
      newErrors.businessName = 'Business name is required';
    }
    if (!formData.ownerName.trim()) {
      newErrors.ownerName = 'Owner name is required';
    }
    if (!formData.phone || formData.phone.length !== 10) {
      newErrors.phone = 'Valid 10-digit phone number is required';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = await authApi.sendOTP(formData.phone);
      if (result.success) {
        router.push({
          pathname: '/auth/otp',
          params: {
            phone: formData.phone,
            isSignup: 'true',
            role: 'distributor',
            name: formData.businessName,
            address: formData.address,
            gstNumber: formData.gstNumber,
          }
        });
      } else {
        setErrors({ phone: result.message });
      }
    } catch (err: any) {
      setErrors({ phone: err.message || 'Failed to send OTP' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ChevronLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={[styles.roleIcon, { backgroundColor: colors.secondary[50] }]}>
              <Package size={32} color={colors.secondary[600]} />
            </View>
            <Text style={styles.title}>Distributor Registration</Text>
            <Text style={styles.subtitle}>
              Create your distributor account to start selling
            </Text>
          </View>

          <Card variant="elevated" padding="lg" style={styles.formCard}>
            <Input
              label="Business Name"
              placeholder="Enter business name"
              value={formData.businessName}
              onChangeText={(text) => {
                setFormData({ ...formData, businessName: text });
                setErrors({ ...errors, businessName: '' });
              }}
              error={errors.businessName}
              leftIcon={<Building2 size={20} color={colors.neutral[400]} />}
              containerStyle={styles.input}
            />

            <Input
              label="Owner Name"
              placeholder="Enter owner name"
              value={formData.ownerName}
              onChangeText={(text) => {
                setFormData({ ...formData, ownerName: text });
                setErrors({ ...errors, ownerName: '' });
              }}
              error={errors.ownerName}
              leftIcon={<User size={20} color={colors.neutral[400]} />}
              containerStyle={styles.input}
            />

            <Input
              label="Phone Number"
              placeholder="Enter 10-digit number"
              value={formData.phone}
              onChangeText={(text) => {
                const cleaned = text.replace(/[^0-9]/g, '').slice(0, 10);
                setFormData({ ...formData, phone: cleaned });
                setErrors({ ...errors, phone: '' });
              }}
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.phone}
              leftIcon={<Phone size={20} color={colors.neutral[400]} />}
              containerStyle={styles.input}
            />

            <Input
              label="Business Address"
              placeholder="Enter business address"
              value={formData.address}
              onChangeText={(text) => {
                setFormData({ ...formData, address: text });
                setErrors({ ...errors, address: '' });
              }}
              error={errors.address}
              leftIcon={<MapPin size={20} color={colors.neutral[400]} />}
              multiline
              numberOfLines={2}
              containerStyle={styles.input}
            />

            <View style={styles.divider} />

            <Text style={styles.optionalLabel}>Optional</Text>
            <Input
              label="GST Number"
              placeholder="Enter GST number (optional)"
              value={formData.gstNumber}
              onChangeText={(text) => {
                setFormData({ ...formData, gstNumber: text.toUpperCase() });
              }}
              containerStyle={styles.input}
            />
            <Text style={styles.helpText}>
              Adding your GST number helps build trust with pharmacies
            </Text>

            <Button
              title="Send OTP"
              onPress={handleSignup}
              loading={loading}
              fullWidth
              size="lg"
              style={styles.submitButton}
            />
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.footerLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral[0],
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  roleIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  formCard: {
    marginBottom: spacing.lg,
  },
  input: {
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.lg,
  },
  optionalLabel: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  helpText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginBottom: spacing.lg,
    lineHeight: 18,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  footerLink: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[600],
  },
});
