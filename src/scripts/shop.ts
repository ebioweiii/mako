import { cart, catalog } from '../lib/commerce';

const cards = [...document.querySelectorAll<HTMLElement>('[data-shop-card]')];
const search = document.querySelector<HTMLInputElement>('[data-shop-search]')!;
const size = document.querySelector<HTMLSelectElement>('[data-shop-size]')!;
const count = document.querySelector<HTMLElement>('[data-shop-count]')!;
const empty = document.querySelector<HTMLElement>('[data-shop-empty]')!;
const pages = document.querySelector<HTMLElement>('[data-shop-pages]')!;
const nav = document.querySelector<HTMLElement>('[data-shop-pagination]')!;
const prev = document.querySelector<HTMLButtonElement>('[data-shop-prev]')!;
const next = document.querySelector<HTMLButtonElement>('[data-shop-next]')!;
const normalise = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
let page = 1;

function readURL() {
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') ?? '';
  size.value = params.get('perPage') === '6' ? '6' : '3';
  const requested = Number(params.get('page'));
  page = Number.isFinite(requested) ? Math.max(1, Math.floor(requested)) : 1;
}
function render(scroll = false) {
  const query = normalise(search.value);
  const matches = cards.filter(card => query.split(/\s+/).every(word => normalise(card.dataset.search ?? '').includes(word)));
  const perPage = Number(size.value);
  const totalPages = Math.max(1, Math.ceil(matches.length / perPage));
  page = Math.min(Math.max(page, 1), totalPages);
  const start = (page - 1) * perPage;
  const visible = new Set(matches.slice(start, start + perPage));
  cards.forEach(card => { card.hidden = !visible.has(card); });
  count.textContent = matches.length ? `Showing ${start + 1}–${Math.min(start + perPage, matches.length)} of ${matches.length} products` : '0 products found';
  empty.hidden = matches.length !== 0;
  nav.hidden = totalPages <= 1;
  prev.disabled = page === 1;
  next.disabled = page === totalPages;
  const focusedPage = document.activeElement?.closest<HTMLElement>('[data-shop-page]')?.dataset.shopPage;
  pages.replaceChildren(...Array.from({ length: totalPages }, (_, i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.shopPage = String(i + 1);
    button.textContent = String(i + 1); button.setAttribute('aria-label', `Product page ${i + 1}`);
    if (i + 1 === page) button.setAttribute('aria-current', 'page');
    return button;
  }));
  if (focusedPage) pages.querySelector<HTMLButtonElement>(`[data-shop-page="${page}"]`)?.focus({ preventScroll: true });
  const url = new URL(location.href);
  if (search.value.trim()) url.searchParams.set('q', search.value.trim()); else url.searchParams.delete('q');
  if (page > 1) url.searchParams.set('page', String(page)); else url.searchParams.delete('page');
  if (perPage === 6) url.searchParams.set('perPage', '6'); else url.searchParams.delete('perPage');
  history.replaceState(null, '', url);
  if (scroll) {
    const toolbar = document.querySelector<HTMLElement>('[data-shop-controls]')!;
    window.scrollTo({ top: Math.max(0, toolbar.getBoundingClientRect().top + scrollY - 140), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
}
readURL(); render();
document.querySelector<HTMLElement>('[data-shop-controls]')!.hidden = false;
document.querySelector<HTMLElement>('[data-shop-footer]')!.hidden = false;
search.addEventListener('input', () => { page = 1; render(); });
size.addEventListener('change', () => { page = 1; render(); });
prev.addEventListener('click', () => { page--; render(true); if (prev.disabled) pages.querySelector<HTMLButtonElement>('[aria-current]')?.focus({ preventScroll: true }); });
next.addEventListener('click', () => { page++; render(true); if (next.disabled) pages.querySelector<HTMLButtonElement>('[aria-current]')?.focus({ preventScroll: true }); });
pages.addEventListener('click', event => {
  const target = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-shop-page]');
  if (target) { page = Number(target.dataset.shopPage); render(true); }
});
document.querySelector('[data-shop-reset]')!.addEventListener('click', () => { search.value = ''; page = 1; render(); search.focus(); });
window.addEventListener('popstate', () => { readURL(); render(); });

const status = document.querySelector<HTMLElement>('[data-shop-status]')!;
let timer = 0;
document.querySelectorAll<HTMLButtonElement>('[data-shop-add]').forEach(button => button.addEventListener('click', () => {
  const supply = catalog.getSupply(button.dataset.shopAdd!);
  if (!supply) return;
  const qty = cart.add(supply.slug, 1).find(item => item.slug === supply.slug)?.quantity ?? 1;
  const link = document.createElement('a');
  link.href = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/cart`; link.textContent = 'View bag →';
  status.replaceChildren(`Added ${supply.name} to your bag${qty > 1 ? ` (×${qty})` : ''}. `, link);
  status.classList.add('is-visible');
  window.clearTimeout(timer); timer = window.setTimeout(() => status.classList.remove('is-visible'), 6000);
}));
