/**
 * Error Reporting — lightweight abstraction for crash/error reporting.
 *
 * Currently logs to the console. When a production error tracking service
 * (e.g. Sentry, Crashlytics) is integrated, only this file needs to change.
 *
 * Usage:
 *   import { errorReporting } from '../utils/errorReporting';
 *   errorReporting.captureException(error);
 *   errorReporting.captureMessage('Something unexpected happened');
 *
 * TODO: Integrate Sentry or Firebase Crashlytics for production builds.
 *       Install @sentry/react-native and initialise here.
 */

import { logger } from './logger';

export const errorReporting = {
    /**
     * Capture an exception for error tracking.
     * In production, this should forward to Sentry/Crashlytics.
     */
    captureException: (error: unknown, context?: Record<string, unknown>): void => {
        logger.error('[ErrorReporting] Exception captured:', error);
        if (context) {
            logger.error('[ErrorReporting] Context:', context);
        }
        // TODO: Replace with Sentry.captureException(error, { extra: context });
    },

    /**
     * Capture an informational message for error tracking.
     * Useful for tracking unexpected but non-crashing conditions.
     */
    captureMessage: (message: string, level: 'info' | 'warning' | 'error' = 'info'): void => {
        const logFn = level === 'error' ? logger.error : level === 'warning' ? logger.warn : logger.info;
        logFn(`[ErrorReporting] ${message}`);
        // TODO: Replace with Sentry.captureMessage(message, level);
    },

    /**
     * Set user context for error tracking (attach user ID/role to reports).
     * Call this after login so all subsequent errors include user context.
     */
    setUser: (userId: string, role?: string): void => {
        logger.info(`[ErrorReporting] User context set: ${userId} (${role || 'unknown'})`);
        // TODO: Replace with Sentry.setUser({ id: userId, role });
    },

    /**
     * Clear user context (call on logout).
     */
    clearUser: (): void => {
        logger.info('[ErrorReporting] User context cleared');
        // TODO: Replace with Sentry.setUser(null);
    },
};
