import type { Car, MatchedPart, Part, ServiceStatus } from './types.ts';

export function isCompatible(part: Part, car: Car): boolean {
  return part.compatibility.some(
    (c) =>
      c.make === car.make &&
      c.model === car.model &&
      car.year >= c.yearFrom &&
      car.year <= c.yearTo &&
      c.engineCodes.includes(car.engineCode),
  );
}

/**
 * Parts that fit this exact car and belong to services needing action, most urgent first.
 * Not a catalogue: parts for services that are fine are left out. When nothing needs action,
 * suggests parts for the single nearest service so the section is never empty.
 */
export function matchParts(
  parts: readonly Part[],
  car: Car,
  statuses: readonly ServiceStatus[],
  limit = 4,
): MatchedPart[] {
  const fitting = parts.filter((p) => isCompatible(p, car));
  const withPartsAvailable = statuses.filter((s) => fitting.some((p) => p.serviceKind === s.item.kind));
  const relevant = withPartsAvailable.filter((s) => s.urgency !== 'ok');
  const targets = relevant.length > 0 ? relevant : withPartsAvailable.slice(0, 1);

  return targets
    .flatMap((status) =>
      fitting.filter((part) => part.serviceKind === status.item.kind).map((part) => ({ part, status })),
    )
    .slice(0, limit);
}
