import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  markServiceDone,
  serviceStatus,
  serviceStatuses,
  urgencyFromDays,
  URGENCY_THRESHOLDS,
} from './service-urgency.ts';
import { item } from './test-fixtures.ts';

const today = '2026-12-13';
const ctx = { mileageKm: 148_320, today, dailyKm: 50 };

describe('urgencyFromDays', () => {
  test('threshold boundaries', () => {
    assert.equal(urgencyFromDays(-1), 'overdue');
    assert.equal(urgencyFromDays(0), 'due');
    assert.equal(urgencyFromDays(URGENCY_THRESHOLDS.dueDays), 'due');
    assert.equal(urgencyFromDays(URGENCY_THRESHOLDS.dueDays + 1), 'soon');
    assert.equal(urgencyFromDays(URGENCY_THRESHOLDS.soonDays), 'soon');
    assert.equal(urgencyFromDays(URGENCY_THRESHOLDS.soonDays + 1), 'ok');
    assert.equal(urgencyFromDays(Infinity), 'ok');
  });
});

describe('serviceStatus', () => {
  test('distance comes first: remaining km projected with daily average', () => {
    // due at 148 800 km → 480 km left → 9 days at 50 km/day; calendar limit is much later
    const s = serviceStatus(item({ lastDoneKm: 133_800, lastDoneDate: '2026-11-01' }), ctx);
    assert.equal(s.remainingKm, 480);
    assert.equal(s.effectiveDays, 9);
    assert.equal(s.urgency, 'due');
    assert.ok(s.remainingDays !== null && s.remainingDays > 300);
  });

  test('time comes first when the car is barely driven', () => {
    const s = serviceStatus(item({ lastDoneKm: 148_000, lastDoneDate: '2026-01-03' }), ctx);
    assert.equal(s.remainingDays, 21);
    assert.equal(s.effectiveDays, 21);
    assert.equal(s.urgency, 'soon');
  });

  test('overdue by distance', () => {
    const s = serviceStatus(item({ lastDoneKm: 130_000, lastDoneDate: '2026-10-01' }), ctx);
    assert.equal(s.remainingKm, -3_320);
    assert.equal(s.urgency, 'overdue');
    assert.ok(s.progress > 1);
  });

  test('overdue by date', () => {
    const s = serviceStatus(item({ lastDoneKm: 148_000, lastDoneDate: '2025-12-01' }), ctx);
    assert.equal(s.remainingDays, -12);
    assert.equal(s.urgency, 'overdue');
  });

  test('time-only service (insurance) has no distance', () => {
    const s = serviceStatus(
      item({ kind: 'insurance', intervalKm: undefined, intervalMonths: 12, lastDoneDate: '2026-03-01' }),
      ctx,
    );
    assert.equal(s.remainingKm, null);
    assert.equal(s.remainingDays, 78);
    assert.equal(s.urgency, 'ok');
  });

  test('distance-only service has no calendar limit', () => {
    const s = serviceStatus(item({ intervalMonths: undefined, lastDoneKm: 140_000 }), ctx);
    assert.equal(s.remainingDays, null);
    assert.equal(s.remainingKm, 6_680);
    assert.equal(s.effectiveDays, 133);
  });

  test('progress takes the larger of distance and time share', () => {
    const s = serviceStatus(item({ intervalKm: 10_000, lastDoneKm: 143_320, lastDoneDate: '2026-12-13' }), ctx);
    assert.equal(s.progress, 0.5);
  });

  test('just serviced → progress 0, ok', () => {
    const s = serviceStatus(item({ lastDoneKm: 148_320, lastDoneDate: today }), ctx);
    assert.equal(s.progress, 0);
    assert.equal(s.urgency, 'ok');
  });

  test('rejects an item with no interval at all', () => {
    assert.throws(() => serviceStatus(item({ intervalKm: undefined, intervalMonths: undefined }), ctx));
  });
});

describe('serviceStatuses', () => {
  test('sorted most urgent first', () => {
    const statuses = serviceStatuses(
      [
        item({ id: 'fine', lastDoneKm: 148_000, lastDoneDate: '2026-12-01' }),
        item({ id: 'late', lastDoneKm: 130_000 }),
        item({ id: 'soon', lastDoneKm: 148_000, lastDoneDate: '2026-01-03' }),
      ],
      ctx,
    );
    assert.deepEqual(
      statuses.map((s) => s.item.id),
      ['late', 'soon', 'fine'],
    );
  });
});

describe('markServiceDone', () => {
  test('restarts the interval from now without touching the rest', () => {
    const before = item({ lastDoneKm: 130_000, lastDoneDate: '2025-01-01' });
    const after = markServiceDone(before, 148_320, today);
    assert.equal(after.lastDoneKm, 148_320);
    assert.equal(after.lastDoneDate, today);
    assert.equal(after.intervalKm, before.intervalKm);
    assert.equal(before.lastDoneKm, 130_000, 'does not mutate the input');
    assert.equal(serviceStatus(after, ctx).urgency, 'ok');
  });
});
