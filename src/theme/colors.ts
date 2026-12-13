/**
 * MAIN THEME — AutoFixer brand, light variant "D · Biel".
 * Built from pl.autofixer.com: theme-color/header navy #1B2431, CTA orange #EA580C,
 * category-card background #F1F5F9, greys from their Tailwind config — tuned for WCAG AA.
 *
 * Every colour in the app comes from here. Raw colour values anywhere else in src/ are
 * rejected by the stop hook. Colours that do not belong to the brand palette live in
 * notMain.ts and are a last resort.
 *
 * Contrast is enforced by colors.test.ts (`npm run test:theme`).
 */
const palette = {
  navy900: '#1B2431',
  navy700: '#2D3A4B',
  navy100: '#CDD7DE',
  white: '#FFFFFF',
  slate50: '#F1F5F9',
  slate75: '#F0F4F8',
  grey200: '#E4E4E8',
  grey600: '#6B6C80',
  grey700: '#5D5E75',
  orange600: '#EA580C',
  orange700: '#C2410C',
  orange50: '#FFF4EB',
  green700: '#137A3A',
  green50: '#E6F4EA',
  green400: '#4CC27A',
  yellow700: '#9A6700',
  yellow50: '#FFF6DB',
  yellow300: '#FFC56B',
  red700: '#C5221F',
  red50: '#FDECEA',
  red400: '#FF6B5E',
  black: '#000000',
} as const;

export const colors = {
  background: palette.slate50,
  surface: palette.white,
  /** Quiet fills inside cards: tracks, chart panel. */
  surfaceMuted: palette.slate75,
  border: palette.grey200,

  text: palette.navy900,
  textSecondary: palette.grey700,
  textTertiary: palette.grey600,
  textInverse: palette.white,

  /** Dark navy card with the car's state, the brand's header colour. */
  hero: palette.navy900,
  heroRaised: palette.navy700,
  heroText: palette.white,
  heroTextSecondary: palette.navy100,
  heroTrack: palette.navy700,

  /** Navy buttons: any size of label. */
  primary: palette.navy900,
  onPrimary: palette.white,

  /**
   * Brand orange fill. White on it is 3.56:1, so `onAccent` labels must be large:
   * typography `cta` (≥ 18.66 px bold) or icons. Smaller labels go on `primary`.
   */
  accent: palette.orange600,
  onAccent: palette.white,
  /** Orange as text/links on light surfaces (the fill orange is too light for body text). */
  accentText: palette.orange700,
  accentSoft: palette.orange50,

  /**
   * Danger: a part needs replacing now. Used loudly (alerts, buy-the-kit buttons) because driving on
   * worn parts is a safety risk and replacing them is the app's main business goal.
   * White on it passes AA at any size.
   */
  danger: palette.red700,
  onDanger: palette.white,
  dangerSoft: palette.red50,

  backdrop: palette.black,
  sheet: palette.white,
  handle: palette.grey200,

  plate: palette.white,
  plateText: palette.navy900,

  chartBar: palette.grey200,
  chartBarHighlight: palette.orange600,
  chartGuide: palette.grey600,

  shadow: palette.black,
} as const;

/**
 * Meaning per service urgency: text/icon colour and its tinted background, on light surfaces.
 * `due` (≤ 2 weeks) is already red: the part needs replacing now, not "soon".
 */
export const statusColors = {
  ok: { fg: palette.green700, bg: palette.green50 },
  soon: { fg: palette.yellow700, bg: palette.yellow50 },
  due: { fg: palette.red700, bg: palette.red50 },
  overdue: { fg: palette.red700, bg: palette.red50 },
} as const;

/** Car health on the dark hero card (brighter variants so they read on navy). */
export const heroHealthColors = {
  good: palette.green400,
  attention: palette.yellow300,
  critical: palette.red400,
} as const;
