/**
 * Commerce boundary. Pages and components talk to these adapters, never to
 * storage or a store API directly. The demo adapters are active now.
 *
 * Future Shopify integration (not implemented, and no credentials needed here):
 *  - CatalogAdapter  -> Storefront API products + selling plans
 *  - CartAdapter     -> Storefront API cart (cartCreate / cartLinesAdd …)
 *  - CheckoutAdapter -> redirect to the cart's checkoutUrl
 * Real subscriptions must be Shopify selling plans; local demo selections must
 * never create recurring billing.
 */

import { SUPPLIES, EXTRA_SUPPLIES, findSupply, type Supply } from '../data/products';
import * as demoCart from './cart';
import type { CartItem } from './cart';

export interface CatalogAdapter {
  listSupplies(): Supply[];
  getSupply(slug: string): Supply | undefined;
}

export interface CartAdapter {
  read(): CartItem[];
  add(slug: string, quantity?: number): CartItem[];
  setQuantity(slug: string, quantity: number): CartItem[];
  remove(slug: string): CartItem[];
  clear(): void;
  subtotal(items?: CartItem[]): number;
  count(items?: CartItem[]): number;
}

export type CheckoutResult = { ok: true; firstOrder: boolean; items: CartItem[]; total: number } | { ok: false; reason: 'empty' };

export interface CheckoutAdapter {
  /** Demo: completes locally, takes no payment, ships nothing. */
  placeOrder(): CheckoutResult;
}

export const catalog: CatalogAdapter = {
  listSupplies: () => [...SUPPLIES, ...EXTRA_SUPPLIES],
  getSupply: findSupply,
};

export const cart: CartAdapter = {
  read: demoCart.readCart,
  add: demoCart.addToCart,
  setQuantity: demoCart.setQuantity,
  remove: demoCart.removeItem,
  clear: demoCart.clearCart,
  subtotal: demoCart.subtotal,
  count: demoCart.cartCount,
};

export const checkout: CheckoutAdapter = {
  placeOrder() {
    const items = demoCart.readCart();
    if (!items.length) return { ok: false, reason: 'empty' };
    const total = demoCart.subtotal(items);
    const firstOrder = !demoCart.hasCompletedFirstOrder();
    if (firstOrder) demoCart.markFirstOrderComplete();
    demoCart.clearCart();
    return { ok: true, firstOrder, items, total };
  },
};
