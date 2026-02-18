/**
 * Typography Tokens — font families, sizes, and pre-built text style presets.
 *
 * Fonts: The app uses the Inter family, loaded via expo-font in _layout.tsx.
 * The fontFamily strings (e.g., "Inter-Bold") must exactly match the names
 * registered in the font loading step.
 *
 * Usage: Import `textStyles` for complete, ready-to-spread style objects.
 * Import `typography` for individual tokens when building custom styles.
 */

// ─── Base Tokens ─────────────────────────────────────────────────────────────

export const typography = {
  fontFamily: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    xxxl: 24,
    display: 32,
    hero: 40,
  },
  lineHeight: {
    tight: 1.2,                // Headings
    normal: 1.5,               // Body text
    relaxed: 1.75,             // Long-form content
  },
};

// ─── Pre-built Text Styles ───────────────────────────────────────────────────
// Use these directly in StyleSheet to maintain typographic consistency.
// Example: `StyleSheet.create({ title: { ...textStyles.h1, color: colors.text.primary } })`

export const textStyles = {
  hero: {
    fontSize: 40,
    fontFamily: 'Inter-Bold',
    lineHeight: 48,
    letterSpacing: -0.5,
  },
  display: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
    lineHeight: 40,
    letterSpacing: -0.3,
  },
  h1: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    lineHeight: 32,
    letterSpacing: -0.2,
  },
  h2: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    lineHeight: 28,
  },
  h3: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    lineHeight: 26,
  },
  body: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
  },
  bodyMedium: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    lineHeight: 24,
  },
  small: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  smallMedium: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    lineHeight: 16,
  },
  captionMedium: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    lineHeight: 16,
  },
  tiny: {
    fontSize: 10,
    fontFamily: 'Inter-Medium',
    lineHeight: 14,
  },
};
