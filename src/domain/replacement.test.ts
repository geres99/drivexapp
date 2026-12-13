import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { attentionLevel, carAttention, oemDiscount, replacementAlerts } from './replacement.ts';
import { car, item, status } from './test-fixtures.ts';
import type { Part, ServiceKind, ServiceKits } from './types.ts';

const fits = { make: 'Škoda', model: 'Octavia', yearFrom: 2013, yearTo: 2020, engineCodes: ['DFGA'] };
const golf = { ...fits, model: 'Golf' };

function part(id: string, pricePln: number, compatible = true): Part {
  return { id, name: id, brand: 'B', category: 'oils', pricePln, compatibility: [compatible ? fits : golf] };
}

const st = (kind: ServiceKind, urgency: 'ok' | 'soon' | 'due' | 'overdue') =>
  status({ item: item({ id: kind, kind }), urgency });

const parts = [
  { ...part('oil', 189), oemPricePln: 299 },
  part('filter', 42),
  part('filter-golf', 30, false),
  part('air', 68),
  part('pads', 214),
];
const kits: ServiceKits = { oil: ['oil', 'filter', 'filter-golf'], 'air-filter': ['air'], 'brake-pads': ['pads'] };

describe('attentionLevel', () => {
  test('due and overdue are danger, soon is warning, ok is none', () => {
    assert.equal(attentionLevel('overdue'), 'danger');
    assert.equal(attentionLevel('due'), 'danger');
    assert.equal(attentionLevel('soon'), 'warning');
    assert.equal(attentionLevel('ok'), 'none');
  });
});

describe('carAttention', () => {
  test('the loudest level wins', () => {
    assert.equal(carAttention([st('oil', 'ok'), st('air-filter', 'soon'), st('brake-pads', 'due')]), 'danger');
    assert.equal(carAttention([st('oil', 'ok'), st('air-filter', 'soon')]), 'warning');
    assert.equal(carAttention([st('oil', 'ok')]), 'none');
    assert.equal(carAttention([]), 'none');
  });
});

describe('replacementAlerts', () => {
  const statuses = [st('oil', 'due'), st('air-filter', 'soon'), st('brake-pads', 'ok'), st('insurance', 'overdue')];

  test('danger only by default, with the kit narrowed to fitting parts and priced', () => {
    const alerts = replacementAlerts(statuses, kits, parts, car);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0]!.level, 'danger');
    assert.deepEqual(
      alerts[0]!.parts.map((p) => p.id),
      ['oil', 'filter'],
    );
    assert.equal(alerts[0]!.totalPln, 231);
  });

  test('warnings included on request, order kept', () => {
    const alerts = replacementAlerts(statuses, kits, parts, car, { includeWarnings: true });
    assert.deepEqual(
      alerts.map((a) => [a.status.item.kind, a.level]),
      [
        ['oil', 'danger'],
        ['air-filter', 'warning'],
      ],
    );
  });

  test('services with nothing to buy are skipped (no kit, or nothing in it fits)', () => {
    const onlyGolf: ServiceKits = { oil: ['filter-golf'] };
    assert.deepEqual(replacementAlerts([st('oil', 'overdue')], onlyGolf, parts, car), []);
    assert.deepEqual(replacementAlerts([st('insurance', 'overdue')], kits, parts, car), []);
  });

  test('unknown part ids in a kit are ignored', () => {
    const alerts = replacementAlerts([st('oil', 'due')], { oil: ['missing', 'oil'] }, parts, car);
    assert.deepEqual(
      alerts[0]!.parts.map((p) => p.id),
      ['oil'],
    );
  });
});

describe('oemDiscount', () => {
  test('percent cheaper than the original, rounded', () => {
    assert.equal(oemDiscount({ pricePln: 189, oemPricePln: 299 }), 37);
  });
  test('null when the original price is unknown or not higher', () => {
    assert.equal(oemDiscount({ pricePln: 189 }), null);
    assert.equal(oemDiscount({ pricePln: 189, oemPricePln: 189 }), null);
    assert.equal(oemDiscount({ pricePln: 189, oemPricePln: 150 }), null);
  });
});
