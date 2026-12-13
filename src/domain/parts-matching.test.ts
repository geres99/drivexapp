import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { isCompatible, matchParts } from './parts-matching.ts';
import { car, item, status } from './test-fixtures.ts';
import type { Part, ServiceKind } from './types.ts';

function part(id: string, serviceKind: ServiceKind, overrides: Partial<Part['compatibility'][number]> = {}): Part {
  return {
    id,
    name: id,
    brand: 'Brand',
    category: 'oils',
    serviceKind,
    pricePln: 100,
    compatibility: [
      { make: 'Škoda', model: 'Octavia', yearFrom: 2013, yearTo: 2020, engineCodes: ['DFGA', 'CRMB'], ...overrides },
    ],
  };
}

describe('isCompatible', () => {
  test('matches make, model, year range and engine code', () => {
    assert.equal(isCompatible(part('ok', 'oil'), car), true);
  });
  test('rejects a different engine', () => {
    assert.equal(isCompatible(part('tsi', 'oil', { engineCodes: ['CZEA'] }), car), false);
  });
  test('rejects outside the year range (inclusive bounds)', () => {
    assert.equal(isCompatible(part('old', 'oil', { yearTo: 2016 }), car), false);
    assert.equal(isCompatible(part('edge', 'oil', { yearFrom: 2017, yearTo: 2017 }), car), true);
  });
  test('rejects another model', () => {
    assert.equal(isCompatible(part('golf', 'oil', { model: 'Golf' }), car), false);
  });
  test('any matching compatibility entry is enough', () => {
    const p = part('multi', 'oil', { model: 'Golf' });
    p.compatibility.push({ make: 'Škoda', model: 'Octavia', yearFrom: 2017, yearTo: 2019, engineCodes: ['DFGA'] });
    assert.equal(isCompatible(p, car), true);
  });
});

describe('matchParts', () => {
  const oilDue = status({ item: item({ id: 'oil', kind: 'oil' }), urgency: 'due', effectiveDays: 9 });
  const filterSoon = status({ item: item({ id: 'af', kind: 'air-filter' }), urgency: 'soon', effectiveDays: 40 });
  const padsOk = status({ item: item({ id: 'pads', kind: 'brake-pads' }), urgency: 'ok', effectiveDays: 70 });

  const parts = [
    part('pads', 'brake-pads'),
    part('filter', 'air-filter'),
    part('oil-golf', 'oil', { model: 'Golf' }),
    part('oil', 'oil'),
    part('oil-filter', 'oil'),
  ];

  test('only fitting parts for services needing action, in urgency order', () => {
    const result = matchParts(parts, car, [oilDue, filterSoon, padsOk]);
    assert.deepEqual(
      result.map((m) => m.part.id),
      ['oil', 'oil-filter', 'filter'],
    );
    assert.equal(result[0]?.status, oilDue);
  });

  test('respects the limit', () => {
    assert.equal(matchParts(parts, car, [oilDue, filterSoon], 2).length, 2);
  });

  test('when everything is fine, suggests parts for the nearest service only', () => {
    const later = status({ item: item({ id: 'af', kind: 'air-filter' }), urgency: 'ok', effectiveDays: 90 });
    const result = matchParts(parts, car, [padsOk, later]);
    assert.deepEqual(
      result.map((m) => m.part.id),
      ['pads'],
    );
  });

  test('skips services that have no fitting parts (e.g. insurance)', () => {
    const insurance = status({ item: item({ id: 'oc', kind: 'insurance' }), urgency: 'due', effectiveDays: 5 });
    const result = matchParts(parts, car, [insurance, padsOk]);
    assert.deepEqual(
      result.map((m) => m.part.id),
      ['pads'],
    );
  });

  test('empty when nothing fits the car', () => {
    assert.deepEqual(matchParts([part('golf', 'oil', { model: 'Golf' })], car, [oilDue]), []);
  });
});
