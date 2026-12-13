import type { Part, PartCompatibility } from '@/domain';

const octavia3Tdi: PartCompatibility = {
  make: 'Škoda',
  model: 'Octavia',
  yearFrom: 2013,
  yearTo: 2020,
  engineCodes: ['CRMB', 'DFGA', 'CKFC'],
};

const octavia3Tsi: PartCompatibility = {
  make: 'Škoda',
  model: 'Octavia',
  yearFrom: 2013,
  yearTo: 2020,
  engineCodes: ['CJZA', 'CHPA', 'DADA'],
};

const octavia3All: PartCompatibility = {
  ...octavia3Tdi,
  engineCodes: [...octavia3Tdi.engineCodes, ...octavia3Tsi.engineCodes],
};

const golf7Tdi: PartCompatibility = {
  make: 'Volkswagen',
  model: 'Golf',
  yearFrom: 2012,
  yearTo: 2020,
  engineCodes: ['CRBC', 'DFGA'],
};

/**
 * Small sample of a parts database (mock prices; `oemPricePln` = the original part at a dealer).
 * Several entries deliberately do not fit the demo car
 * (other engine or model), so compatibility filtering is visible.
 */
export const parts: Part[] = [
  // Oils and fluids
  {
    id: 'oil-castrol-5w30',
    name: 'Olej 5W-30 LongLife III, 5 l',
    brand: 'Castrol',
    category: 'oils',
    serviceKind: 'oil',
    pricePln: 189,
    oemPricePln: 299,
    compatibility: [octavia3All, golf7Tdi],
  },
  {
    id: 'oil-mobil-5w30',
    name: 'Olej 5W-30 ESP, 5 l',
    brand: 'Mobil 1',
    category: 'oils',
    serviceKind: 'oil',
    pricePln: 229,
    oemPricePln: 319,
    compatibility: [octavia3All, golf7Tdi],
  },
  {
    id: 'brake-fluid-ate',
    name: 'Płyn hamulcowy DOT 4, 1 l',
    brand: 'ATE',
    category: 'oils',
    serviceKind: 'brake-fluid',
    pricePln: 45,
    oemPricePln: 79,
    compatibility: [octavia3All, golf7Tdi],
  },
  // Filters
  {
    id: 'oil-filter-mann',
    name: 'Filtr oleju z uszczelką',
    brand: 'MANN-FILTER',
    category: 'filters',
    serviceKind: 'oil',
    pricePln: 42,
    oemPricePln: 74,
    compatibility: [octavia3Tdi, golf7Tdi],
  },
  {
    id: 'oil-filter-tsi',
    name: 'Filtr oleju (silniki TSI)',
    brand: 'MANN-FILTER',
    category: 'filters',
    serviceKind: 'oil',
    pricePln: 39,
    compatibility: [octavia3Tsi],
  },
  {
    id: 'air-filter-bosch',
    name: 'Filtr powietrza',
    brand: 'Bosch',
    category: 'filters',
    serviceKind: 'air-filter',
    pricePln: 68,
    oemPricePln: 129,
    compatibility: [octavia3Tdi, golf7Tdi],
  },
  {
    id: 'cabin-filter-mann',
    name: 'Filtr kabinowy z węglem aktywnym',
    brand: 'MANN-FILTER',
    category: 'filters',
    pricePln: 79,
    oemPricePln: 139,
    compatibility: [octavia3All, golf7Tdi],
  },
  {
    id: 'fuel-filter-bosch',
    name: 'Filtr paliwa (diesel)',
    brand: 'Bosch',
    category: 'filters',
    pricePln: 96,
    oemPricePln: 189,
    compatibility: [octavia3Tdi],
  },
  // Brakes
  {
    id: 'brake-pads-trw',
    name: 'Klocki hamulcowe, oś przednia',
    brand: 'TRW',
    category: 'brakes',
    serviceKind: 'brake-pads',
    pricePln: 214,
    oemPricePln: 389,
    compatibility: [octavia3All],
  },
  {
    id: 'brake-discs-brembo',
    name: 'Tarcze hamulcowe, przód (2 szt.)',
    brand: 'Brembo',
    category: 'brakes',
    pricePln: 389,
    oemPricePln: 689,
    compatibility: [octavia3All],
  },
  {
    id: 'brake-pads-golf',
    name: 'Klocki hamulcowe, oś przednia',
    brand: 'Ferodo',
    category: 'brakes',
    serviceKind: 'brake-pads',
    pricePln: 179,
    compatibility: [golf7Tdi],
  },
  // Engine
  {
    id: 'timing-kit-ina',
    name: 'Zestaw rozrządu z pompą wody',
    brand: 'INA',
    category: 'engine',
    serviceKind: 'timing-belt',
    pricePln: 1_090,
    oemPricePln: 1_890,
    compatibility: [octavia3Tdi],
  },
  {
    id: 'aux-belt-contitech',
    name: 'Pasek wieloklinowy osprzętu',
    brand: 'ContiTech',
    category: 'engine',
    pricePln: 118,
    oemPricePln: 219,
    compatibility: [octavia3Tdi, golf7Tdi],
  },
  // Suspension
  {
    id: 'shock-sachs',
    name: 'Amortyzator, oś przednia',
    brand: 'Sachs',
    category: 'suspension',
    pricePln: 329,
    oemPricePln: 549,
    compatibility: [octavia3All],
  },
  {
    id: 'stabilizer-link-lemforder',
    name: 'Łącznik stabilizatora, przód',
    brand: 'Lemförder',
    category: 'suspension',
    pricePln: 79,
    oemPricePln: 149,
    compatibility: [octavia3All, golf7Tdi],
  },
  // Cooling
  {
    id: 'coolant-g13',
    name: 'Płyn chłodniczy G13, 1,5 l',
    brand: 'Febi Bilstein',
    category: 'cooling',
    pricePln: 59,
    oemPricePln: 99,
    compatibility: [octavia3All, golf7Tdi],
  },
  {
    id: 'thermostat-wahler',
    name: 'Termostat z obudową',
    brand: 'Wahler',
    category: 'cooling',
    pricePln: 149,
    oemPricePln: 279,
    compatibility: [octavia3Tdi],
  },
];
