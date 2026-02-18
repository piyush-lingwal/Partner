/**
 * EcoBadge / EcoBadgeGroup — Sustainability attribute indicators.
 *
 * `EcoBadge` renders a single pill badge for an eco-attribute (reusable,
 * recyclable, carbon-neutral, water-safe, cruelty-free, organic). Each
 * attribute has a unique color and Lucide icon defined in `getBadgeConfig`.
 *
 * `EcoBadgeGroup` renders a row of badges, truncating with a "+N" counter
 * when the list exceeds `maxVisible` (default 3). This is used on product
 * cards to show eco certifications without overflowing the layout.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Leaf, Recycle, Globe, Droplets, Heart, Sprout } from 'lucide-react-native';
import { spacing, borderRadius } from '../theme';

export type EcoBadgeType =
    | 'reusable'
    | 'recyclable'
    | 'carbon-neutral'
    | 'water-safe'
    | 'cruelty-free'
    | 'organic';

interface EcoBadgeProps {
    type: EcoBadgeType;
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
}

interface EcoBadgeConfig {
    icon: React.ReactNode;
    label: string;
    color: string;
    bgColor: string;
}

const sizeConfig = {
    sm: { iconSize: 12, padding: 4, fontSize: 10, gap: 2 },
    md: { iconSize: 16, padding: 6, fontSize: 12, gap: 4 },
    lg: { iconSize: 20, padding: 8, fontSize: 14, gap: 6 },
};

const getBadgeConfig = (type: EcoBadgeType, iconSize: number): EcoBadgeConfig => {
    const configs: Record<EcoBadgeType, EcoBadgeConfig> = {
        'reusable': {
            icon: <Recycle size={iconSize} color="#22C55E" />,
            label: 'Reusable',
            color: '#22C55E',
            bgColor: '#DCFCE7',
        },
        'recyclable': {
            icon: <Recycle size={iconSize} color="#14B8A6" />,
            label: 'Recyclable',
            color: '#14B8A6',
            bgColor: '#CCFBF1',
        },
        'carbon-neutral': {
            icon: <Globe size={iconSize} color="#06B6D4" />,
            label: 'Carbon Neutral',
            color: '#06B6D4',
            bgColor: '#CFFAFE',
        },
        'water-safe': {
            icon: <Droplets size={iconSize} color="#3B82F6" />,
            label: 'Water Safe',
            color: '#3B82F6',
            bgColor: '#DBEAFE',
        },
        'cruelty-free': {
            icon: <Heart size={iconSize} color="#EC4899" />,
            label: 'Cruelty Free',
            color: '#EC4899',
            bgColor: '#FCE7F3',
        },
        'organic': {
            icon: <Sprout size={iconSize} color="#84CC16" />,
            label: 'Organic',
            color: '#84CC16',
            bgColor: '#ECFCCB',
        },
    };
    return configs[type];
};

export function EcoBadge({ type, size = 'md', showLabel = true }: EcoBadgeProps) {
    const sizeStyles = sizeConfig[size];
    const config = getBadgeConfig(type, sizeStyles.iconSize);

    return (
        <View
            style={[
                styles.badge,
                {
                    backgroundColor: config.bgColor,
                    paddingHorizontal: sizeStyles.padding + 2,
                    paddingVertical: sizeStyles.padding,
                    gap: sizeStyles.gap,
                }
            ]}
        >
            {config.icon}
            {showLabel && (
                <Text
                    style={[
                        styles.label,
                        {
                            color: config.color,
                            fontSize: sizeStyles.fontSize,
                        }
                    ]}
                >
                    {config.label}
                </Text>
            )}
        </View>
    );
}

interface EcoBadgeGroupProps {
    types: EcoBadgeType[];
    size?: 'sm' | 'md' | 'lg';
    showLabels?: boolean;
    maxVisible?: number;
}

export function EcoBadgeGroup({
    types,
    size = 'sm',
    showLabels = false,
    maxVisible = 3,
}: EcoBadgeGroupProps) {
    const visibleTypes = types.slice(0, maxVisible);
    const remainingCount = types.length - maxVisible;

    return (
        <View style={styles.group}>
            {visibleTypes.map((type, index) => (
                <EcoBadge key={index} type={type} size={size} showLabel={showLabels} />
            ))}
            {remainingCount > 0 && (
                <View style={[styles.moreBadge, { padding: sizeConfig[size].padding }]}>
                    <Text style={[styles.moreText, { fontSize: sizeConfig[size].fontSize }]}>
                        +{remainingCount}
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: borderRadius.full,
    },
    label: {
        fontFamily: 'Inter-Medium',
    },
    group: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.xs,
    },
    moreBadge: {
        backgroundColor: '#F3F4F6',
        borderRadius: borderRadius.full,
    },
    moreText: {
        fontFamily: 'Inter-Medium',
        color: '#6B7280',
    },
});
