/**
 * ProfileHeader — Gradient hero card showing user identity.
 *
 * Displays the user's name, partner ID, and a role icon (Store/Package)
 * on a full-width gradient background. Colors adapt based on the `role`
 * prop (pharmacy = purple, distributor = pink).
 *
 * Used at the top of the Profile screen.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Store, Package } from 'lucide-react-native';
import { colors, gradients, spacing, borderRadius } from '../theme';

interface ProfileHeaderProps {
  name: string;
  id: string;
  role: 'pharmacy' | 'distributor';
}

export function ProfileHeader({ name, id, role }: ProfileHeaderProps) {
  const isPharmacy = role === 'pharmacy';
  const roleGradient = isPharmacy ? gradients.primary : gradients.secondary;
  const roleColor = isPharmacy ? colors.primary[600] : colors.secondary[600];
  const RoleIcon = isPharmacy ? Store : Package;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={roleGradient as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <RoleIcon size={32} color={roleColor} />
          </View>
        </View>

        <View style={styles.roleContainer}>
          <Text style={styles.roleText}>
            {isPharmacy ? 'Pharmacy' : 'Distributor'}
          </Text>
        </View>

        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>

        <Text style={styles.id}>ID: {id}</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  card: {
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  iconContainer: {
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.neutral[0],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  roleContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.sm,
  },
  roleText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral[0],
    textTransform: 'capitalize',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: colors.neutral[0],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  id: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: colors.neutral[0],
    opacity: 0.85,
  },
});
