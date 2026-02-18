/**
 * Environment Configuration
 * Centralized, type-safe environment variable access with validation.
 *
 * IMPORTANT: `EXPO_PUBLIC_*` variables are inlined at build time by
 * `babel-preset-expo`.  We must reference each variable with a literal
 * string (e.g. `process.env.EXPO_PUBLIC_SUPABASE_URL`) so Babel can
 * find and replace it.  A dynamic helper like `process.env[key]` will
 * NOT be replaced and will be `undefined` at runtime.
 */

// Determine if we're in development mode
export const isDev = __DEV__;
export const isProd = !__DEV__;

// Environment variable configuration
interface EnvConfig {
    SUPABASE_URL: string;
    SUPABASE_ANON_KEY: string;
}

/**
 * Validate Supabase URL format
 */
function validateSupabaseUrl(url: string): string {
    if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
        console.warn(
            `Invalid SUPABASE_URL format: ${url}\n` +
            `Expected format: https://your-project.supabase.co`
        );
    }
    return url;
}

/**
 * Validate Supabase anon key format (JWT)
 */
function validateSupabaseKey(key: string): string {
    // Basic JWT format validation (3 parts separated by dots)
    const parts = key.split('.');
    if (parts.length !== 3) {
        console.warn(
            `Invalid SUPABASE_ANON_KEY format.\n` +
            `Expected a valid JWT token.`
        );
    }
    return key;
}

/**
 * Load and validate environment configuration.
 *
 * Variables are inlined by babel-preset-expo at build time.
 * We reference them as literal strings so the transformer can find them.
 * A fallback empty-string prevents a crash if the variable is missing;
 * the app will still fail to connect but won't hard-crash on launch.
 */
function loadEnvConfig(): EnvConfig {
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
    const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

    if (!supabaseUrl || !supabaseAnonKey) {
        console.error(
            'Missing Supabase environment variables!\n' +
            'Ensure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set.'
        );
    }

    return {
        SUPABASE_URL: supabaseUrl ? validateSupabaseUrl(supabaseUrl) : '',
        SUPABASE_ANON_KEY: supabaseAnonKey ? validateSupabaseKey(supabaseAnonKey) : '',
    };
}

// Export validated config - logs warnings but never throws
export const env = loadEnvConfig();

// App configuration
export const appConfig = {
    // App info
    appName: 'CareSakhi Partner',
    version: '1.0.0',

    // Feature flags
    enableDevTools: isDev,
    enableVerboseLogging: isDev,

    // API configuration
    api: {
        timeout: 30000, // 30 seconds
        retryAttempts: 3,
    },
};
