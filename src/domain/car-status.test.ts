import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { carHealth, carStatus, SCORE_PENALTY } from './car-status.ts';
import { status } from './test-fixtures.ts';

describe('carHealth', () => {
  test('one overdue service makes the whole car critical', () => {
    assert.equal(carHealth([status(), status({ urgency: 'overdue' }), status({ urgency: 'soon' })]), 'critical');
  });
  test('due or soon → attention', () => {
    assert.equal(carHealth([status(), status({ urgency: 'due' })]), 'attention');
    assert.equal(carHealth([status(), status({ urgency: 'soon' })]), 'attention');
  });
  test('all ok or nothing tracked → good', () => {
    assert.equal(carHealth([status(), status()]), 'good');
    assert.equal(carHealth([]), 'good');
  });
});

describe('carStatus', () => {
  test('nothing pending → 100', () => {
    const result = carStatus([status(), status()]);
    assert.equal(result.health, 'good');
    assert.equal(result.score, 100);
  });

  test('each pending service takes off its penalty', () => {
    const result = carStatus([status({ urgency: 'due' }), status({ urgency: 'soon' }), status()]);
    assert.equal(result.score, 100 - SCORE_PENALTY.due - SCORE_PENALTY.soon);
  });

  test('one overdue service alone puts the score at or below 50', () => {
    const result = carStatus([status({ urgency: 'overdue' }), status(), status()]);
    assert.equal(result.health, 'critical');
    assert.ok(result.score <= 50);
  });

  test('score never goes below zero', () => {
    const result = carStatus([status({ urgency: 'overdue' }), status({ urgency: 'overdue' }), status({ urgency: 'overdue' })]);
    assert.equal(result.score, 0);
  });

  test('headline is the first (most urgent) status; counts services needing action', () => {
    const first = status({ urgency: 'due' });
    const result = carStatus([first, status({ urgency: 'soon' }), status()]);
    assert.equal(result.headline, first);
    assert.equal(result.needsAttention, 2);
  });

  test('no services', () => {
    assert.deepEqual(carStatus([]), { health: 'good', score: 100, headline: null, needsAttention: 0 });
  });
});
