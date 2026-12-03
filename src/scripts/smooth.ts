/**
 * Home page scrolling, set up like the Episode site: Lenis glides the wheel
 * scroll and GSAP ScrollTrigger eases each section in. Nothing here runs with
 * reduced motion; touch screens keep their own native scroll.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Sections that open from slightly inset and rounded to full width. */
const BANDS = '.winning, .ingredients, .approach';
/** Panels that grow into place. */
const PANELS = '.winning__visual, .pcamp__frame, .faqs__media';
/** Content that rises in once. */
const RISE = '.ritual .intro, .ritual .cards > li, .winning__copy, .studies__track, .facts, .detail, #community [data-marquee-viewport], .science__head, .science__track, .faqs__title, .faq-list, .approach .h2, .approach .grid';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function start(): () => void {
  const lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    // The offer dialog scrolls by itself.
    prevent: () => document.documentElement.classList.contains('modal-open'),
  });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]:not(.skip-link)');
    if (!link || link.pathname !== location.pathname || link.origin !== location.origin) return;
    const target = link.hash.length > 1 && document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    // Lenis already respects the section's own scroll-margin.
    lenis.scrollTo(target);
    history.pushState(null, '', link.hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };
  document.addEventListener('click', onClick);

  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>(BANDS).forEach((el) =>
      gsap.fromTo(el, { clipPath: 'inset(0% 3% round 32px)' }, {
        clipPath: 'inset(0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 0.8 },
      }));
    gsap.utils.toArray<HTMLElement>(PANELS).forEach((el) =>
      gsap.fromTo(el, { scale: 0.94, y: 40 }, {
        scale: 1, y: 0, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.8 },
      }));
    // Only what is still below the screen, so nothing visible blinks out.
    const below = gsap.utils.toArray<HTMLElement>(RISE).filter((el) => el.getBoundingClientRect().top > innerHeight);
    gsap.set(below, { y: 48, opacity: 0 });
    ScrollTrigger.batch(below, {
      start: 'top 92%', once: true,
      onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true, clearProps: 'transform,opacity' }),
    });
  });
  // Keyboard focus must never land on something still waiting to appear.
  const onFocus = (e: FocusEvent) => {
    const el = (e.target as Element).closest?.(RISE);
    if (el) gsap.set(el, { clearProps: 'transform,opacity' });
  };
  document.addEventListener('focusin', onFocus);
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', refresh);
  document.documentElement.dataset.smooth = 'true';

  return () => {
    delete document.documentElement.dataset.smooth;
    document.removeEventListener('click', onClick);
    document.removeEventListener('focusin', onFocus);
    window.removeEventListener('load', refresh);
    gsap.ticker.remove(tick);
    ctx.revert();
    lenis.destroy();
  };
}

let stop = reduce.matches ? null : start();
reduce.addEventListener('change', () => {
  stop?.();
  stop = reduce.matches ? null : start();
});
