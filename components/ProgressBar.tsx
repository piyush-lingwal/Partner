/**
 * ProgressBar — Linear step indicator for multi-step flows (e.g., signup).
 *
 * Shows "Step X of Y" text above a horizontal track that fills proportionally.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme';

interface ProgressBarProps {
    currentStep: number;
    totalSteps: number;
}

export function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
    const progress = (currentStep / totalSteps) * 100;

    return (
        <View style={styles.container}>
            <Text style={styles.stepText}>
                Step {currentStep} of {totalSteps}
            </Text>
            <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.lg,
    },
    stepText: {
        fontSize: 12,
        fontFamily: 'Inter-Medium',
        color: colors.text.secondary,
        marginBottom: spacing.xs,
        textAlign: 'center',
    },
    progressTrack: {
        height: 6,
        backgroundColor: colors.neutral[200],
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary[500],
        borderRadius: 3,
    },
});
