import type { Car, MileageReading } from '@/domain';

export const car: Car = {
  id: 'octavia-wa4821k',
  make: 'Škoda',
  model: 'Octavia',
  generation: 'III',
  year: 2017,
  engine: '2.0 TDI 150 KM',
  engineCode: 'DFGA',
  plate: 'WA 4821K',
  mileageKm: 148_320,
};

/** Odometer readings, one a month. The last one equals the car's current mileage. */
export const mileageHistory: MileageReading[] = [
  { date: '2026-06-13', km: 138_900 },
  { date: '2026-07-13', km: 140_280 },
  { date: '2026-08-13', km: 142_050 },
  { date: '2026-09-13', km: 143_400 },
  { date: '2026-10-13', km: 144_780 },
  { date: '2026-11-13', km: 146_900 },
  { date: '2026-12-13', km: 148_320 },
];
