/**
 * Demo bag state, persisted in localStorage.
 *
 * Storage format is kept compatible with the Framer build:
 *   mako-demo-cart-v1           -> JSON array of CartItem (price in USD dollars)
 *   mako-first-demo-order-complete -> '1' once a demo order has completed
 *
 * Storage may be unavailable (private mode, blocked site data) or contain
 * invalid data; every access is guarded and falls back to in-memory state.
 */

import { findSupply } from '../data/products';

export const CART_KEY = 'mako-demo-cart-v1';
export const FIRST_ORDER_KEY = 'mako-first-demo-order-complete';
export const CART_EVENT = 'mako:cart-change';

export const MIN_QTY = 1;
export const MAX_QTY = 99;

export interface CartItem {
  name: string;
  slug: string;
  /** USD dollars, not cents. */
  price: number;
  quantity: number;
}

let memoryCart: CartItem[] = [];
let memoryFirstOrder = false;

function storage(): Storage | null {
  try {
    const s = window.localStorage;
    const probe = '__mako_probe__';
    s.setItem(probe, probe);
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function clampQty(value: unknown): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return MIN_QTY;
  return Math.min(MAX_QTY, Math.max(MIN_QTY, n));
}

function sanitizeItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.slug !== 'string' || !r.slug) return null;
  const known = findSupply(r.slug);
  const price = Number(r.price);
  const name = typeof r.name === 'string' && r.name.trim() ? r.name : known?.name;
  if (!name) return null;
  // Prefer catalogue price for known supplies so stale/edited values cannot drift.
  const safePrice = known ? known.price : Number.isFinite(price) && price >= 0 ? price : null;
  if (safePrice === null) return null;
  return { name, slug: r.slug, price: safePrice, quantity: clampQty(r.quantity) };
}

function merge(items: CartItem[]): CartItem[] {
  const map = new Map<string, CartItem>();
  for (const item of items) {
    const existing = map.get(item.slug);
    if (existing) existing.quantity = clampQty(existing.quantity + item.quantity);
    else map.set(item.slug, { ...item });
  }
  return [...map.values()];
}

export function readCart(): CartItem[] {
  const s = storage();
  if (!s) return memoryCart.map((i) => ({ ...i }));
  try {
    const raw = s.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return merge(parsed.map(sanitizeItem).filter((i): i is CartItem => i !== null));
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]): void {
  memoryCart = items.map((i) => ({ ...i }));
  const s = storage();
  if (s) {
    try {
      if (items.length) s.setItem(CART_KEY, JSON.stringify(items));
      else s.removeItem(CART_KEY);
    } catch {
      /* quota or blocked: memory copy still holds the state */
    }
  }
  window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: items }));
}

export function addToCart(slug: string, quantity = 1): CartItem[] {
  const supply = findSupply(slug);
  if (!supply) return readCart();
  const items = readCart();
  const existing = items.find((i) => i.slug === slug);
  if (existing) existing.quantity = clampQty(existing.quantity + quantity);
  else items.push({ name: supply.name, slug, price: supply.price, quantity: clampQty(quantity) });
  writeCart(items);
  return items;
}

export function setQuantity(slug: string, quantity: number): CartItem[] {
  const items = readCart().map((i) => (i.slug === slug ? { ...i, quantity: clampQty(quantity) } : i));
  writeCart(items);
  return items;
}

export function removeItem(slug: string): CartItem[] {
  const items = readCart().filter((i) => i.slug !== slug);
  writeCart(items);
  return items;
}

export function clearCart(): void {
  writeCart([]);
}

export function cartCount(items = readCart()): number {
  return items.reduce((n, i) => n + i.quantity, 0);
}

export function subtotal(items = readCart()): number {
  return Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
}

export function hasCompletedFirstOrder(): boolean {
  const s = storage();
  if (!s) return memoryFirstOrder;
  try {
    return s.getItem(FIRST_ORDER_KEY) === '1';
  } catch {
    return memoryFirstOrder;
  }
}

export function markFirstOrderComplete(): void {
  memoryFirstOrder = true;
  const s = storage();
  try {
    s?.setItem(FIRST_ORDER_KEY, '1');
  } catch {
    /* ignore */
  }
}
