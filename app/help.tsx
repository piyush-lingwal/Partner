/**
 * HelpAndSupportScreen — FAQ and contact options.
 *
 * Features an accordion-style FAQ section (expandable items) and
 * static contact cards for Phone, Email, and Chat.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp, Mail, Phone, MessageCircle } from 'lucide-react-native';
import { colors, spacing } from '../theme';
import { Card } from '../components';

interface FAQItem {
  question: string;
  answer: string;
}

export default function HelpAndSupportScreen() {
  const router = useRouter();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      question: 'How do I place an order?',
      answer: 'To place an order, browse through our product catalog, select the items you want, add them to your cart, and proceed to checkout. You can pay using various payment methods including credit/debit cards, UPI, or cash on delivery.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept credit/debit cards, UPI, net banking, and cash on delivery. All online payments are secure and encrypted.',
    },
    {
      question: 'How long does delivery take?',
      answer: 'Standard delivery typically takes 3-5 business days. Express delivery options are available for select locations and can deliver within 1-2 business days.',
    },
    {
      question: 'What is your return policy?',
      answer: 'We accept returns within 7 days of delivery for defective or damaged products. The product must be unused and in its original packaging. Please contact our support team to initiate a return.',
    },
    {
      question: 'How do I track my order?',
      answer: 'Once your order is shipped, you will receive a tracking number via SMS and email. You can also track your order status in the Orders section of the app.',
    },
    {
      question: 'Are the products eco-friendly?',
      answer: 'Yes, all products on CareSakhi are eco-friendly and sustainable. We partner with verified suppliers who prioritize environmental responsibility.',
    },
    {
      question: 'How do rewards work?',
      answer: 'Distributors earn rewards on every order fulfilled. Points can be redeemed for discounts, free products, or cash rewards. Check the Rewards section for more details.',
    },
    {
      question: 'Can I cancel my order?',
      answer: 'Orders can be cancelled before they are shipped. Once shipped, cancellation is not possible, but you can return the product after delivery.',
    },
  ];

  // Accordion pattern: only one FAQ can be open at a time so the list
  // stays scannable. Tapping the already-open item collapses it.
  const toggleFAQ = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.contactSection}>
            <Text style={styles.sectionTitle}>Contact Us</Text>
            <Text style={styles.sectionSubtitle}>
              Our support team is here to help you
            </Text>

            <View style={styles.contactCards}>
              <Card variant="elevated" padding="md" style={styles.contactCard}>
                <View style={styles.iconCircle}>
                  <Phone size={20} color={colors.primary[500]} />
                </View>
                <Text style={styles.contactLabel}>Phone</Text>
                <Text style={styles.contactValue}>+91 1800-123-4567</Text>
                <Text style={styles.contactTime}>Mon-Sat, 9AM-6PM</Text>
              </Card>

              <Card variant="elevated" padding="md" style={styles.contactCard}>
                <View style={styles.iconCircle}>
                  <Mail size={20} color={colors.primary[500]} />
                </View>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>support@caresakhi.com</Text>
                <Text style={styles.contactTime}>Response in 24 hours</Text>
              </Card>

              <Card variant="elevated" padding="md" style={styles.contactCard}>
                <View style={styles.iconCircle}>
                  <MessageCircle size={20} color={colors.primary[500]} />
                </View>
                <Text style={styles.contactLabel}>Live Chat</Text>
                <Text style={styles.contactValue}>Chat with us</Text>
                <Text style={styles.contactTime}>Available 24/7</Text>
              </Card>
            </View>
          </View>

          <View style={styles.faqSection}>
            <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
            <Text style={styles.sectionSubtitle}>
              Find answers to common questions
            </Text>

            <View style={styles.faqList}>
              {faqs.map((faq, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.faqItem}
                  onPress={() => toggleFAQ(index)}
                  activeOpacity={0.7}
                >
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQuestion}>{faq.question}</Text>
                    {expandedIndex === index ? (
                      <ChevronUp size={20} color={colors.text.secondary} />
                    ) : (
                      <ChevronDown size={20} color={colors.text.secondary} />
                    )}
                  </View>
                  {expandedIndex === index && (
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.additionalHelp}>
            <Text style={styles.additionalHelpTitle}>Still need help?</Text>
            <Text style={styles.additionalHelpText}>
              Our support team is always ready to assist you. Feel free to reach out through any of the contact methods above.
            </Text>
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
  contactSection: {
    marginBottom: spacing.xl * 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  contactCards: {
    gap: spacing.md,
  },
  contactCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  contactLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  contactValue: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  contactTime: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  faqSection: {
    marginBottom: spacing.xl,
  },
  faqList: {
    gap: spacing.sm,
  },
  faqItem: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.text.primary,
    marginRight: spacing.sm,
  },
  faqAnswer: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  additionalHelp: {
    backgroundColor: colors.primary[50],
    borderRadius: 8,
    padding: spacing.lg,
    alignItems: 'center',
  },
  additionalHelpTitle: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  additionalHelpText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
