/**
 * ProgressRing / EcoProgressRing — Circular progress indicators using SVG.
 *
 * `ProgressRing` draws two `<Circle>` elements: a background track and
 * an animated foreground arc whose `strokeDashoffset` drives the fill.
 * The animation uses `Easing.out(cubic)` for a polished ease-out curve.
 * `useNativeDriver: false` because SVG props can't use the native driver.
 *
 * `EcoProgressRing` is a convenience wrapper that takes `current`/`target`
 * values and computes the percentage internally. Color shifts from purple
 * → lime → green as progress increases.
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, spacing } from '../theme';

interface ProgressRingProps {
    progress: number; // 0-100
    size?: number;
    strokeWidth?: number;
    color?: string;
    trackColor?: string;
    showPercentage?: boolean;
    label?: string;
    animated?: boolean;
    children?: React.ReactNode;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({
    progress,
    size = 100,
    strokeWidth = 8,
    color = colors.primary[500],
    trackColor = colors.neutral[100],
    showPercentage = true,
    label,
    animated = true,
    children,
}: ProgressRingProps) {
    const animatedProgress = useRef(new Animated.Value(0)).current;

    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;

    useEffect(() => {
        if (animated) {
            Animated.timing(animatedProgress, {
                toValue: progress,
                duration: 1000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: false,
            }).start();
        } else {
            animatedProgress.setValue(progress);
        }
    }, [progress, animated]);

    const strokeDashoffset = animatedProgress.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0],
    });

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Svg width={size} height={size} style={styles.svg}>
                {/* Background track */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={trackColor}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                />
                {/* Progress arc */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${center} ${center})`}
                />
            </Svg>
            <View style={styles.content}>
                {children ? (
                    children
                ) : (
                    <>
                        {showPercentage && (
                            <Text style={[styles.percentage, { color }]}>
                                {Math.round(progress)}%
                            </Text>
                        )}
                        {label && <Text style={styles.label}>{label}</Text>}
                    </>
                )}
            </View>
        </View>
    );
}

interface EcoProgressRingProps {
    current: number;
    target: number;
    unit?: string;
    label?: string;
    size?: number;
}

export function EcoProgressRing({
    current,
    target,
    unit = '',
    label = 'Goal Progress',
    size = 120,
}: EcoProgressRingProps) {
    const progress = Math.min((current / target) * 100, 100);
    const color = progress >= 100 ? '#22C55E' : progress >= 50 ? '#84CC16' : colors.primary[500];

    return (
        <ProgressRing
            progress={progress}
            size={size}
            strokeWidth={10}
            color={color}
            showPercentage={false}
        >
            <View style={styles.ecoContent}>
                <Text style={[styles.ecoValue, { color }]}>
                    {current.toLocaleString()}
                    {unit && <Text style={styles.ecoUnit}>{unit}</Text>}
                </Text>
                <Text style={styles.ecoTarget}>of {target.toLocaleString()}</Text>
                <Text style={styles.ecoLabel}>{label}</Text>
            </View>
        </ProgressRing>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    svg: {
        position: 'absolute',
    },
    content: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    percentage: {
        fontSize: 24,
        fontFamily: 'Inter-Bold',
    },
    label: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
        marginTop: 2,
    },
    ecoContent: {
        alignItems: 'center',
    },
    ecoValue: {
        fontSize: 20,
        fontFamily: 'Inter-Bold',
    },
    ecoUnit: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
    },
    ecoTarget: {
        fontSize: 11,
        fontFamily: 'Inter-Regular',
        color: colors.text.tertiary,
    },
    ecoLabel: {
        fontSize: 10,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
        marginTop: 2,
    },
});
