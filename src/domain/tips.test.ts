import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { pickTip } from './tips.ts';
import type { Tip } from './types.ts';

const tips: Tip[] = ['a', 'b', 'c'].map((id) => ({ id, title: id, body: id }));

describe('pickTip', () => {
  test('never repeats the previous tip', () => {
    for (let i = 0; i < 50; i++) {
      const r = i / 50;
      assert.notEqual(pickTip(tips, 'b', () => r).id, 'b');
    }
  });

  test('deterministic with an injected random source', () => {
    assert.equal(pickTip(tips, null, () => 0).id, 'a');
    assert.equal(pickTip(tips, null, () => 0.99).id, 'c');
    assert.equal(pickTip(tips, 'a', () => 0).id, 'b');
  });

  test('handles random() returning exactly 1', () => {
    assert.equal(pickTip(tips, null, () => 1).id, 'c');
  });

  test('a single tip is returned even if it was the previous one', () => {
    assert.equal(pickTip([tips[0]!], 'a').id, 'a');
  });

  test('unknown previous id does not shrink the pool', () => {
    assert.equal(pickTip(tips, 'zzz', () => 0.99).id, 'c');
  });

  test('throws on an empty list', () => {
    assert.throws(() => pickTip([], null));
  });
});
