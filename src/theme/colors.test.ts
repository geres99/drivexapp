import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { contrastRatio } from '../domain/contrast.ts';
import { colors, heroHealthColors, statusColors } from './colors.ts';

const AA = 4.5;
/** Large text (≥ 18.66 px bold / 24 px) and non-text UI: icons, fills, borders that carry meaning. */
const AA_LARGE = 3;

function expectContrast(fg: string, bg: string, min: number, label: string) {
  const ratio = contrastRatio(fg, bg);
  assert.ok(ratio >= min, `${label}: ${ratio.toFixed(2)} < ${min}`);
}

describe('main theme meets WCAG AA', () => {
  test('text on every light surface', () => {
    for (const bg of ['background', 'surface', 'surfaceMuted'] as const) {
      for (const fg of ['text', 'textSecondary', 'textTertiary', 'accentText'] as const) {
        expectContrast(colors[fg], colors[bg], AA, `${fg} on ${bg}`);
      }
    }
  });

  test('text on the hero card', () => {
    expectContrast(colors.heroText, colors.hero, AA, 'heroText on hero');
    expectContrast(colors.heroTextSecondary, colors.hero, AA, 'heroTextSecondary on hero');
    expectContrast(colors.heroText, colors.heroRaised, AA, 'heroText on heroRaised');
    for (const [k, c] of Object.entries(heroHealthColors)) expectContrast(c, colors.hero, AA, `health ${k} on hero`);
  });

  test('status colours as text on their tint and on cards', () => {
    for (const [k, { fg, bg }] of Object.entries(statusColors)) {
      expectContrast(fg, bg, AA, `${k} on its tint`);
      expectContrast(fg, colors.surface, AA, `${k} on surface`);
    }
    expectContrast(colors.accentText, colors.accentSoft, AA, 'accentText on accentSoft');
    expectContrast(colors.danger, colors.dangerSoft, AA, 'danger on dangerSoft');
    expectContrast(colors.danger, colors.surface, AA, 'danger on surface');
    expectContrast(colors.danger, colors.background, AA, 'danger on background');
    // Replacement alert: "replace now" price in green inside the red cost box.
    expectContrast(statusColors.ok.fg, colors.dangerSoft, AA, 'ok on dangerSoft');
    expectContrast(colors.textSecondary, colors.dangerSoft, AA, 'textSecondary on dangerSoft');
  });

  test('buttons', () => {
    expectContrast(colors.onPrimary, colors.primary, AA, 'onPrimary on primary');
    expectContrast(colors.onDanger, colors.danger, AA, 'onDanger on danger');
    // White on brand orange is only AA for large text — hence typography.cta for these labels.
    expectContrast(colors.onAccent, colors.accent, AA_LARGE, 'onAccent on accent');
  });

  test('orange fills stand out from what is behind them', () => {
    for (const bg of ['background', 'surface', 'surfaceMuted'] as const) {
      expectContrast(colors.accent, colors[bg], AA_LARGE, `accent on ${bg}`);
    }
    expectContrast(colors.chartBarHighlight, colors.surfaceMuted, AA_LARGE, 'highlighted bar on chart panel');
  });
});
