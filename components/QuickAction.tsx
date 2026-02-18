/**
 * QuickAction / QuickActionsGrid — Dashboard shortcut buttons.
 *
 * `QuickAction` is a single tappable tile with an icon, label, and optional
 * badge count (caps at "9+"). Triggers haptic feedback on press. Variants
 * (default, primary, success, warning) control the background tint.
 *
 * `QuickActionsGrid` wraps children in a horizontal flex-wrap row — used
 * on the home screen for the shortcut grid.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, borderRadius, shadows } from '../theme';

interface QuickActionProps {
    icon: React.ReactNode;
    label: string;
    onPress: () => void;
    variant?: 'default' | 'primary' | 'success' | 'warning';
    badge?: number;
    disabled?: boolean;
}

const variantStyles = {
    default: {
        bg: colors.neutral[50],
        iconBg: colors.neutral[100],
        text: colors.text.primary,
    },
    primary: {
        bg: colors.primary[50],
        iconBg: colors.primary[100],
        text: colors.primary[700],
    },
    success: {
        bg: '#ECFDF5',
        iconBg: '#D1FAE5',
        text: '#065F46',
    },
    warning: {
        bg: colors.warning[50],
        iconBg: colors.warning[100],
        text: colors.warning[700],
    },
};

export function QuickAction({
    icon,
    label,
    onPress,
    variant = 'default',
    badge,
    disabled = false,
}: QuickActionProps) {
    const style = variantStyles[variant];

    const handlePress = () => {
        if (!disabled) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onPress();
        }
    };

    return (
        <TouchableOpacity
            style={[
                styles.container,
                { backgroundColor: style.bg },
                disabled && styles.disabled,
            ]}
            onPress={handlePress}
            activeOpacity={0.7}
            disabled={disabled}
        >
            <View style={[styles.iconContainer, { backgroundColor: style.iconBg }]}>
                {icon}
                {badge !== undefined && badge > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
                    </View>
                )}
            </View>
            <Text style={[styles.label, { color: style.text }]} numberOfLines={1}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

interface QuickActionsGridProps {
    children: React.ReactNode;
}

export function QuickActionsGrid({ children }: QuickActionsGridProps) {
    return <View style={styles.grid}>{children}</View>;
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        minWidth: 80,
        ...shadows.sm,
    },
    disabled: {
        opacity: 0.5,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.sm,
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: colors.error[500],
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.neutral[0],
    },
    badgeText: {
        fontSize: 10,
        fontFamily: 'Inter-Bold',
        color: colors.neutral[0],
    },
    label: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        textAlign: 'center',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.lg,
    },
});
