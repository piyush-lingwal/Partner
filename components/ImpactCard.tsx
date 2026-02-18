/**
 * ImpactCard — Environmental impact metrics dashboard.
 *
 * Displays a 2×2 grid of sustainability stats (plastic saved, CO₂ reduced,
 * trees saved, water saved) on a dark emerald gradient background. Supports
 * a `compact` mode with tighter spacing for dashboard use, and a `period`
 * label (weekly/monthly/yearly/all-time).
 *
 * Data is currently passed as raw props; no API fetch happens inside.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Leaf, TreePine, Droplets, Wind } from 'lucide-react-native';
import { colors, spacing, borderRadius, shadows } from '../theme';

interface ImpactStat {
    icon: React.ReactNode;
    value: number;
    unit: string;
    label: string;
    color: string;
}

interface ImpactCardProps {
    plasticSavedKg: number;
    co2ReducedKg: number;
    treesEquivalent: number;
    waterSavedLiters: number;
    period?: 'weekly' | 'monthly' | 'yearly' | 'all-time';
    compact?: boolean;
}

const periodLabels = {
    'weekly': 'This Week',
    'monthly': 'This Month',
    'yearly': 'This Year',
    'all-time': 'All Time',
};

export function ImpactCard({
    plasticSavedKg,
    co2ReducedKg,
    treesEquivalent,
    waterSavedLiters,
    period = 'monthly',
    compact = false,
}: ImpactCardProps) {
    const stats: ImpactStat[] = [
        {
            icon: <Leaf size={compact ? 18 : 22} color="#22C55E" />,
            value: plasticSavedKg,
            unit: 'kg',
            label: 'Plastic Saved',
            color: '#22C55E',
        },
        {
            icon: <Wind size={compact ? 18 : 22} color="#06B6D4" />,
            value: co2ReducedKg,
            unit: 'kg',
            label: 'CO₂ Reduced',
            color: '#06B6D4',
        },
        {
            icon: <TreePine size={compact ? 18 : 22} color="#84CC16" />,
            value: treesEquivalent,
            unit: '',
            label: 'Trees Saved',
            color: '#84CC16',
        },
        {
            icon: <Droplets size={compact ? 18 : 22} color="#3B82F6" />,
            value: waterSavedLiters,
            unit: 'L',
            label: 'Water Saved',
            color: '#3B82F6',
        },
    ];

    return (
        <View style={[styles.container, compact && styles.containerCompact]}>
            <LinearGradient
                colors={['#064E3B', '#065F46']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
            >
                <View style={styles.header}>
                    <View style={styles.titleRow}>
                        <Leaf size={20} color="#34D399" />
                        <Text style={styles.title}>Your Environmental Impact</Text>
                    </View>
                    <Text style={styles.period}>{periodLabels[period]}</Text>
                </View>

                <View style={[styles.statsGrid, compact && styles.statsGridCompact]}>
                    {stats.map((stat, index) => (
                        <View
                            key={index}
                            style={[styles.statItem, compact && styles.statItemCompact]}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: `${stat.color}20` }]}>
                                {stat.icon}
                            </View>
                            <Text style={[styles.statValue, compact && styles.statValueCompact]}>
                                {stat.value.toLocaleString()}{stat.unit && <Text style={styles.unit}>{stat.unit}</Text>}
                            </Text>
                            <Text style={[styles.statLabel, compact && styles.statLabelCompact]} numberOfLines={1}>
                                {stat.label}
                            </Text>
                        </View>
                    ))}
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        🌍 Together, we're making a difference!
                    </Text>
                </View>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: spacing.lg,
        marginBottom: spacing.lg,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        ...shadows.lg,
    },
    containerCompact: {
        marginHorizontal: spacing.md,
        marginBottom: spacing.md,
    },
    gradient: {
        padding: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    title: {
        fontSize: 16,
        fontFamily: 'Inter-SemiBold',
        color: '#ECFDF5',
    },
    period: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: '#A7F3D0',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    statsGridCompact: {
        gap: spacing.sm,
    },
    statItem: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center',
    },
    statItemCompact: {
        padding: spacing.sm,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.sm,
    },
    statValue: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
        color: colors.neutral[0],
    },
    statValueCompact: {
        fontSize: 20,
    },
    unit: {
        fontSize: 14,
        fontFamily: 'Inter-Medium',
    },
    statLabel: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: '#A7F3D0',
        marginTop: 2,
        textAlign: 'center',
    },
    statLabelCompact: {
        fontSize: 11,
    },
    footer: {
        alignItems: 'center',
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    footerText: {
        fontSize: 13,
        fontFamily: 'Inter-Medium',
        color: '#D1FAE5',
    },
});
