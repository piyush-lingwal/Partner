/**
 * Toast — Animated notification banner.
 *
 * Renders as an absolutely-positioned overlay at the top of the screen.
 * Slides in with a spring animation and auto-dismisses after `duration` ms.
 * Uses a colored left-border accent to indicate the semantic type.
 *
 * This is the presentational component — the state machine lives in
 * ToastContext.tsx, which decides when to mount/unmount a Toast.
 */

import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, Animated, Platform } from 'react-native';
import { colors, borderRadius, spacing, shadows } from '../theme';
import { CheckCircle, AlertCircle, Info, XCircle } from 'lucide-react-native';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
    message: string;
    type?: ToastType;
    onHide: () => void;
    duration?: number;
}

export function Toast({ message, type = 'success', onHide, duration = 3000 }: ToastProps) {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-20)).current;

    // Icons based on type
    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle size={20} color={colors.success[500]} />;
            case 'error':
                return <XCircle size={20} color={colors.error[500]} />;
            case 'warning':
                return <AlertCircle size={20} color={colors.warning[500]} />;
            case 'info':
            default:
                return <Info size={20} color={colors.primary[500]} />;
        }
    };

    const getBorderColor = () => {
        switch (type) {
            case 'success': return colors.success[500];
            case 'error': return colors.error[500];
            case 'warning': return colors.warning[500];
            case 'info': return colors.primary[500];
            default: return colors.primary[500];
        }
    };

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.spring(translateY, {
                toValue: 0,
                useNativeDriver: true,
                friction: 5
            }),
        ]).start();

        const timer = setTimeout(() => {
            Animated.parallel([
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: -20,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start(() => onHide());
        }, duration);

        return () => clearTimeout(timer);
    }, []);

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity,
                    transform: [{ translateY }],
                    borderLeftColor: getBorderColor()
                }
            ]}
        >
            {getIcon()}
            <Text style={styles.message}>{message}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 40,
        left: 20,
        right: 20,
        backgroundColor: colors.neutral[0],
        padding: spacing.md,
        borderRadius: borderRadius.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        borderLeftWidth: 4,
        ...shadows.md,
        zIndex: 9999,
    },
    message: {
        flex: 1,
        fontFamily: 'Inter-Medium',
        fontSize: 14,
        color: colors.neutral[900],
    },
});
