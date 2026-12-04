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
  return SUPPLIES.find((s) => s.slug === slug);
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
