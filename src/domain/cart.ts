import type { Part } from './types.ts';

export type CartLine = { partId: string; quantity: number };
export type Cart = readonly CartLine[];

/** Nobody needs eleven oil filters; also keeps the stepper sane. */
export const MAX_QUANTITY = 10;

export type CartAction =
  | { type: 'add'; partId: string; quantity?: number }
  | { type: 'setQuantity'; partId: string; quantity: number }
  | { type: 'remove'; partId: string }
  | { type: 'clear' };

const clamp = (q: number) => Math.min(MAX_QUANTITY, Math.max(0, Math.trunc(q)));

/** Pure cart state transitions. Lines keep the order in which parts were first added. */
export function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case 'add': {
      const amount = clamp(action.quantity ?? 1);
      if (amount === 0) return cart;
      const existing = cart.find((l) => l.partId === action.partId);
      if (!existing) return [...cart, { partId: action.partId, quantity: amount }];
      return cart.map((l) => (l.partId === action.partId ? { ...l, quantity: clamp(l.quantity + amount) } : l));
    }
    case 'setQuantity': {
      const quantity = clamp(action.quantity);
      if (quantity === 0) return cart.filter((l) => l.partId !== action.partId);
      if (!cart.some((l) => l.partId === action.partId)) return [...cart, { partId: action.partId, quantity }];
      return cart.map((l) => (l.partId === action.partId ? { ...l, quantity } : l));
    }
    case 'remove':
      return cart.filter((l) => l.partId !== action.partId);
    case 'clear':
      return [];
  }
}

export function quantityOf(cart: Cart, partId: string): number {
  return cart.find((l) => l.partId === partId)?.quantity ?? 0;
}

/** Number of items (sum of quantities), as shown on the cart badge. */
export function cartCount(cart: Cart): number {
  return cart.reduce((sum, l) => sum + l.quantity, 0);
}

export type PricedLine = { part: Part; quantity: number; lineTotal: number };

/** Resolves lines against the parts list; lines whose part no longer exists are dropped. */
export function priceCart(cart: Cart, parts: readonly Part[]): { lines: PricedLine[]; total: number } {
  const lines: PricedLine[] = [];
  for (const line of cart) {
    const part = parts.find((p) => p.id === line.partId);
    if (part) lines.push({ part, quantity: line.quantity, lineTotal: part.pricePln * line.quantity });
  }
  return { lines, total: lines.reduce((sum, l) => sum + l.lineTotal, 0) };
}

/** How much the priced lines save against original (OEM) parts; lines without an OEM price add nothing. */
export function savingsVsOem(lines: readonly PricedLine[]): number {
  return lines.reduce((sum, l) => sum + Math.max(0, (l.part.oemPricePln ?? l.part.pricePln) - l.part.pricePln) * l.quantity, 0);
}
