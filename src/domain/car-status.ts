import type { ServiceStatus, Urgency } from './types.ts';

export type CarHealth = 'good' | 'attention' | 'critical';

export type CarStatus = {
  health: CarHealth;
  /** 0–100: 100 when nothing needs attention, lowered by every pending service. */
  score: number;
  /** The one thing the driver should know first; null when there are no services. */
  headline: ServiceStatus | null;
  /** Services that need action (everything except `ok`). */
  needsAttention: number;
};

/**
 * Points taken off the score per service. A single overdue item alone drops
 * the car to 50, so the number always agrees with the `critical` label.
 */
export const SCORE_PENALTY: Record<Urgency, number> = { ok: 0, soon: 8, due: 20, overdue: 50 };

export function carHealth(statuses: readonly ServiceStatus[]): CarHealth {
  if (statuses.some((s) => s.urgency === 'overdue')) return 'critical';
  if (statuses.some((s) => s.urgency === 'due' || s.urgency === 'soon')) return 'attention';
  return 'good';
}

/** Aggregates service statuses (already sorted most urgent first) into one car-level state. */
export function carStatus(statuses: readonly ServiceStatus[]): CarStatus {
  const penalty = statuses.reduce((sum, s) => sum + SCORE_PENALTY[s.urgency], 0);
  return {
    health: carHealth(statuses),
    score: Math.max(0, 100 - penalty),
    headline: statuses[0] ?? null,
    needsAttention: statuses.filter((s) => s.urgency !== 'ok').length,
  };
}
