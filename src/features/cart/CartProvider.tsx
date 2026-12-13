import { createContext, use, useReducer, type ReactNode } from 'react';

import { cartCount, cartReducer, MAX_QUANTITY, priceCart, quantityOf, savingsVsOem, type Cart } from '@/domain';
import { parts } from '@/data';
import { haptics } from '@/lib/haptics';

type CartApi = {
  cart: Cart;
  count: number;
  total: number;
  lines: ReturnType<typeof priceCart>['lines'];
  /** How much the cart saves against original (OEM) parts. */
  savingsVsOem: number;
  quantityOf: (partId: string) => number;
  /** True when every one of the parts is already in the cart (e.g. a whole service kit). */
  hasAll: (partIds: readonly string[]) => boolean;
  add: (partId: string) => void;
  /** Adds one of each part (a kit) with a single haptic; parts already at the limit are skipped. */
  addMany: (partIds: readonly string[]) => void;
  setQuantity: (partId: string, quantity: number) => void;
  remove: (partId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);

/** In-memory cart for the session. State transitions live in the domain (`cartReducer`). */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const { lines, total } = priceCart(cart, parts);

  const api: CartApi = {
    cart,
    count: cartCount(cart),
    total,
    lines,
    savingsVsOem: savingsVsOem(lines),
    quantityOf: (partId) => quantityOf(cart, partId),
    hasAll: (partIds) => partIds.every((id) => quantityOf(cart, id) > 0),
    add: (partId) => {
      if (quantityOf(cart, partId) >= MAX_QUANTITY) {
        haptics.warning();
        return;
      }
      haptics.success();
      dispatch({ type: 'add', partId });
    },
    addMany: (partIds) => {
      const addable = partIds.filter((id) => quantityOf(cart, id) < MAX_QUANTITY);
      if (addable.length === 0) {
        haptics.warning();
        return;
      }
      haptics.success();
      for (const partId of addable) dispatch({ type: 'add', partId });
    },
    setQuantity: (partId, quantity) => {
      if (quantity <= 0) haptics.tap();
      else haptics.select();
      dispatch({ type: 'setQuantity', partId, quantity });
    },
    remove: (partId) => {
      haptics.tap();
      dispatch({ type: 'remove', partId });
    },
    clear: () => dispatch({ type: 'clear' }),
  };

  return <CartContext value={api}>{children}</CartContext>;
}

export function useCart(): CartApi {
  const api = use(CartContext);
  if (!api) throw new Error('useCart must be used inside <CartProvider>');
  return api;
}
