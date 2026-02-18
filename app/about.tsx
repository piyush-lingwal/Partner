/**
 * AboutUsScreen — Static informational page.
 *
 * rRenders company mission, values, and impact stats.
 * Purely presentational with no interactive logic beyond navigation.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Target, Heart, Users, Award } from 'lucide-react-native';
import { colors, spacing } from '../theme';
import { Card } from '../components';

export default function AboutUsScreen() {
  const router = useRouter();

  const values = [
    {
      icon: <Target size={24} color={colors.primary[500]} />,
      title: 'Our Mission',
      description: 'To empower women with access to sustainable menstrual products',
    },
    {
      icon: <Heart size={24} color={colors.primary[500]} />,
      title: 'Sustainability',
      description: 'Committed to eco-friendly products that protect our planet',
    },
    {
      icon: <Users size={24} color={colors.primary[500]} />,
      title: 'Community',
      description: 'Building a network of women supporting women',
    },
    {
      icon: <Award size={24} color={colors.primary[500]} />,
      title: 'Quality',
      description: 'Only verified suppliers with highest quality standards',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About Us</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.logoSection}>
            <LinearGradient
              colors={['#10B981', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logo}
            >
              <Text style={styles.logoText}>CS</Text>
            </LinearGradient>
            <Text style={styles.brandName}>CareSakhi</Text>
            <Text style={styles.tagline}>Empowering Women Through Healthcare</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Who We Are</Text>
            <Text style={styles.paragraph}>
              CareSakhi is a pioneering platform dedicated to empowering women through access to sustainable menstrual healthcare products. We connect pharmacies and distributors across India to create a seamless supply chain for eco-friendly menstrual products.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Our Story</Text>
            <Text style={styles.paragraph}>
              Founded with a vision to make sustainable menstrual products accessible to every woman in India, CareSakhi emerged from recognizing the environmental impact of traditional menstrual products and the need for affordable, eco-friendly alternatives.
            </Text>
            <Text style={styles.paragraph}>
              We work directly with local distributors and pharmacies to ensure that reusable menstrual products reach women in both urban and rural areas, promoting health, hygiene, and environmental sustainability.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Our Values</Text>
            <View style={styles.valuesGrid}>
              {values.map((value, index) => (
                <Card key={index} variant="elevated" padding="md" style={styles.valueCard}>
                  <View style={styles.valueIcon}>{value.icon}</View>
                  <Text style={styles.valueTitle}>{value.title}</Text>
                  <Text style={styles.valueDescription}>{value.description}</Text>
                </Card>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Our Impact</Text>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>50,000+</Text>
                <Text style={styles.statLabel}>Women Served</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>500+</Text>
                <Text style={styles.statLabel}>Partner Pharmacies</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>100+</Text>
                <Text style={styles.statLabel}>Distributors</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>15+</Text>
                <Text style={styles.statLabel}>Cities Covered</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Why Choose Us</Text>
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>100% eco-friendly and sustainable products</Text>
              </View>
              <View style={styles.benefitItem}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>Verified and trusted suppliers</Text>
              </View>
              <View style={styles.benefitItem}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>Fast and reliable delivery</Text>
              </View>
              <View style={styles.benefitItem}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>Competitive pricing</Text>
              </View>
              <View style={styles.benefitItem}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>Rewards and incentives for distributors</Text>
              </View>
              <View style={styles.benefitItem}>
                <View style={styles.benefitDot} />
                <Text style={styles.benefitText}>Dedicated customer support</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Join Our Mission</Text>
            <Text style={styles.paragraph}>
              Whether you're a pharmacy looking to offer sustainable products or a distributor wanting to make a difference, CareSakhi welcomes you to be part of the change. Together, we can create a healthier and more sustainable future for all women.
            </Text>
          </View>

          <View style={styles.contactSection}>
            <Text style={styles.contactTitle}>Get in Touch</Text>
            <Text style={styles.contactText}>Email: contact@caresakhi.com</Text>
            <Text style={styles.contactText}>Phone: +91 1800-123-4567</Text>
            <Text style={styles.contactText}>Address: New Delhi, India</Text>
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
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.xl * 2,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  logoText: {
    fontSize: 48,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  brandName: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.xl * 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  paragraph: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  valuesGrid: {
    gap: spacing.md,
  },
  valueCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  valueIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  valueTitle: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  valueDescription: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.primary[50],
    borderRadius: 8,
    padding: spacing.lg,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.primary[500],
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  benefitsList: {
    gap: spacing.md,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary[500],
    marginRight: spacing.sm,
  },
  benefitText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 22,
  },
  contactSection: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.lg,
  },
  contactTitle: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  contactText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 22,
  },
});
