import type { Car, ServiceItem, ServiceStatus } from './types.ts';

export const car: Car = {
  id: 'car-1',
  make: 'Škoda',
  model: 'Octavia',
  generation: 'III',
  year: 2017,
  engine: '2.0 TDI 150 KM',
  engineCode: 'DFGA',
  plate: 'WA 4821K',
  mileageKm: 148_320,
};

export function item(overrides: Partial<ServiceItem> = {}): ServiceItem {
  return {
    id: 'oil',
    kind: 'oil',
    title: 'Wymiana oleju',
    intervalKm: 15_000,
    intervalMonths: 12,
    lastDoneKm: 140_000,
    lastDoneDate: '2026-06-01',
    ...overrides,
  };
}

export function status(overrides: Partial<ServiceStatus> = {}): ServiceStatus {
  return {
    item: item(),
    remainingKm: 5_000,
    remainingDays: 100,
    effectiveDays: 100,
    progress: 0.5,
    urgency: 'ok',
    ...overrides,
  };
}
