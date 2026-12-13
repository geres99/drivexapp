import { isCompatible } from './parts-matching.ts';
import { compareByUrgency } from './service-urgency.ts';
import type { Car, Part, PartCategory, PartCategoryId, ServiceStatus } from './types.ts';

export type CategorySummary = {
  category: PartCategory;
  /** Parts in this category that fit the car. */
  partCount: number;
  /** Most urgent tracked service in this category; null when the category has none. */
  status: ServiceStatus | null;
  /** Largest share of an interval used among its services (0…, ≥ 1 exceeded); null when untracked. */
  wear: number | null;
};

function relatedStatuses(category: PartCategory, statuses: readonly ServiceStatus[]): ServiceStatus[] {
  return statuses.filter((s) => category.serviceKinds.includes(s.item.kind)).sort(compareByUrgency);
}

/** One entry per category, in the given order: how many parts fit and how worn that area is. */
export function categorySummaries(
  categories: readonly PartCategory[],
  parts: readonly Part[],
  car: Car,
  statuses: readonly ServiceStatus[],
): CategorySummary[] {
  const fitting = parts.filter((p) => isCompatible(p, car));
  return categories.map((category) => {
    const related = relatedStatuses(category, statuses);
    return {
      category,
      partCount: fitting.filter((p) => p.category === category.id).length,
      status: related[0] ?? null,
      wear: related.length === 0 ? null : Math.max(...related.map((s) => s.progress)),
    };
  });
}

export type CatalogPart = {
  part: Part;
  /** Status of the service this part is for, if tracked. */
  status: ServiceStatus | null;
  /** True when the part is for a service that needs action now (not `ok`). */
  recommended: boolean;
};

/**
 * Parts of one category that fit the car. Recommended ones (for services needing action)
 * come first, most urgent first; the rest follow from the cheapest.
 */
export function partsInCategory(
  parts: readonly Part[],
  car: Car,
  categoryId: PartCategoryId,
  statuses: readonly ServiceStatus[],
): CatalogPart[] {
  return parts
    .filter((p) => p.category === categoryId && isCompatible(p, car))
    .map((part) => {
      const status = statuses.find((s) => s.item.kind === part.serviceKind) ?? null;
      return { part, status, recommended: status !== null && status.urgency !== 'ok' };
    })
    .sort((a, b) => {
      if (a.recommended !== b.recommended) return a.recommended ? -1 : 1;
      if (a.recommended && b.recommended) return compareByUrgency(a.status!, b.status!) || a.part.pricePln - b.part.pricePln;
      return a.part.pricePln - b.part.pricePln;
    });
}
