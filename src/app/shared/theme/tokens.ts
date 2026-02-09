/**
 * Design Tokens - TypeScript Exports
 * 
 * This file provides TypeScript constants for design tokens defined in SCSS.
 * Use these for component logic, breakpoint matching, and runtime calculations.
 * 
 * IMPORTANT: Keep in sync with /src/styles/abstracts/_variables.scss
 */

// ============================================
// COLOR PALETTE
// ============================================

export const colors = {
  primary: '#764ba2',
  primaryLight: '#9575cd',
  primaryDark: '#512da8',
  secondary: '#764ba2',
  accent: '#ffa726',
  
  success: '#4caf50',
  error: '#f44336',
  warning: '#ff9800',
  info: '#2196f3',
  
  textPrimary: '#212121',
  textSecondary: '#757575',
  textHint: '#9e9e9e',
  textDisabled: '#bdbdbd',
  
  backgroundPrimary: '#ffffff',
  backgroundSecondary: '#f5f7fa',
  backgroundTertiary: '#fafafa',
  
  borderLight: '#eeeeee',
  borderMedium: '#e0e0e0',
  borderDark: '#bdbdbd'
} as const;

// ============================================
// SPACING SCALE (8px base)
// ============================================

export const spacing = {
  0: 0,
  1: 4,   // 0.5 * base
  2: 8,   // 1 * base
  3: 12,  // 1.5 * base
  4: 16,  // 2 * base
  5: 24,  // 3 * base
  6: 32,  // 4 * base
  7: 48,  // 6 * base
  8: 64,  // 8 * base
  
  // Semantic aliases
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
} as const;

// ============================================
// TYPOGRAPHY SCALE
// ============================================

export const typography = {
  fontFamily: {
    base: "'Roboto', 'Helvetica Neue', sans-serif",
    monospace: "'Courier New', monospace"
  },
  
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36
  },
  
  fontWeight: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700
  },
  
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75
  }
} as const;

// ============================================
// BORDERS & RADII
// ============================================

export const borders = {
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999
  },
  
  width: {
    thin: 1,
    medium: 2,
    thick: 4
  }
} as const;

// ============================================
// SHADOWS
// ============================================

export const shadows = {
  sm: '0 1px 3px rgba(0, 0, 0, 0.08)',
  md: '0 2px 8px rgba(0, 0, 0, 0.1)',
  lg: '0 4px 12px rgba(0, 0, 0, 0.15)',
  xl: '0 8px 24px rgba(0, 0, 0, 0.2)'
} as const;

// ============================================
// TRANSITIONS
// ============================================

export const transitions = {
  duration: {
    fast: 150,
    base: 250,
    slow: 350
  },
  
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.6, 1)'
  }
} as const;

// ============================================
// BREAKPOINTS (in pixels)
// ============================================

export const breakpoints = {
  xs: 480,
  sm: 768,
  md: 1024,
  lg: 1280,
  xl: 1536
} as const;

// ============================================
// Z-INDEX SCALE
// ============================================

export const zIndex = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070
} as const;

// ============================================
// UTILITY TYPES
// ============================================

export type ColorToken = keyof typeof colors;
export type SpacingToken = keyof typeof spacing;
export type FontSizeToken = keyof typeof typography.fontSize;
export type FontWeightToken = keyof typeof typography.fontWeight;
export type BreakpointToken = keyof typeof breakpoints;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if viewport matches a breakpoint
 * @param breakpoint - Breakpoint token name
 * @returns True if viewport is at or below the breakpoint
 */
export function isBreakpoint(breakpoint: BreakpointToken): boolean {
  return window.matchMedia(`(max-width: ${breakpoints[breakpoint]}px)`).matches;
}

/**
 * Get spacing value in pixels
 * @param token - Spacing token name
 * @returns Spacing value in pixels
 */
export function getSpacing(token: SpacingToken): number {
  return spacing[token];
}

/**
 * Get spacing value as CSS string
 * @param token - Spacing token name
 * @returns Spacing value with 'px' suffix
 */
export function getSpacingPx(token: SpacingToken): string {
  return `${spacing[token]}px`;
}
