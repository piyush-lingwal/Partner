/**
 * Color Palette — Design System Token Definitions
 *
 * The app has TWO role-based color palettes (pharmacy = purple, distributor = pink)
 * plus shared semantic colors (success, warning, error, info, neutral).
 *
 * Each palette uses a 50–900 scale following Tailwind's convention:
 * - 50–100: Backgrounds, subtle highlights
 * - 200–300: Light borders, hover states
 * - 400–500: Standard UI elements, icons
 * - 600–700: Primary buttons, headings
 * - 800–900: Dark accents, high-contrast text
 *
 * The default `colors` export uses the distributor (pink) theme.
 * Pharmacy screens override with `pharmacyColors` where needed.
 */

// ─── Role-Specific Palettes ──────────────────────────────────────────────────

/** Purple palette — used on pharmacy screens. */
export const pharmacyColors = {
  primary: {
    50: '#FAF5FF',
    100: '#F3E8FF',
    200: '#E9D5FF',
    300: '#D8B4FE',
    400: '#C084FC',
    500: '#A855F7',
    600: '#9333EA',
    700: '#7E22CE',
    800: '#6B21A8',
    900: '#581C87',
  },
  accent: {
    50: '#FDF4FF',
    100: '#FAE8FF',
    200: '#F5D0FE',
    300: '#F0ABFC',
    400: '#E879F9',
    500: '#D946EF',
    600: '#C026D3',
    700: '#A21CAF',
    800: '#86198F',
    900: '#701A75',
  },
};

/** Pink palette — used on distributor screens (the app's default theme). */
export const distributorColors = {
  primary: {
    50: '#FDF2F8',
    100: '#FCE7F3',
    200: '#FBCFE8',
    300: '#F9A8D4',
    400: '#F472B6',
    500: '#EC4899',
    600: '#DB2777',
    700: '#BE185D',
    800: '#9D174D',
    900: '#831843',
  },
  accent: {
    50: '#FFF1F2',
    100: '#FFE4E6',
    200: '#FECDD3',
    300: '#FDA4AF',
    400: '#FB7185',
    500: '#F43F5E',
    600: '#E11D48',
    700: '#BE123C',
    800: '#9F1239',
    900: '#881337',
  },
};

// ─── Shared Semantic Colors ──────────────────────────────────────────────────
// Used across both roles for consistent feedback states and UI chrome.

export const sharedColors = {
  success: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    200: '#A7F3D0',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#10B981',
    600: '#059669',
    700: '#047857',
    800: '#065F46',
    900: '#064E3B',
  },
  info: {
    50: '#F0F9FF',
    100: '#E0F2FE',
    200: '#BAE6FD',
    300: '#7DD3FC',
    400: '#38BDF8',
    500: '#0EA5E9',
    600: '#0284C7',
    700: '#0369A1',
    800: '#075985',
    900: '#0C4A6E',
  },
  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  background: {
    primary: '#FFFFFF',
    secondary: '#F9FAFB',
    tertiary: '#F3F4F6',
  },
  text: {
    primary: '#111827',
    secondary: '#4B5563',
    tertiary: '#9CA3AF',
    inverse: '#FFFFFF',
  },
  border: {
    light: '#E5E7EB',
    medium: '#D1D5DB',
    dark: '#9CA3AF',
  },
};

// ─── Merged Default Export ───────────────────────────────────────────────────
// Uses distributor (pink) theme as the default. Components that need pharmacy
// colors import `pharmacyColors` directly.

export const colors = {
  ...sharedColors,
  primary: distributorColors.primary,
  secondary: {
    50: '#EEF6FF',
    100: '#D9EBFF',
    200: '#BCD8FF',
    300: '#8EBFFF',
    400: '#599BFF',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },
  accent: distributorColors.accent,
};

// ─── Gradient Pairs ──────────────────────────────────────────────────────────
// Used with `expo-linear-gradient` for hero sections, buttons, and card headers.

export const pharmacyGradients = {
  primary: ['#9333EA', '#A855F7'],
  secondary: ['#C026D3', '#D946EF'],
  accent: ['#7E22CE', '#9333EA'],
  hero: ['#9333EA', '#C026D3'],
  light: ['#E9D5FF', '#F3E8FF'],
};

export const distributorGradients = {
  primary: ['#EC4899', '#F472B6'],
  secondary: ['#DB2777', '#EC4899'],
  accent: ['#BE185D', '#DB2777'],
  hero: ['#EC4899', '#F43F5E'],
  light: ['#FBCFE8', '#FCE7F3'],
};

export const gradients = {
  ...distributorGradients,
  success: ['#10B981', '#34D399'],
  warning: ['#F59E0B', '#FBBF24'],
  error: ['#EF4444', '#F87171'],
  eco: ['#10B981', '#34D399'],         // Used for eco-coin reward UI
  warmth: ['#F59E0B', '#FBBF24'],
};
