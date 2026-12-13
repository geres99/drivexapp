import type { PartCategory } from '@/domain';

/** Part categories, in the order they are shown (modelled on pl.autofixer.com). */
export const partCategories: PartCategory[] = [
  { id: 'oils', name: 'Oleje i płyny', serviceKinds: ['oil', 'brake-fluid'] },
  { id: 'filters', name: 'Filtry', serviceKinds: ['oil', 'air-filter'] },
  { id: 'brakes', name: 'Hamulce', serviceKinds: ['brake-pads', 'brake-fluid'] },
  { id: 'engine', name: 'Silnik i rozrząd', serviceKinds: ['timing-belt'] },
  { id: 'suspension', name: 'Zawieszenie', serviceKinds: [] },
  { id: 'cooling', name: 'Chłodzenie', serviceKinds: [] },
];
