/**
 * Production-safe Logging Utility
 * 
 * - Logs messages in development mode
 * - Silences all logs in production
 * - Can be extended to integrate with crash reporting (Sentry, etc.)
 */

const isDev = __DEV__;

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
    level: LogLevel;
    message: string;
    data?: unknown;
    timestamp: string;
}

/**
 * Format log entry for console output
 */
function formatLogEntry(entry: LogEntry): string {
    const prefix = `[${entry.level.toUpperCase()}] ${entry.timestamp}`;
    return `${prefix} - ${entry.message}`;
}

/**
 * Create a log entry
 */
function createLogEntry(level: LogLevel, message: string, data?: unknown): LogEntry {
    return {
        level,
        message,
        data,
        timestamp: new Date().toISOString(),
    };
}

/**
 * Production-safe logger
 */
export const logger = {
    /**
     * Debug level logging - only in development
     */
    debug: (message: string, data?: unknown): void => {
        if (!isDev) return;
        const entry = createLogEntry('debug', message, data);
        console.log(formatLogEntry(entry), data !== undefined ? data : '');
    },

    /**
     * Info level logging - only in development
     */
    info: (message: string, data?: unknown): void => {
        if (!isDev) return;
        const entry = createLogEntry('info', message, data);
        console.info(formatLogEntry(entry), data !== undefined ? data : '');
    },

    /**
     * Warning level logging - only in development
     */
    warn: (message: string, data?: unknown): void => {
        if (!isDev) return;
        const entry = createLogEntry('warn', message, data);
        console.warn(formatLogEntry(entry), data !== undefined ? data : '');
    },

    /**
     * Error level logging - logs in both dev and production
     * In production, this could be extended to send to crash reporting
     */
    error: (message: string, error?: unknown): void => {
        const entry = createLogEntry('error', message, error);

        if (isDev) {
            console.error(formatLogEntry(entry), error !== undefined ? error : '');
        } else {
            // In production, we still want to capture errors
            // This is where you'd integrate Sentry or similar
            // Example: Sentry.captureException(error);
            console.error(formatLogEntry(entry));
        }
    },

    /**
     * Log authentication events
     */
    auth: (event: string, data?: unknown): void => {
        if (!isDev) return;
        logger.info(`[Auth] ${event}`, data);
    },

    /**
     * Log API calls
     */
    api: (method: string, endpoint: string, data?: unknown): void => {
        if (!isDev) return;
        logger.debug(`[API] ${method} ${endpoint}`, data);
    },

    /**
     * Log navigation events
     */
    navigation: (screen: string, params?: unknown): void => {
        if (!isDev) return;
        logger.debug(`[Navigation] → ${screen}`, params);
    },
};

export default logger;
