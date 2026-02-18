/**
 * Layout Tokens — spacing, border radius, and shadow presets.
 *
 * All spacing values are in density-independent pixels (dp).
 * Use the named keys (xs, sm, md, …) instead of raw numbers to keep
 * the layout consistent and easy to refactor globally.
 */

// ─── Spacing Scale ───────────────────────────────────────────────────────────
// Follows a doubling-ish progression for predictable rhythm.

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// ─── Border Radius ───────────────────────────────────────────────────────────

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,                // Fully circular (use on square elements)
};

// ─── Shadow Presets ──────────────────────────────────────────────────────────
// Cross-platform: `shadowX` props for iOS, `elevation` for Android.

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};
