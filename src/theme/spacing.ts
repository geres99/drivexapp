/** 4-pt grid. */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/**
 * Corner radii. Brand character: small radii on buttons (site CTAs are 4–6 px),
 * 12 px on secondary controls, 16 px on cards.
 */
export const radius = {
  xs: 4,
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Horizontal padding of screen content. */
export const screenPadding = space.xl;
