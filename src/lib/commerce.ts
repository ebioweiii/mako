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
import { offerPrice, redeemOffer } from './promotion';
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

export interface DeliveryAddress {
  email: string; name: string; street: string; apartment: string; city: string;
  region: string; postalCode: string; country: string; phone: string;
}
export type CheckoutResult = { ok: true; firstOrder: boolean; items: CartItem[]; total: number; deliveryAddress: DeliveryAddress } | { ok: false; reason: 'empty' | 'address' };

export interface CheckoutAdapter {
  /** Demo: completes locally, takes no payment, ships nothing. */
  placeOrder(address: DeliveryAddress): CheckoutResult;
}

export const catalog: CatalogAdapter = {
  listSupplies: () => [...SUPPLIES, ...EXTRA_SUPPLIES],
  getSupply: findSupply,
};

export const cart: CartAdapter = {
  read: () => demoCart.readCart().map(item => ({...item, price:offerPrice(item.price)})),
  add: (slug, quantity = 1) => {
    const items = demoCart.addToCart(slug,quantity);
    const supply = findSupply(slug);
    if (supply) window.dispatchEvent(new CustomEvent('mako:cart-added',{detail:{slug,name:supply.name}}));
    return items;
  },
  setQuantity: demoCart.setQuantity,
  remove: demoCart.removeItem,
  clear: demoCart.clearCart,
  subtotal: items => demoCart.subtotal(items ?? cart.read()),
  count: demoCart.cartCount,
};

export const checkout: CheckoutAdapter = {
  placeOrder(address) {
    const deliveryAddress = Object.fromEntries(Object.entries(address).map(([key,value]) => [key,value.trim()])) as unknown as DeliveryAddress;
    if (!/^[^\s@]+@[^\s@]+$/.test(deliveryAddress.email) || !deliveryAddress.name || !deliveryAddress.street || !deliveryAddress.city || !deliveryAddress.country) return { ok: false, reason: 'address' };
    const items = cart.read();
    if (!items.length) return { ok: false, reason: 'empty' };
    const total = demoCart.subtotal(items);
    const firstOrder = !demoCart.hasCompletedFirstOrder();
    if (firstOrder) demoCart.markFirstOrderComplete();
    redeemOffer();
    demoCart.clearCart();
    return { ok: true, firstOrder, items, total, deliveryAddress };
  },
};
