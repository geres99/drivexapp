import type { TextStyle } from 'react-native';

/**
 * Brand font: Montserrat, loaded at startup in src/app/_layout.tsx (see `fontAssets`).
 * Each weight is its own family, so weights render the same on iOS and on every Android
 * version. Pick a weight via `fontFamily`, never `fontWeight`.
 */
export const fonts = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
  black: 'Montserrat_900Black',
} as const;

/**
 * Type scale. Numbers use tabular figures so counters and odometers don't jitter.
 * Brand traits kept from the site: bold headings, uppercase tracked `overline` in the black weight.
 */
export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  title: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  headline: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  overline: { fontFamily: fonts.black, fontSize: 11, lineHeight: 14, letterSpacing: 1, textTransform: 'uppercase' },
  number: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 26, letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  /** Label on an orange (`accent`) fill: large + bold, so white on orange meets WCAG AA (large text). */
  cta: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24, letterSpacing: -0.2 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
