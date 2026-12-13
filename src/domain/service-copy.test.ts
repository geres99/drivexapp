import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { describeDue } from './service-copy.ts';
import { status } from './test-fixtures.ts';

const NBSP = ' ';

describe('describeDue', () => {
  test('names the distance when it comes first', () => {
    assert.equal(describeDue(status({ remainingKm: 480, remainingDays: 300, effectiveDays: 9 })), `za 480${NBSP}km`);
  });

  test('names the time when it comes first', () => {
    assert.equal(describeDue(status({ remainingKm: 9_000, remainingDays: 21, effectiveDays: 21 })), `za 3${NBSP}tygodnie`);
  });

  test('time-only service', () => {
    assert.equal(describeDue(status({ remainingKm: null, remainingDays: 78, effectiveDays: 78 })), `za 3${NBSP}miesiące`);
  });

  test('today, tomorrow and right now', () => {
    assert.equal(describeDue(status({ remainingKm: null, remainingDays: 0, effectiveDays: 0 })), 'dziś');
    assert.equal(describeDue(status({ remainingKm: null, remainingDays: 1, effectiveDays: 1 })), 'jutro');
    assert.equal(describeDue(status({ remainingKm: 0, remainingDays: 200, effectiveDays: 0 })), 'teraz');
  });

  test('overdue by distance', () => {
    assert.equal(
      describeDue(status({ remainingKm: -1_200, remainingDays: 40, effectiveDays: -1 })),
      `1${NBSP}200${NBSP}km po terminie`,
    );
  });

  test('overdue by date', () => {
    assert.equal(
      describeDue(status({ remainingKm: 3_000, remainingDays: -5, effectiveDays: -5 })),
      `5${NBSP}dni po terminie`,
    );
    assert.equal(
      describeDue(status({ remainingKm: null, remainingDays: -1, effectiveDays: -1 })),
      `1${NBSP}dzień po terminie`,
    );
  });
});
