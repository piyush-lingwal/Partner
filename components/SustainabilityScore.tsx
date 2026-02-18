/**
 * SustainabilityScore / SustainabilityScoreBadge — "5-star" eco rating.
 *
 * `SustainabilityScore` renders 5 icons (leaves or stars) where filled
 * icons represent the score (1–5). Color shifts from red (poor) through
 * yellow/lime to green (excellent) based on the score.
 *
 * `SustainabilityScoreBadge` is a compact pill variant that shows the
 * numeric score next to a filled leaf icon — used on product listing cards.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Leaf, Star } from 'lucide-react-native';
import { spacing } from '../theme';

interface SustainabilityScoreProps {
    score: number; // 1-5
    showLabel?: boolean;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'stars' | 'leaves';
}

const sizeConfig = {
    sm: { iconSize: 12, gap: 1, fontSize: 10 },
    md: { iconSize: 16, gap: 2, fontSize: 12 },
    lg: { iconSize: 20, gap: 3, fontSize: 14 },
};

const getScoreColor = (score: number): string => {
    if (score >= 4.5) return '#22C55E'; // Green - Excellent
    if (score >= 3.5) return '#84CC16'; // Lime - Very Good
    if (score >= 2.5) return '#EAB308'; // Yellow - Good
    if (score >= 1.5) return '#F97316'; // Orange - Fair
    return '#EF4444'; // Red - Poor
};

const getScoreLabel = (score: number): string => {
    if (score >= 4.5) return 'Excellent';
    if (score >= 3.5) return 'Very Good';
    if (score >= 2.5) return 'Good';
    if (score >= 1.5) return 'Fair';
    return 'Basic';
};

export function SustainabilityScore({
    score,
    showLabel = false,
    size = 'md',
    variant = 'leaves',
}: SustainabilityScoreProps) {
    const sizeStyles = sizeConfig[size];
    const color = getScoreColor(score);
    const label = getScoreLabel(score);
    const filledCount = Math.round(score);
    const Icon = variant === 'leaves' ? Leaf : Star;

    return (
        <View style={styles.container}>
            <View style={[styles.iconsContainer, { gap: sizeStyles.gap }]}>
                {[1, 2, 3, 4, 5].map((i) => (
                    <Icon
                        key={i}
                        size={sizeStyles.iconSize}
                        color={i <= filledCount ? color : '#E5E7EB'}
                        fill={i <= filledCount ? color : 'transparent'}
                    />
                ))}
            </View>
            {showLabel && (
                <Text style={[styles.label, { fontSize: sizeStyles.fontSize, color }]}>
                    {label}
                </Text>
            )}
        </View>
    );
}

interface SustainabilityScoreBadgeProps {
    score: number;
    size?: 'sm' | 'md' | 'lg';
}

export function SustainabilityScoreBadge({ score, size = 'md' }: SustainabilityScoreBadgeProps) {
    const color = getScoreColor(score);
    const sizeStyles = sizeConfig[size];

    return (
        <View style={[styles.scoreBadge, { backgroundColor: `${color}15` }]}>
            <Leaf size={sizeStyles.iconSize} color={color} fill={color} />
            <Text style={[styles.scoreText, { color, fontSize: sizeStyles.fontSize + 2 }]}>
                {score.toFixed(1)}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    iconsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    label: {
        fontFamily: 'Inter-Medium',
    },
    scoreBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: 100,
    },
    scoreText: {
        fontFamily: 'Inter-Bold',
    },
});
