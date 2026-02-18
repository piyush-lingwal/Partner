import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ViewStyle, TextStyle } from 'react-native';
import { colors, sharedColors } from '../theme/colors';
import { logger } from '../utils/logger';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary Component
 * Catches JavaScript errors anywhere in the child component tree,
 * logs them, and displays a fallback UI.
 */
export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }

    static getDerivedStateFromError(error: Error): Partial<State> {
        // Update state so the next render will show the fallback UI
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        // Log the error
        logger.error('ErrorBoundary caught an error', { error, errorInfo });

        this.setState({ errorInfo });

        // In production, you could send this to an error reporting service
        // Example: Sentry.captureException(error, { extra: errorInfo });
    }

    handleRetry = (): void => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };

    render(): ReactNode {
        if (this.state.hasError) {
            // Custom fallback UI provided
            if (this.props.fallback) {
                return this.props.fallback;
            }

            // Default fallback UI
            return (
                <View style={styles.container}>
                    <View style={styles.content}>
                        <Text style={styles.emoji}>😔</Text>
                        <Text style={styles.title}>Something went wrong</Text>
                        <Text style={styles.message}>
                            We're sorry, but something unexpected happened. Please try again.
                        </Text>

                        {__DEV__ && this.state.error && (
                            <ScrollView style={styles.errorContainer}>
                                <Text style={styles.errorTitle}>Error Details (Dev Only):</Text>
                                <Text style={styles.errorText}>
                                    {this.state.error.toString()}
                                </Text>
                                {this.state.errorInfo && (
                                    <Text style={styles.stackTrace}>
                                        {this.state.errorInfo.componentStack}
                                    </Text>
                                )}
                            </ScrollView>
                        )}

                        <TouchableOpacity style={styles.button} onPress={this.handleRetry}>
                            <Text style={styles.buttonText}>Try Again</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }

        return this.props.children;
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: sharedColors.background.primary,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    } as ViewStyle,
    content: {
        alignItems: 'center',
        maxWidth: 400,
    } as ViewStyle,
    emoji: {
        fontSize: 64,
        marginBottom: 16,
    } as TextStyle,
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: sharedColors.text.primary,
        marginBottom: 12,
        textAlign: 'center',
    } as TextStyle,
    message: {
        fontSize: 16,
        color: sharedColors.text.secondary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 24,
    } as TextStyle,
    errorContainer: {
        backgroundColor: sharedColors.neutral[100],
        borderRadius: 8,
        padding: 12,
        maxHeight: 200,
        width: '100%',
        marginBottom: 24,
    } as ViewStyle,
    errorTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: sharedColors.error[600],
        marginBottom: 8,
    } as TextStyle,
    errorText: {
        fontSize: 12,
        color: sharedColors.error[600],
        fontFamily: 'monospace',
    } as TextStyle,
    stackTrace: {
        fontSize: 10,
        color: sharedColors.text.tertiary,
        fontFamily: 'monospace',
        marginTop: 8,
    } as TextStyle,
    button: {
        backgroundColor: colors.primary[500],
        paddingHorizontal: 32,
        paddingVertical: 14,
        borderRadius: 12,
    } as ViewStyle,
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    } as TextStyle,
});

export default ErrorBoundary;
