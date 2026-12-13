import type { Tip } from './types.ts';

/** Returns a value in [0, 1). Injectable so picks are deterministic in tests. */
export type Random = () => number;

/** Random tip, never the same as the previous one (when there is more than one). */
export function pickTip(tips: readonly Tip[], previousId: string | null, random: Random = Math.random): Tip {
  if (tips.length === 0) throw new Error('No tips to pick from');
  const pool = tips.length > 1 ? tips.filter((t) => t.id !== previousId) : tips;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index]!;
}
