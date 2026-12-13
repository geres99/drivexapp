import type { WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

/**
 * Shared animation feel. Springs for things that move under the finger, timing for fades.
 * Always give damping, stiffness AND mass: a partial config is merged with Reanimated 4's defaults
 * (mass 4, stiffness 900), which turns a calm spring into a ~55% overshoot.
 * Overshoot limits are enforced by motion.test.ts.
 */
export const springs = {
  /** Drawer opening/closing: settles without visible overshoot (ζ ≈ 0.92, ~0.05%). */
  sheet: { damping: 26, stiffness: 220, mass: 0.9 },
  /** Content entering and step transitions: barely-there settle (ζ ≈ 0.77, ~2%). */
  enter: { damping: 24, stiffness: 240, mass: 1 },
  /** Press feedback on buttons and cards. Deliberately springy, it is tiny. */
  press: { damping: 18, stiffness: 400, mass: 0.6 },
  /** Gauges, bars and list reordering (ζ ≈ 0.91). */
  fill: { damping: 20, stiffness: 120, mass: 1 },
} as const satisfies Record<string, Required<Pick<WithSpringConfig, 'damping' | 'stiffness' | 'mass'>>>;

export type SpringName = keyof typeof springs;

export const timings = {
  fade: { duration: 220 },
  fast: { duration: 160 },
} as const satisfies Record<string, WithTimingConfig>;

/** Delay between items that appear one after another. */
export const stagger = 60;

/** Any Reanimated layout animation (class or configured instance) that can be turned into a spring. */
type SpringBuildable = {
  springify(): SpringBuildable;
  damping(value: number): SpringBuildable;
  stiffness(value: number): SpringBuildable;
  mass(value: number): SpringBuildable;
};

/**
 * Applies a complete theme spring to a layout animation (entering / layout transition),
 * e.g. `springLayout(FadeInDown.delay(60))` or `springLayout(LinearTransition, 'fill')`.
 */
export function springLayout<T extends SpringBuildable>(builder: T, name: SpringName = 'enter'): T {
  const s = springs[name];
  return builder.springify().damping(s.damping).stiffness(s.stiffness).mass(s.mass) as T;
}
