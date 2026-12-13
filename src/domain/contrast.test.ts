import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { contrastRatio, parseHex, relativeLuminance, rgbToHex, wcagGrade } from './contrast.ts';

// Colours are built with rgbToHex: raw hex literals are reserved for src/theme.
const white = rgbToHex(255, 255, 255);
const black = rgbToHex(0, 0, 0);
const brandOrange = rgbToHex(234, 88, 12);
const brandNavy = rgbToHex(27, 36, 49);
const grey767676 = rgbToHex(118, 118, 118);

const near = (actual: number, expected: number, eps = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= eps, `expected ≈${expected}, got ${actual}`);

describe('parseHex / rgbToHex', () => {
  test('round trip', () => {
    assert.deepEqual(parseHex(rgbToHex(234, 88, 12)), [234, 88, 12]);
  });
  test('short form expands', () => {
    assert.deepEqual(parseHex(white.slice(0, 4)), [255, 255, 255]);
  });
  test('case-insensitive', () => {
    assert.deepEqual(parseHex(brandOrange.toLowerCase()), [234, 88, 12]);
  });
  test('rgbToHex clamps and rounds', () => {
    assert.equal(rgbToHex(300, -5, 12.6), rgbToHex(255, 0, 13));
  });
  test('rejects anything else, including alpha', () => {
    for (const bad of ['', 'white', white.slice(1), white.slice(0, 3), white.slice(0, 6), `${white}80`]) {
      assert.throws(() => parseHex(bad), `should reject "${bad}"`);
    }
  });
});

describe('relativeLuminance', () => {
  test('black 0, white 1', () => {
    assert.equal(relativeLuminance(black), 0);
    assert.equal(relativeLuminance(white), 1);
  });
});

describe('contrastRatio', () => {
  test('extremes', () => {
    assert.equal(contrastRatio(black, white), 21);
    assert.equal(contrastRatio(brandOrange, brandOrange), 1);
  });
  test('symmetric', () => {
    assert.equal(contrastRatio(brandNavy, brandOrange), contrastRatio(brandOrange, brandNavy));
  });
  test('known reference values', () => {
    near(contrastRatio(grey767676, white), 4.54); // the classic "lightest AA grey on white"
    near(contrastRatio(white, brandOrange), 3.56);
    near(contrastRatio(brandOrange, brandNavy), 4.39);
  });
});

describe('wcagGrade', () => {
  test('thresholds are inclusive', () => {
    assert.equal(wcagGrade(7), 'AAA');
    assert.equal(wcagGrade(6.99), 'AA');
    assert.equal(wcagGrade(4.5), 'AA');
    assert.equal(wcagGrade(4.49), 'AA Large');
    assert.equal(wcagGrade(3), 'AA Large');
    assert.equal(wcagGrade(2.99), 'Fail');
  });
});
