import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { adjustMileage, averageDailyKm, DEFAULT_DAILY_KM, monthLabelPl, monthlyDistance } from './mileage.ts';

describe('averageDailyKm', () => {
  test('distance over time across the whole history, regardless of order', () => {
    const readings = [
      { date: '2026-01-11', km: 1_000 },
      { date: '2026-01-01', km: 0 },
    ];
    assert.equal(averageDailyKm(readings), 100);
  });

  test('falls back to a default with fewer than two readings', () => {
    assert.equal(averageDailyKm([]), DEFAULT_DAILY_KM);
    assert.equal(averageDailyKm([{ date: '2026-01-01', km: 500 }]), DEFAULT_DAILY_KM);
  });

  test('falls back when readings make no sense (same day or decreasing)', () => {
    assert.equal(
      averageDailyKm([
        { date: '2026-01-01', km: 100 },
        { date: '2026-01-01', km: 200 },
      ]),
      DEFAULT_DAILY_KM,
    );
    assert.equal(
      averageDailyKm([
        { date: '2026-01-01', km: 200 },
        { date: '2026-02-01', km: 100 },
      ]),
      DEFAULT_DAILY_KM,
    );
  });
});

describe('monthlyDistance', () => {
  test('difference between consecutive readings, in the later month', () => {
    const result = monthlyDistance([
      { date: '2026-08-31', km: 1_500 },
      { date: '2026-07-31', km: 0 },
      { date: '2026-09-30', km: 2_900 },
    ]);
    assert.deepEqual(result, [
      { month: '2026-08', km: 1_500 },
      { month: '2026-09', km: 1_400 },
    ]);
  });

  test('empty for fewer than two readings', () => {
    assert.deepEqual(monthlyDistance([{ date: '2026-07-31', km: 10 }]), []);
  });

  test('never negative', () => {
    const result = monthlyDistance([
      { date: '2026-07-31', km: 500 },
      { date: '2026-08-31', km: 400 },
    ]);
    assert.equal(result[0]?.km, 0);
  });
});

describe('monthLabelPl', () => {
  test('short Polish month names', () => {
    assert.equal(monthLabelPl('2026-01'), 'sty');
    assert.equal(monthLabelPl('2026-10'), 'paź');
    assert.equal(monthLabelPl('2026-12'), 'gru');
  });
  test('rejects invalid keys', () => assert.throws(() => monthLabelPl('2026-13')));
});

describe('adjustMileage', () => {
  test('adds the delta', () => assert.equal(adjustMileage(148_320, 100, 148_000), 148_420));
  test('cannot go below the minimum', () => assert.equal(adjustMileage(148_050, -100, 148_000), 148_000));
});
