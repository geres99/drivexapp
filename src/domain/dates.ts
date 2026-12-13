import type { ISODate } from './types.ts';

const MS_PER_DAY = 86_400_000;

function toUtcMs(date: ISODate): number {
  const [y, m, d] = date.split('-').map(Number);
  if (y === undefined || m === undefined || d === undefined || [y, m, d].some(Number.isNaN)) {
    throw new Error(`Invalid ISO date: ${date}`);
  }
  return Date.UTC(y, m - 1, d);
}

function fromUtcMs(ms: number): ISODate {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / MS_PER_DAY);
}

export function addDays(date: ISODate, days: number): ISODate {
  return fromUtcMs(toUtcMs(date) + days * MS_PER_DAY);
}

/** Adds calendar months, clamping to the last day of the target month (Jan 31 + 1 → Feb 28). */
export function addMonths(date: ISODate, months: number): ISODate {
  const d = new Date(toUtcMs(date));
  const targetMonth = d.getUTCMonth() + months;
  const lastDayOfTarget = new Date(Date.UTC(d.getUTCFullYear(), targetMonth + 1, 0)).getUTCDate();
  const day = Math.min(d.getUTCDate(), lastDayOfTarget);
  return fromUtcMs(Date.UTC(d.getUTCFullYear(), targetMonth, day));
}

/** `YYYY-MM` month key of a date. */
export function monthKey(date: ISODate): string {
  return date.slice(0, 7);
}
