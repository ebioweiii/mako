/**
 * Demo catalogue. All prices and promotional claims are DEMO CONTENT pending
 * merchant review. Amounts are USD dollars (not cents) to stay compatible with
 * the existing `mako-demo-cart-v1` storage format.
 *
 * When Shopify goes live, this file is replaced by the catalog adapter in
 * `src/lib/commerce.ts`; real subscriptions must use Shopify selling plans.
 */

export type SupplyKind = 'subscription' | 'one-time';

export interface Supply {
  slug: string;
  /** Name stored on the cart line. */
  name: string;
  /** Short supply label, e.g. "90-day supply". Derived labels replace the old hardcoded "30 servings". */
  supplyLabel: string;
  /** Option card heading. */
  title: string;
  servings: number;
  kind: SupplyKind;
  /** Amount added to the bag per unit. */
  price: number;
  /** Headline price on the option card. */
  displayPrice: string;
  displayPriceSuffix?: string;
  compareAt?: number;
  billingNote: string;
  perServing?: string;
  badge?: string;
  benefits?: string[];
  defaultSelected?: boolean;
}

/** The product page. /shop is the shop-all grid. */
export const PRODUCT_PATH = '/shop/mako-daily-5g';

export const PRODUCT = {
  id: 'mako-daily-5g',
  name: 'Mako Daily 5G',
  tagline: 'The Daily Health Drink, now stronger with creatine',
  reviewsLabel: '15,000 verified 5-star reviews',
} as const;

export const SUPPLIES: Supply[] = [
  {
    slug: 'daily-5g-90',
    name: 'Mako Daily 5G',
    supplyLabel: '90-day supply',
    title: '90-Day Supply',
    servings: 90,
    kind: 'subscription',
    price: 267,
    displayPrice: '$89',
    displayPriceSuffix: '/mo',
    compareAt: 119,
    billingNote: '$267 billed every 90 days',
    perServing: '$2.97/serving',
    badge: 'Save 25%',
    defaultSelected: true,
    benefits: [
      'Lowest cost per serving – save $90 vs. one-time purchase',
      'Premium Member Gift Included – $22 value',
      'Free shipping – pause or cancel anytime',
      'Unlock exclusive access to The 1 Club rewards',
      'No-risk 90-day money-back guarantee',
    ],
  },
  {
    slug: 'daily-5g-30',
    name: 'Mako Daily 5G',
    supplyLabel: '30-day supply',
    title: '30-Day Supply',
    servings: 30,
    kind: 'subscription',
    price: 99,
    displayPrice: '$99',
    displayPriceSuffix: '/mo',
    compareAt: 119,
    billingNote: '$99 billed every 30 days',
    perServing: '$3.30/serving',
    badge: 'Save 10%',
  },
  {
    slug: 'daily-5g-once',
    name: 'Mako Daily 5G',
    supplyLabel: 'One-time purchase',
    title: 'One-Time Purchase',
    servings: 30,
    kind: 'one-time',
    price: 124,
    displayPrice: '$116',
    billingNote: '$116 + $8 shipping',
  },
];

export const DEFAULT_SUPPLY = SUPPLIES.find((s) => s.defaultSelected) ?? SUPPLIES[0]!;

export function findSupply(slug: string): Supply | undefined {
  return [...SUPPLIES, ...EXTRA_SUPPLIES].find((s) => s.slug === slug);
}

export const MEMBER_GIFT = {
  title: 'Free member gift with first order',
  item: 'Mako Shaker',
} as const;

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** PLACEHOLDER — approved demo product concepts, not a live merchant catalogue. */
export interface ShopProduct {
  id: string;
  name: string;
  category: 'Matcha' | 'Accessories' | 'Kits';
  description: string;
  detail: string;
  size: string;
  price: number;
  supplySlug: string;
  imageKey: 'daily' | 'latte' | 'vanilla' | 'strawberry' | 'shaker' | 'kit';
  imageAlt: string;
  concept: boolean;
}

export const SHOP_PRODUCTS: ShopProduct[] = [
  { id: 'mako-daily-5g', name: 'Mako Daily 5G', category: 'Matcha', description: 'The original matcha + creatine daily ritual.', detail: 'Explore the original Mako Daily 5G with flexible supply options.', size: '30-day subscription', price: 99, supplySlug: 'daily-5g-30', imageKey: 'daily', imageAlt: 'Forest-green Mako Daily 5G tub with a lime wordmark', concept: false },
  { id: 'iced-matcha-latte', name: 'Iced Matcha Latte', category: 'Matcha', description: 'Cool, creamy and made for a slower moment.', detail: 'A layered iced matcha latte concept, with a creamy finish and plenty of ice. A fresh take on the daily ritual.', size: 'One drink', price: 8, supplySlug: 'iced-matcha-latte-once', imageKey: 'latte', imageAlt: 'Tall glass of layered iced green matcha and creamy milk', concept: true },
  { id: 'vanilla-matcha', name: 'Vanilla Matcha', category: 'Matcha', description: 'A softer matcha moment, with a vanilla finish.', detail: 'A vanilla matcha concept in a ribbed glass, finished with a soft cream cap. For the moments you want to take your time.', size: 'One drink', price: 9, supplySlug: 'vanilla-matcha-once', imageKey: 'vanilla', imageAlt: 'Ribbed glass of pale green vanilla matcha with a cream foam cap', concept: true },
  { id: 'strawberry-matcha', name: 'Strawberry Matcha', category: 'Matcha', description: 'Bright strawberry layers meet fresh matcha.', detail: 'A colourful strawberry matcha concept with pink strawberry, creamy milk and green matcha layers. A little colour for your daily ritual.', size: 'One drink', price: 9, supplySlug: 'strawberry-matcha-once', imageKey: 'strawberry', imageAlt: 'Pink strawberry and green matcha latte in a rounded glass', concept: true },
  { id: 'steel-shaker', name: 'Steel Shaker', category: 'Accessories', description: 'Your ritual, ready to take with you.', detail: 'The brushed-steel Mako shaker with a sage-green lid. A simple companion for mixing and taking your ritual on the move.', size: 'One shaker', price: 22, supplySlug: 'steel-shaker-once', imageKey: 'shaker', imageAlt: 'Brushed-steel Mako shaker with a sage-green lid', concept: false },
  { id: 'daily-ritual-kit', name: 'Daily Ritual Kit', category: 'Kits', description: 'One Mako tub. One steel shaker. Your starting point.', detail: 'A starter-kit concept pairing one Mako Daily 5G tub with the steel shaker, styled together as one daily ritual.', size: 'One tub + one shaker', price: 119, supplySlug: 'daily-ritual-kit-once', imageKey: 'kit', imageAlt: 'Mako Daily 5G tub beside a matching steel shaker on a cream background', concept: true },
];

export const EXTRA_SUPPLIES: Supply[] = SHOP_PRODUCTS.filter(p => p.id !== PRODUCT.id).map(p => ({
  slug: p.supplySlug, name: p.name, supplyLabel: p.size, title: 'One-Time Purchase',
  servings: 1, kind: 'one-time', price: p.price, displayPrice: formatUSD(p.price), billingNote: 'One-time purchase',
}));

export function productHref(product: ShopProduct): string {
  return product.id === PRODUCT.id ? `${PRODUCT_PATH}?supply=${product.supplySlug}` : `/shop/${product.id}`;
}

export function productForSupply(slug: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find(p => p.supplySlug === slug) ?? (SUPPLIES.some(s => s.slug === slug) ? SHOP_PRODUCTS[0] : undefined);
}
