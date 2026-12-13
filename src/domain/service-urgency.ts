import { addMonths, daysBetween } from './dates.ts';
import type { ISODate, ServiceItem, ServiceStatus, Urgency } from './types.ts';

export const URGENCY_THRESHOLDS = {
  /** At most this many days left → `due`. */
  dueDays: 14,
  /** At most this many days left → `soon`. */
  soonDays: 45,
} as const;

const URGENCY_RANK: Record<Urgency, number> = { overdue: 0, due: 1, soon: 2, ok: 3 };

type Context = {
  mileageKm: number;
  today: ISODate;
  /** Used to project remaining kilometres onto the calendar. */
  dailyKm: number;
};

export function urgencyFromDays(effectiveDays: number): Urgency {
  if (effectiveDays < 0) return 'overdue';
  if (effectiveDays <= URGENCY_THRESHOLDS.dueDays) return 'due';
  if (effectiveDays <= URGENCY_THRESHOLDS.soonDays) return 'soon';
  return 'ok';
}

/**
 * Status of a single service. Distance and time limits are evaluated separately;
 * whichever comes first wins. Remaining kilometres are turned into days using
 * the driver's average daily distance so both limits can be compared.
 */
export function serviceStatus(item: ServiceItem, { mileageKm, today, dailyKm }: Context): ServiceStatus {
  if (item.intervalKm === undefined && item.intervalMonths === undefined) {
    throw new Error(`Service ${item.id} has neither a distance nor a time interval`);
  }

  const drivenKm = mileageKm - item.lastDoneKm;
  const remainingKm = item.intervalKm === undefined ? null : item.intervalKm - drivenKm;

  let remainingDays: number | null = null;
  let timeProgress = 0;
  if (item.intervalMonths !== undefined) {
    const dueDate = addMonths(item.lastDoneDate, item.intervalMonths);
    remainingDays = daysBetween(today, dueDate);
    const intervalDays = daysBetween(item.lastDoneDate, dueDate);
    timeProgress = daysBetween(item.lastDoneDate, today) / intervalDays;
  }

  const kmProgress = item.intervalKm === undefined ? 0 : drivenKm / item.intervalKm;
  const kmAsDays =
    remainingKm === null ? Infinity : remainingKm < 0 ? -1 : Math.floor(remainingKm / Math.max(dailyKm, 1));
  const effectiveDays = Math.min(kmAsDays, remainingDays ?? Infinity);

  return {
    item,
    remainingKm,
    remainingDays,
    effectiveDays,
    progress: Math.max(0, kmProgress, timeProgress),
    urgency: urgencyFromDays(effectiveDays),
  };
}

/** Most urgent first; ties broken by how much of the interval is used. */
export function compareByUrgency(a: ServiceStatus, b: ServiceStatus): number {
  return (
    URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] ||
    a.effectiveDays - b.effectiveDays ||
    b.progress - a.progress
  );
}

export function serviceStatuses(items: readonly ServiceItem[], context: Context): ServiceStatus[] {
  return items.map((item) => serviceStatus(item, context)).sort(compareByUrgency);
}

/** Records a service as done now: the interval restarts from the current odometer and date. */
export function markServiceDone(item: ServiceItem, mileageKm: number, today: ISODate): ServiceItem {
  return { ...item, lastDoneKm: mileageKm, lastDoneDate: today };
}
