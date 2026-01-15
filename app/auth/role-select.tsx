import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Store, Package, ArrowRight, ChevronLeft } from 'lucide-react-native';
import { colors, spacing, borderRadius, gradients } from '../../theme';
import { Card } from '../../components';

export default function RoleSelectScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Choose Your Role</Text>
          <Text style={styles.subtitle}>
            Select how you'll be using CareSakhi
          </Text>
        </View>

        <View style={styles.rolesContainer}>
          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => router.push('/auth/pharmacy-signup')}
            activeOpacity={0.7}
          >
            <Card variant="elevated" padding="lg" style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary[50] }]}>
                <Store size={40} color={colors.primary[600]} />
              </View>
              <Text style={styles.roleTitle}>Pharmacy</Text>
              <Text style={styles.roleDescription}>
                Order medicines and healthcare products from trusted distributors
              </Text>
              <View style={styles.featuresList}>
                <View style={styles.featureItem}>
                  <View style={styles.dot} />
                  <Text style={styles.featureText}>Easy product ordering</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={styles.dot} />
                  <Text style={styles.featureText}>Track order status</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={styles.dot} />
                  <Text style={styles.featureText}>Manage inventory</Text>
                </View>
              </View>
              <View style={styles.selectButton}>
                <Text style={styles.selectButtonText}>Select Pharmacy</Text>
                <ArrowRight size={18} color={colors.primary[600]} />
              </View>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => router.push('/auth/distributor-signup')}
            activeOpacity={0.7}
          >
            <Card variant="elevated" padding="lg" style={styles.card}>
              <View style={[styles.iconContainer, { backgroundColor: colors.secondary[50] }]}>
                <Package size={40} color={colors.secondary[600]} />
              </View>
              <Text style={styles.roleTitle}>Distributor</Text>
              <Text style={styles.roleDescription}>
                Manage your product catalog and fulfill pharmacy orders efficiently
              </Text>
              <View style={styles.featuresList}>
                <View style={styles.featureItem}>
                  <View style={styles.dot} />
                  <Text style={styles.featureText}>Manage product stock</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={styles.dot} />
                  <Text style={styles.featureText}>Process orders</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={styles.dot} />
                  <Text style={styles.featureText}>Earn rewards</Text>
                </View>
              </View>
              <View style={styles.selectButton}>
                <Text style={styles.selectButtonText}>Select Distributor</Text>
                <ArrowRight size={18} color={colors.primary[600]} />
              </View>
            </Card>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  rolesContainer: {
    gap: spacing.lg,
  },
  roleCard: {
    marginBottom: spacing.md,
  },
  card: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  roleTitle: {
    fontSize: 22,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  roleDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  featuresList: {
    alignSelf: 'stretch',
    marginBottom: spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary[500],
    marginRight: spacing.sm,
  },
  featureText: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  selectButtonText: {
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary[600],
  },
});
