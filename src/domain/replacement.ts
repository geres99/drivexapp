import { isCompatible } from './parts-matching.ts';
import type { Car, Part, ServiceKits, ServiceStatus, Urgency } from './types.ts';

/**
 * How loudly to warn about a service. `danger` = replace now (due within two weeks or overdue),
 * `warning` = coming up, `none` = fine. Separate from car health: this drives red alerts and sales.
 */
export type AttentionLevel = 'none' | 'warning' | 'danger';

export function attentionLevel(urgency: Urgency): AttentionLevel {
  if (urgency === 'due' || urgency === 'overdue') return 'danger';
  if (urgency === 'soon') return 'warning';
  return 'none';
}

/** The loudest level across all services. */
export function carAttention(statuses: readonly ServiceStatus[]): AttentionLevel {
  const levels = statuses.map((s) => attentionLevel(s.urgency));
  if (levels.includes('danger')) return 'danger';
  if (levels.includes('warning')) return 'warning';
  return 'none';
}

export type ReplacementAlert = {
  status: ServiceStatus;
  level: Exclude<AttentionLevel, 'none'>;
  /** The service's kit, narrowed to parts that fit the car. */
  parts: Part[];
  /** Price of the whole kit. */
  totalPln: number;
};

/**
 * Services that need parts soon, each with a ready-to-buy kit that fits the car.
 * Keeps the input order (pass statuses sorted most urgent first). Services without a kit
 * or without any fitting kit part (e.g. insurance) are skipped: there is nothing to buy.
 */
export function replacementAlerts(
  statuses: readonly ServiceStatus[],
  kits: ServiceKits,
  parts: readonly Part[],
  car: Car,
  { includeWarnings = false }: { includeWarnings?: boolean } = {},
): ReplacementAlert[] {
  const alerts: ReplacementAlert[] = [];
  for (const status of statuses) {
    const level = attentionLevel(status.urgency);
    if (level === 'none' || (level === 'warning' && !includeWarnings)) continue;
    const kitParts = (kits[status.item.kind] ?? [])
      .map((id) => parts.find((p) => p.id === id))
      .filter((p): p is Part => p !== undefined && isCompatible(p, car));
    if (kitParts.length === 0) continue;
    alerts.push({
      status,
      level,
      parts: kitParts,
      totalPln: kitParts.reduce((sum, p) => sum + p.pricePln, 0),
    });
  }
  return alerts;
}

/** Percent cheaper than the original part, rounded; null when unknown or not cheaper. */
export function oemDiscount(part: Pick<Part, 'pricePln' | 'oemPricePln'>): number | null {
  const oem = part.oemPricePln;
  if (oem === undefined || oem <= part.pricePln) return null;
  return Math.round(((oem - part.pricePln) / oem) * 100);
}
