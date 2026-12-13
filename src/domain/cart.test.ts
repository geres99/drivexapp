import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { cartCount, cartReducer, MAX_QUANTITY, priceCart, quantityOf, savingsVsOem, type Cart } from './cart.ts';
import type { Part } from './types.ts';

const part = (id: string, pricePln: number): Part => ({
  id,
  name: id,
  brand: 'Brand',
  category: 'oils',
  pricePln,
  compatibility: [],
});

describe('cartReducer', () => {
  test('add appends a new line with quantity 1 by default', () => {
    assert.deepEqual(cartReducer([], { type: 'add', partId: 'a' }), [{ partId: 'a', quantity: 1 }]);
  });

  test('add to an existing line increases its quantity, keeps order', () => {
    const cart: Cart = [
      { partId: 'a', quantity: 1 },
      { partId: 'b', quantity: 2 },
    ];
    assert.deepEqual(cartReducer(cart, { type: 'add', partId: 'a', quantity: 2 }), [
      { partId: 'a', quantity: 3 },
      { partId: 'b', quantity: 2 },
    ]);
  });

  test('quantity is capped', () => {
    const cart = cartReducer([{ partId: 'a', quantity: MAX_QUANTITY - 1 }], { type: 'add', partId: 'a', quantity: 5 });
    assert.equal(quantityOf(cart, 'a'), MAX_QUANTITY);
    assert.equal(quantityOf(cartReducer([], { type: 'setQuantity', partId: 'a', quantity: 99 }), 'a'), MAX_QUANTITY);
  });

  test('adding zero or a negative amount changes nothing', () => {
    const cart: Cart = [{ partId: 'a', quantity: 1 }];
    assert.equal(cartReducer(cart, { type: 'add', partId: 'a', quantity: 0 }), cart);
    assert.equal(cartReducer(cart, { type: 'add', partId: 'b', quantity: -2 }), cart);
  });

  test('setQuantity to zero removes the line', () => {
    assert.deepEqual(cartReducer([{ partId: 'a', quantity: 3 }], { type: 'setQuantity', partId: 'a', quantity: 0 }), []);
  });

  test('setQuantity on a missing part adds it', () => {
    assert.deepEqual(cartReducer([], { type: 'setQuantity', partId: 'a', quantity: 2 }), [{ partId: 'a', quantity: 2 }]);
  });

  test('remove and clear', () => {
    const cart: Cart = [
      { partId: 'a', quantity: 1 },
      { partId: 'b', quantity: 1 },
    ];
    assert.deepEqual(cartReducer(cart, { type: 'remove', partId: 'a' }), [{ partId: 'b', quantity: 1 }]);
    assert.deepEqual(cartReducer(cart, { type: 'clear' }), []);
  });

  test('never mutates the previous state', () => {
    const cart: Cart = [{ partId: 'a', quantity: 1 }];
    cartReducer(cart, { type: 'add', partId: 'a' });
    assert.deepEqual(cart, [{ partId: 'a', quantity: 1 }]);
  });
});

describe('cartCount / priceCart', () => {
  const parts = [part('oil', 189), part('filter', 42)];
  const cart: Cart = [
    { partId: 'oil', quantity: 1 },
    { partId: 'filter', quantity: 2 },
    { partId: 'gone', quantity: 1 },
  ];

  test('count sums quantities', () => assert.equal(cartCount(cart), 4));

  test('prices lines and drops parts that no longer exist', () => {
    const priced = priceCart(cart, parts);
    assert.deepEqual(
      priced.lines.map((l) => [l.part.id, l.lineTotal]),
      [
        ['oil', 189],
        ['filter', 84],
      ],
    );
    assert.equal(priced.total, 273);
  });

  test('empty cart', () => {
    assert.equal(cartCount([]), 0);
    assert.deepEqual(priceCart([], parts), { lines: [], total: 0 });
  });
});

describe('savingsVsOem', () => {
  test('sums (original − price) × quantity, ignoring lines without an OEM price', () => {
    const parts = [{ ...part('oil', 189), oemPricePln: 299 }, part('filter', 42)];
    const { lines } = priceCart(
      [
        { partId: 'oil', quantity: 2 },
        { partId: 'filter', quantity: 1 },
      ],
      parts,
    );
    assert.equal(savingsVsOem(lines), 220);
  });
  test('an OEM price lower than ours never counts as negative savings', () => {
    const { lines } = priceCart([{ partId: 'x', quantity: 1 }], [{ ...part('x', 100), oemPricePln: 80 }]);
    assert.equal(savingsVsOem(lines), 0);
  });
});
