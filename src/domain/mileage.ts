import { daysBetween, monthKey } from './dates.ts';
import type { MileageReading } from './types.ts';

/** Fallback when there is not enough history: roughly the Polish average (~12k km a year). */
export const DEFAULT_DAILY_KM = 33;

function byDate(readings: readonly MileageReading[]): MileageReading[] {
  return [...readings].sort((a, b) => a.date.localeCompare(b.date));
}

/** Average distance per day across the whole history. */
export function averageDailyKm(readings: readonly MileageReading[]): number {
  const sorted = byDate(readings);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last || first === last) return DEFAULT_DAILY_KM;
  const days = daysBetween(first.date, last.date);
  const km = last.km - first.km;
  if (days <= 0 || km <= 0) return DEFAULT_DAILY_KM;
  return km / days;
}

export type MonthlyDistance = {
  /** `YYYY-MM` of the month the distance was driven in (the later reading's month). */
  month: string;
  km: number;
};

/** Distance driven between consecutive readings, attributed to the later reading's month. */
export function monthlyDistance(readings: readonly MileageReading[]): MonthlyDistance[] {
  const sorted = byDate(readings);
  const result: MonthlyDistance[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]!;
    const curr = sorted[i]!;
    result.push({ month: monthKey(curr.date), km: Math.max(0, curr.km - prev.km) });
  }
  return result;
}

const MONTHS_SHORT_PL = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

/** `2026-07` → `lip`. */
export function monthLabelPl(month: string): string {
  const index = Number(month.slice(5, 7)) - 1;
  const label = MONTHS_SHORT_PL[index];
  if (label === undefined) throw new Error(`Invalid month key: ${month}`);
  return label;
}

/**
 * New odometer value after a manual change. The odometer never goes below the last
 * recorded reading — the driver can correct a typo upwards, not roll the car back.
 */
export function adjustMileage(current: number, delta: number, minimum: number): number {
  return Math.max(minimum, Math.round(current + delta));
}
