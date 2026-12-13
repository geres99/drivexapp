import type { IconName } from '@/components/Icon';
import type { AttentionLevel, CarHealth, ServiceKind, Urgency } from '@/domain';

export const serviceIcon: Record<ServiceKind, IconName> = {
  oil: 'oil',
  'air-filter': 'air-filter',
  'brake-pads': 'car-brake-alert',
  'brake-fluid': 'car-brake-fluid-level',
  'timing-belt': 'engine-outline',
  inspection: 'clipboard-check-outline',
  insurance: 'shield-car',
};

export const urgencyLabel: Record<Urgency, string> = {
  ok: 'OK',
  soon: 'Wkrótce',
  due: 'Wymień teraz',
  overdue: 'Po terminie',
};

/** Ordering for comparing whether the car got better or worse. */
export const healthRank: Record<CarHealth, number> = { good: 0, attention: 1, critical: 2 };

/**
 * The hero speaks in attention, not health: a part due within two weeks already turns it red,
 * because the driver should buy and replace it now.
 */
export const attentionLabel: Record<AttentionLevel, string> = {
  none: 'Wszystko w porządku',
  warning: 'Zbliża się serwis',
  danger: 'Pilna wymiana części',
};

/** Attention mapped onto the hero's three-colour scale (`heroHealthColors`). */
export const attentionTone: Record<AttentionLevel, CarHealth> = {
  none: 'good',
  warning: 'attention',
  danger: 'critical',
};

/** Ordering for comparing whether the car got better or worse. */
export const attentionRank: Record<AttentionLevel, number> = { none: 0, warning: 1, danger: 2 };
