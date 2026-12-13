import { useState } from 'react';

import {
  adjustMileage,
  averageDailyKm,
  carAttention,
  carStatus,
  markServiceDone,
  matchParts,
  replacementAlerts,
  serviceStatuses,
} from '@/domain';
import { car, DEMO_TODAY, mileageHistory, parts, serviceItems, serviceKits } from '@/data';
import { haptics } from '@/lib/haptics';

import { attentionRank } from './presentation';

export const MILEAGE_STEP_KM = 100;

const dailyKm = averageDailyKm(mileageHistory);

/**
 * State of the driver's car for the home screen. Owns the two things the driver can
 * change (odometer, done services); everything else is derived through the domain.
 */
export function useGarage() {
  const [mileageKm, setMileageKm] = useState(car.mileageKm);
  const [items, setItems] = useState(serviceItems);

  const context = { mileageKm, today: DEMO_TODAY, dailyKm };
  const statuses = serviceStatuses(items, context);
  const status = carStatus(statuses);
  const attention = carAttention(statuses);
  const alerts = replacementAlerts(statuses, serviceKits, parts, car);
  const matchedParts = matchParts(parts, car, statuses);

  const changeMileage = (direction: 1 | -1) => {
    const next = adjustMileage(mileageKm, direction * MILEAGE_STEP_KM, car.mileageKm);
    if (next === mileageKm) {
      haptics.warning();
      return;
    }
    const nextAttention = carAttention(serviceStatuses(items, { ...context, mileageKm: next }));
    if (attentionRank[nextAttention] > attentionRank[attention]) haptics.warning();
    else haptics.select();
    setMileageKm(next);
  };

  const completeService = (id: string) => {
    haptics.success();
    setItems((current) => current.map((item) => (item.id === id ? markServiceDone(item, mileageKm, DEMO_TODAY) : item)));
  };

  return {
    car,
    mileageKm,
    canDecreaseMileage: mileageKm > car.mileageKm,
    statuses,
    status,
    attention,
    alerts,
    matchedParts,
    changeMileage,
    completeService,
  };
}
