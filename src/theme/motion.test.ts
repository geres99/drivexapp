import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { springs } from './motion.ts';

/** Peak overshoot (fraction of the travel) of a damped spring released from rest. */
function overshoot({ damping, stiffness, mass }: { damping: number; stiffness: number; mass: number }): number {
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta >= 1) return 0;
  return Math.exp((-zeta * Math.PI) / Math.sqrt(1 - zeta * zeta));
}

describe('motion springs stay calm', () => {
  test('drawer opening has no visible overshoot', () => {
    assert.ok(overshoot(springs.sheet) <= 0.001, `sheet overshoot ${(overshoot(springs.sheet) * 100).toFixed(2)}%`);
  });

  test('content entering and step transitions settle within 3%', () => {
    assert.ok(overshoot(springs.enter) <= 0.03, `enter overshoot ${(overshoot(springs.enter) * 100).toFixed(2)}%`);
  });

  test('gauges and list reordering do not wobble', () => {
    assert.ok(overshoot(springs.fill) <= 0.005, `fill overshoot ${(overshoot(springs.fill) * 100).toFixed(2)}%`);
  });
});
