/**
 * Section entrances on every page, modelled on the Episode site: headings,
 * copy, cards and controls fade in while rising 48px over 1.1s with an expo
 * ease-out, staggered 80ms when several arrive together. Elements already on
 * screen at load play the same entrance straight away.
 *
 * Only runs when html.do-anim is set (JS on, reduced motion off), so without
 * JS or with reduced motion everything is simply visible. Classes, not inline
 * styles, drive it, and they are removed once an element has arrived, so its
 * own transforms and transitions (hover scale, carousel tilt) are untouched.
 */

/** Each match rises on its own; a match inside another match is skipped. */
const REVEAL = [
  // home
  '.ritual .intro', '.ritual .cards > li', '.winning__copy',
  '.studies__track', '.studies .carousel-controls',
  '.ingredients__title', '.ingredients .facts', '.ingredients .detail',
  '#community [data-marquee-viewport]',
  '.science__head', '.science__track', '.science .carousel-controls',
  '.faqs__content > *',
  // shop
  '.shopall__head > *', '.shopall__toolbar', '.shopall__grid > li', '.shopall__footer',
  '.shop .crumbs', '.product__gallery', '.product__panel', 'section.detail > *',
  // why mako and science
  '.why-hero__copy > *', '.why-hero__visual', '.science-hero > div:first-child > *',
  '.brand-section-head > *', '.brand-kicker', '.brand-heading', '.brand-grid > *', '.why-bento__grid > *',
  '.brand-photo', '.why-story__copy > *', '.formula__grid > *', '.science-sources',
  '.faq-list', '.brand-cta__inner > *',
  '.ritual-timeline__head p', '.ritual-timeline__text', '.ritual-timeline__card',
  '.why-moments__head > *', '.why-moments__card',
  // cart and footer
  '.page__title', '.bag', '.site-footer .cols > .col',
].join(', ');

const STAGGER = 80; // ms between elements that arrive together
const MAX_STAGGERED = 6; // later ones in the same group share the last delay
const DURATION = 1100; // ms, matches the CSS in global.css

function init(): void {
  const root = document.documentElement;
  if (!root.classList.contains('do-anim') || !('IntersectionObserver' in window)) return;

  const items = [...document.querySelectorAll<HTMLElement>(REVEAL)].filter(
    (el) => !el.parentElement?.closest(REVEAL) && !el.closest('[data-hero]'),
  );

  const done = (el: HTMLElement) => {
    el.classList.remove('rv', 'rv-in');
    el.style.removeProperty('--rv-delay');
  };
  const show = (el: HTMLElement, delay: number) => {
    io.unobserve(el);
    el.style.setProperty('--rv-delay', `${delay}ms`);
    el.classList.add('rv-in');
    window.setTimeout(() => done(el), DURATION + delay + 50);
  };

  const io = new IntersectionObserver(
    (entries) => {
      let i = 0;
      entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        // a quick scroll can pass many at once: cap the stagger, and anything
        // already scrolled past shows without waiting its turn
        .forEach((e) => show(e.target as HTMLElement, e.boundingClientRect.bottom < 0 ? 0 : Math.min(i++, MAX_STAGGERED) * STAGGER));
    },
    // fire when the top of an element passes ~90% down the screen
    { rootMargin: '0px 0px -10% 0px' },
  );

  items.forEach((el) => {
    el.classList.add('rv');
    io.observe(el);
  });

  // At the very bottom of a page the last 10% of the screen never scrolls up
  // into the trigger zone, so anything waiting there shows once scrolling ends.
  const atBottom = () => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 2) return;
    [...document.querySelectorAll<HTMLElement>('.rv:not(.rv-in)')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight; })
      .forEach((el, i) => show(el, Math.min(i, MAX_STAGGERED) * STAGGER));
  };
  addEventListener('scroll', atBottom, { passive: true });
  atBottom();

  // Keyboard focus must never land on something still waiting to appear.
  document.addEventListener('focusin', (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>('.rv:not(.rv-in)');
    if (el) { io.unobserve(el); done(el); }
  });

  // Turning reduced motion on mid-visit shows everything at once.
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
    if (!e.matches) return;
    io.disconnect();
    document.querySelectorAll<HTMLElement>('.rv').forEach(done);
  });
}

init();

export {};
