/** Polish noun forms: [one, few, many] — e.g. ['dzień', 'dni', 'dni']. */
export type PluralForms = readonly [one: string, few: string, many: string];

export const WORDS = {
  day: ['dzień', 'dni', 'dni'],
  week: ['tydzień', 'tygodnie', 'tygodni'],
  month: ['miesiąc', 'miesiące', 'miesięcy'],
  service: ['serwis', 'serwisy', 'serwisów'],
  part: ['część', 'części', 'części'],
  product: ['produkt', 'produkty', 'produktów'],
} as const satisfies Record<string, PluralForms>;

/**
 * Picks the Polish plural form for an integer:
 * 1 → one; 2–4, 22–24, 102–104… (but not 12–14) → few; everything else → many.
 */
export function pluralFormPl(n: number, forms: PluralForms): string {
  const abs = Math.abs(Math.trunc(n));
  if (abs === 1) return forms[0];
  const lastDigit = abs % 10;
  const lastTwo = abs % 100;
  if (lastDigit >= 2 && lastDigit <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return forms[1];
  return forms[2];
}

/** `5 dni`, `1 tydzień`, `22 tygodnie` — number with the matching noun form. */
export function pluralizePl(n: number, forms: PluralForms): string {
  return `${formatNumberPl(n)} ${pluralFormPl(n, forms)}`;
}

/** Groups thousands with a non-breaking space, Polish style: 148320 → `148 320`. */
export function formatNumberPl(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatKm(km: number): string {
  return `${formatNumberPl(km)} km`;
}

/** Human-sized duration: days below 2 weeks, weeks below ~2 months, months above. */
export function formatDuration(days: number): string {
  const abs = Math.abs(Math.round(days));
  if (abs < 14) return pluralizePl(abs, WORDS.day);
  if (abs < 60) return pluralizePl(Math.round(abs / 7), WORDS.week);
  return pluralizePl(Math.round(abs / 30), WORDS.month);
}

/** Whole złoty, Polish style: 1090 → `1 090 zł`. */
export function formatPln(amount: number): string {
  return `${formatNumberPl(amount)} zł`;
}
