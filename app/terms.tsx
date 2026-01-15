import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { colors, spacing } from '../theme';

export default function TermsAndConditionsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.updateDate}>Last Updated: January 12, 2026</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Agreement to Terms</Text>
            <Text style={styles.paragraph}>
              By accessing and using CareSakhi, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our platform.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account Registration</Text>
            <Text style={styles.paragraph}>
              To access certain features, you must register for an account. You agree to:
            </Text>
            <Text style={styles.bulletPoint}>• Provide accurate and complete information</Text>
            <Text style={styles.bulletPoint}>• Maintain the security of your account credentials</Text>
            <Text style={styles.bulletPoint}>• Notify us immediately of unauthorized access</Text>
            <Text style={styles.bulletPoint}>• Be responsible for all activities under your account</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Platform Usage</Text>
            <Text style={styles.paragraph}>
              You agree to use CareSakhi only for lawful purposes and in accordance with these terms. You must not:
            </Text>
            <Text style={styles.bulletPoint}>• Violate any applicable laws or regulations</Text>
            <Text style={styles.bulletPoint}>• Infringe upon the rights of others</Text>
            <Text style={styles.bulletPoint}>• Transmit harmful or malicious code</Text>
            <Text style={styles.bulletPoint}>• Attempt to gain unauthorized access</Text>
            <Text style={styles.bulletPoint}>• Interfere with platform operations</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Orders and Payments</Text>
            <Text style={styles.paragraph}>
              When placing an order through CareSakhi:
            </Text>
            <Text style={styles.bulletPoint}>• All orders are subject to acceptance and availability</Text>
            <Text style={styles.bulletPoint}>• Prices are subject to change without notice</Text>
            <Text style={styles.bulletPoint}>• Payment must be made in full before order processing</Text>
            <Text style={styles.bulletPoint}>• You are responsible for providing accurate delivery information</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery and Returns</Text>
            <Text style={styles.paragraph}>
              We strive to deliver orders promptly. However:
            </Text>
            <Text style={styles.bulletPoint}>• Delivery times are estimates and not guaranteed</Text>
            <Text style={styles.bulletPoint}>• Risk of loss passes to you upon delivery</Text>
            <Text style={styles.bulletPoint}>• Returns are accepted within 7 days for defective products</Text>
            <Text style={styles.bulletPoint}>• Refunds will be processed according to our return policy</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Intellectual Property</Text>
            <Text style={styles.paragraph}>
              All content on CareSakhi, including text, graphics, logos, and software, is our property or licensed to us. You may not:
            </Text>
            <Text style={styles.bulletPoint}>• Copy or reproduce platform content without permission</Text>
            <Text style={styles.bulletPoint}>• Use our trademarks or branding without authorization</Text>
            <Text style={styles.bulletPoint}>• Modify or create derivative works</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Limitation of Liability</Text>
            <Text style={styles.paragraph}>
              To the fullest extent permitted by law, CareSakhi shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the platform.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Disclaimer of Warranties</Text>
            <Text style={styles.paragraph}>
              The platform is provided "as is" without warranties of any kind, either express or implied. We do not guarantee that the platform will be uninterrupted, secure, or error-free.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Indemnification</Text>
            <Text style={styles.paragraph}>
              You agree to indemnify and hold CareSakhi harmless from any claims, losses, or damages arising from your violation of these terms or your use of the platform.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Termination</Text>
            <Text style={styles.paragraph}>
              We reserve the right to suspend or terminate your account at our discretion if you violate these terms or engage in conduct we deem inappropriate or harmful.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Governing Law</Text>
            <Text style={styles.paragraph}>
              These terms are governed by the laws of India. Any disputes shall be resolved in the courts located in New Delhi, India.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Changes to Terms</Text>
            <Text style={styles.paragraph}>
              We may modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <Text style={styles.paragraph}>
              For questions about these Terms and Conditions, please contact us:
            </Text>
            <Text style={styles.contactText}>Email: legal@caresakhi.com</Text>
            <Text style={styles.contactText}>Phone: +91 1800-123-4567</Text>
          </View>
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl * 2,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  updateDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  paragraph: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  bulletPoint: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 22,
    marginLeft: spacing.md,
    marginBottom: spacing.xs,
  },
  contactText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.primary[500],
    lineHeight: 22,
  },
});
