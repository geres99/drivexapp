import type { ServiceKind, ServiceKits, ServiceRisk } from '@/domain';

/** Default parts per service: what "add the kit to cart" puts in the cart. */
export const serviceKits: ServiceKits = {
  oil: ['oil-castrol-5w30', 'oil-filter-mann'],
  'air-filter': ['air-filter-bosch'],
  'brake-pads': ['brake-pads-trw'],
  'brake-fluid': ['brake-fluid-ate'],
  'timing-belt': ['timing-kit-ina'],
};

/**
 * What a worn part puts at risk. Costs are rough mock estimates of the repair after a failure,
 * shown as "szac." (estimate) in the UI.
 */
export const serviceRisks: Partial<Record<ServiceKind, ServiceRisk>> = {
  oil: {
    headline: 'Zużyty olej niszczy silnik',
    body: 'Olej po terminie traci właściwości smarne. Turbosprężarka i panewki pracują wtedy na sucho, a to prosta droga do zatarcia.',
    neglectCostPln: 8_000,
  },
  'air-filter': {
    headline: 'Zatkany filtr dławi silnik',
    body: 'Silnik dostaje za mało powietrza: rośnie spalanie i szybciej zapycha się filtr cząstek stałych (DPF).',
    neglectCostPln: 3_500,
  },
  'brake-pads': {
    headline: 'Starte klocki wydłużają hamowanie',
    body: 'Gdy okładzina się skończy, metal trze o metal: hamulce słabną, a tarcze idą do wymiany.',
    neglectCostPln: 1_400,
  },
  'brake-fluid': {
    headline: 'Stary płyn hamulcowy może zawieść',
    body: 'Płyn chłonie wilgoć i wrze w niższej temperaturze. Przy mocnym hamowaniu pedał może nagle zapaść się w podłogę.',
    neglectCostPln: 1_200,
  },
  'timing-belt': {
    headline: 'Zerwany rozrząd to remont silnika',
    body: 'Pasek po terminie może pęknąć bez ostrzeżenia. Tłoki uderzają wtedy w zawory.',
    neglectCostPln: 9_000,
  },
};
