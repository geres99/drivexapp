import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { categorySummaries, partsInCategory } from './catalog.ts';
import { car, item, status } from './test-fixtures.ts';
import type { Part, PartCategory, PartCategoryId, ServiceKind } from './types.ts';

const fits = { make: 'Škoda', model: 'Octavia', yearFrom: 2013, yearTo: 2020, engineCodes: ['DFGA'] };
const doesNotFit = { ...fits, engineCodes: ['CJZA'] };

function part(id: string, category: PartCategoryId, pricePln: number, serviceKind?: ServiceKind, compatible = true): Part {
  return { id, name: id, brand: 'B', category, serviceKind, pricePln, compatibility: [compatible ? fits : doesNotFit] };
}

const categories: PartCategory[] = [
  { id: 'oils', name: 'Oleje', serviceKinds: ['oil'] },
  { id: 'brakes', name: 'Hamulce', serviceKinds: ['brake-pads', 'brake-fluid'] },
  { id: 'suspension', name: 'Zawieszenie', serviceKinds: [] },
];

const oilDue = status({ item: item({ id: 'oil', kind: 'oil' }), urgency: 'due', effectiveDays: 9, progress: 0.97 });
const padsOk = status({ item: item({ id: 'pads', kind: 'brake-pads' }), urgency: 'ok', effectiveDays: 70, progress: 0.9 });
const fluidSoon = status({ item: item({ id: 'fluid', kind: 'brake-fluid' }), urgency: 'soon', effectiveDays: 30, progress: 0.6 });
const statuses = [oilDue, fluidSoon, padsOk];

const parts = [
  part('oil-a', 'oils', 219, 'oil'),
  part('oil-b', 'oils', 189, 'oil'),
  part('oil-tsi', 'oils', 150, 'oil', false),
  part('discs', 'brakes', 389),
  part('pads', 'brakes', 214, 'brake-pads'),
  part('fluid', 'brakes', 45, 'brake-fluid'),
  part('shock', 'suspension', 329),
];

describe('categorySummaries', () => {
  const result = categorySummaries(categories, parts, car, statuses);

  test('keeps category order and counts only fitting parts', () => {
    assert.deepEqual(
      result.map((r) => [r.category.id, r.partCount]),
      [
        ['oils', 2],
        ['brakes', 3],
        ['suspension', 1],
      ],
    );
  });

  test('status is the most urgent related service; wear is the largest progress', () => {
    const brakes = result[1]!;
    assert.equal(brakes.status, fluidSoon);
    assert.equal(brakes.wear, 0.9);
  });

  test('untracked category has no status and no wear', () => {
    assert.equal(result[2]!.status, null);
    assert.equal(result[2]!.wear, null);
  });
});

describe('partsInCategory', () => {
  test('only fitting parts of that category', () => {
    assert.deepEqual(
      partsInCategory(parts, car, 'oils', statuses).map((p) => p.part.id),
      ['oil-b', 'oil-a'],
    );
  });

  test('recommended (service needs action) first, then the rest from the cheapest', () => {
    const result = partsInCategory(parts, car, 'brakes', statuses);
    assert.deepEqual(
      result.map((p) => [p.part.id, p.recommended]),
      [
        ['fluid', true],
        ['pads', false],
        ['discs', false],
      ],
    );
    assert.equal(result[0]!.status, fluidSoon);
    assert.equal(result[2]!.status, null);
  });

  test('empty for a category with nothing fitting', () => {
    assert.deepEqual(partsInCategory(parts, car, 'cooling', statuses), []);
  });
});
