import { offerActive, offerPrice } from '../lib/promotion';
import { formatUSD } from '../data/products';
const active = offerActive();
document.querySelectorAll<HTMLElement>('[data-offer-price]').forEach(el => {
  const price = Number(el.dataset.basePrice);
  el.textContent = formatUSD(offerPrice(price));
});
document.querySelectorAll<HTMLElement>('[data-offer-original], [data-offer-sticker]').forEach(el => { el.hidden = !active; });
