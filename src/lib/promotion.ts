/** Session-only first-order offer; no real checkout or payment is created. */
const KEY = 'mako-welcome-offer';
let claimed = false;
let redeemed = false;
export function offerActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (redeemed || sessionStorage.getItem(KEY) === 'redeemed' || localStorage.getItem('mako-first-demo-order-complete') === '1') return false;
  } catch { /* blocked storage: use page memory */ }
  return claimed || (() => { try { return sessionStorage.getItem(KEY) === 'claimed'; } catch { return false; } })();
}
export function claimOffer(): void {
  try { if (localStorage.getItem('mako-first-demo-order-complete') === '1' || sessionStorage.getItem(KEY) === 'redeemed') return; } catch {}
  if (redeemed) return;
  claimed = true;
  try { sessionStorage.setItem(KEY,'claimed'); } catch {}
}
export function redeemOffer(): void {
  claimed = false; redeemed = true;
  try { sessionStorage.setItem(KEY,'redeemed'); } catch {}
}
export const offerPrice = (price: number): number => offerActive() ? Math.round(price * 75) / 100 : price;
if (typeof window !== 'undefined' && new URLSearchParams(location.search).get('offer') === 'welcome25') claimOffer();
