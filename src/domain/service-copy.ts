import { formatDuration, formatKm } from './pluralize.ts';
import type { ServiceStatus } from './types.ts';

/**
 * Short Polish phrase saying when a service is due, naming the limit that comes first:
 * `za 480 km`, `za 3 tygodnie`, `dziś`, `480 km po terminie`, `5 dni po terminie`.
 */
export function describeDue(status: ServiceStatus): string {
  const { remainingKm, remainingDays, effectiveDays } = status;
  const kmIsFirst = remainingKm !== null && (remainingDays === null || effectiveDays < remainingDays);

  if (effectiveDays < 0) {
    if (kmIsFirst && remainingKm !== null) return `${formatKm(-remainingKm)} po terminie`;
    if (remainingDays !== null) return `${formatDuration(-remainingDays)} po terminie`;
  }

  if (kmIsFirst && remainingKm !== null) return remainingKm === 0 ? 'teraz' : `za ${formatKm(remainingKm)}`;
  if (remainingDays === 0) return 'dziś';
  if (remainingDays === 1) return 'jutro';
  return `za ${formatDuration(remainingDays ?? effectiveDays)}`;
}
