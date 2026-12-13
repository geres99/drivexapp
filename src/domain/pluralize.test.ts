import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { formatDuration, formatKm, formatNumberPl, formatPln, pluralFormPl, pluralizePl, WORDS } from './pluralize.ts';

const NBSP = ' ';

describe('pluralFormPl', () => {
  const cases: [number, string][] = [
    [0, 'dni'],
    [1, 'dzień'],
    [2, 'dni'],
    [4, 'dni'],
    [5, 'dni'],
    [12, 'dni'],
    [22, 'dni'],
  ];
  for (const [n, expected] of cases) {
    test(`${n} → ${expected}`, () => assert.equal(pluralFormPl(n, WORDS.day), expected));
  }

  test('few form for 2–4, 22–24, 102–104 but not 12–14 or 112–114', () => {
    const few = [2, 3, 4, 22, 23, 24, 32, 102, 104, 1002];
    const many = [5, 11, 12, 13, 14, 15, 20, 21, 25, 111, 112, 113, 114];
    for (const n of few) assert.equal(pluralFormPl(n, WORDS.week), 'tygodnie', `n=${n}`);
    for (const n of many) assert.equal(pluralFormPl(n, WORDS.week), 'tygodni', `n=${n}`);
    assert.equal(pluralFormPl(1, WORDS.week), 'tydzień');
  });

  test('21 is many, not one', () => assert.equal(pluralFormPl(21, WORDS.part), 'części'));
  test('negative numbers use the absolute value', () => assert.equal(pluralFormPl(-3, WORDS.service), 'serwisy'));
});

describe('formatNumberPl', () => {
  test('groups thousands with a non-breaking space', () => {
    assert.equal(formatNumberPl(148_320), `148${NBSP}320`);
    assert.equal(formatNumberPl(1_200), `1${NBSP}200`);
    assert.equal(formatNumberPl(1_000_000), `1${NBSP}000${NBSP}000`);
  });
  test('leaves small numbers alone and rounds', () => {
    assert.equal(formatNumberPl(480), '480');
    assert.equal(formatNumberPl(0), '0');
    assert.equal(formatNumberPl(999.6), `1${NBSP}000`);
  });
  test('keeps the sign', () => assert.equal(formatNumberPl(-2_500), `-2${NBSP}500`));
});

describe('pluralizePl / formatKm', () => {
  test('joins number and noun with a non-breaking space', () => {
    assert.equal(pluralizePl(5, WORDS.service), `5${NBSP}serwisów`);
    assert.equal(formatKm(15_000), `15${NBSP}000${NBSP}km`);
  });
});

describe('formatPln', () => {
  test('whole złoty with grouping', () => {
    assert.equal(formatPln(1_090), `1${NBSP}090${NBSP}zł`);
    assert.equal(formatPln(42), `42${NBSP}zł`);
  });
});

describe('formatDuration', () => {
  test('days below two weeks', () => {
    assert.equal(formatDuration(1), `1${NBSP}dzień`);
    assert.equal(formatDuration(13), `13${NBSP}dni`);
  });
  test('weeks below two months', () => {
    assert.equal(formatDuration(14), `2${NBSP}tygodnie`);
    assert.equal(formatDuration(35), `5${NBSP}tygodni`);
  });
  test('months above', () => {
    assert.equal(formatDuration(60), `2${NBSP}miesiące`);
    assert.equal(formatDuration(150), `5${NBSP}miesięcy`);
  });
  test('ignores sign', () => assert.equal(formatDuration(-3), `3${NBSP}dni`));
});
