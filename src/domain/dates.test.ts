import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { addDays, addMonths, daysBetween, monthKey } from './dates.ts';

describe('dates', () => {
  test('daysBetween counts whole days and is signed', () => {
    assert.equal(daysBetween('2026-12-13', '2026-12-20'), 7);
    assert.equal(daysBetween('2026-12-20', '2026-12-13'), -7);
    assert.equal(daysBetween('2026-12-31', '2027-01-01'), 1);
  });

  test('daysBetween is not affected by DST', () => {
    assert.equal(daysBetween('2026-03-28', '2026-03-30'), 2);
  });

  test('addMonths clamps to the end of shorter months', () => {
    assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
    assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
    assert.equal(addMonths('2026-03-15', 12), '2027-03-15');
    assert.equal(addMonths('2026-11-30', 3), '2027-02-28');
  });

  test('addDays crosses years', () => assert.equal(addDays('2026-12-30', 3), '2027-01-02'));
  test('monthKey', () => assert.equal(monthKey('2026-07-14'), '2026-07'));
  test('rejects malformed dates', () => assert.throws(() => daysBetween('2026-xx-01', '2026-01-01')));
});
