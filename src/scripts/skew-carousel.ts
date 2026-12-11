/**
 * Centred, looping study carousel with a 3D tilt.
 *
 * The row stays a native scroller (swipe, trackpad and keyboard still work).
 * With JS it is centred on one card at a time: that card is marked
 * `.is-active` and is the only one showing its button. Copies of the cards
 * sit before and after the real set, so the row loops without an end.
 *
 * The centred card faces forward; the cards either side turn in towards it
 * (rotateY) and sit further back, and the tilt follows the scroll position, so
 * cards swing round as they slide. It steps to the next card on its own
 * every few seconds, waiting while the pointer or keyboard focus is inside and
 * for a moment after the visitor scrolls. With reduced motion the cards stay
 * flat, there is no autoplay and arrow steps are instant.
 */
import { initMotion } from './motion';

const DURATION = 900; // ms per step
const AUTOPLAY = 4500; // ms between automatic steps
const MAX_TILT = 45; // degrees a neighbouring card turns in
const DEPTH = 420; // px a neighbouring card sits back
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initSkewCarousel(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>('[data-skew-track]');
  const prev = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
  if (!track || !prev || !next) return;
  const originals = [...track.children] as HTMLElement[];
  const n = originals.length;
  if (n < 2) return;

  // [copies][real cards][copies]
  const copy = () =>
    originals.map((el) => {
      const c = el.cloneNode(true) as HTMLElement;
      c.setAttribute('aria-hidden', 'true');
      c.inert = true;
      return c;
    });
  track.prepend(...copy());
  track.append(...copy());
  root.dataset.enhanced = 'true';

  const cards = () => [...track.children] as HTMLElement[];
  const centreOf = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2;
  const setWidth = () => cards()[n]!.offsetLeft - cards()[0]!.offsetLeft;
  const nearest = () => {
    const x = track.scrollLeft;
    let best = 0;
    let dist = Infinity;
    cards().forEach((el, i) => {
      const d = Math.abs(centreOf(el) - x);
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  };

  let active = -1;
  const markActive = () => {
    const i = nearest();
    if (i === active) return;
    active = i;
    cards().forEach((el, j) => el.classList.toggle('is-active', j === i));
  };

  /** Keep the view on the real set by jumping a whole set (looks identical). */
  const recentre = () => {
    const i = nearest();
    if (i >= n && i < 2 * n) return;
    track.classList.add('is-animating');
    track.scrollLeft += i < n ? setWidth() : -setWidth();
    requestAnimationFrame(() => track.classList.remove('is-animating'));
    markActive();
  };

  // ---- stepping ----
  let raf = 0;
  const stop = () => {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    track.classList.remove('is-animating');
  };
  const goTo = (index: number) => {
    stop();
    const target = centreOf(cards()[index]!);
    if (reduce.matches) {
      track.scrollLeft = target;
      markActive();
      recentre();
      return;
    }
    const start = track.scrollLeft;
    const delta = target - start;
    const t0 = performance.now();
    track.classList.add('is-animating');
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION);
      track.scrollLeft = start + delta * ease(p);
      if (p < 1) { raf = requestAnimationFrame(step); return; }
      raf = 0;
      requestAnimationFrame(() => { track.classList.remove('is-animating'); recentre(); });
    };
    raf = requestAnimationFrame(step);
  };
  const go = (dir: 1 | -1) => {
    if (!raf) recentre();
    goTo(Math.max(0, Math.min(cards().length - 1, (raf ? active : nearest()) + dir)));
  };

  prev.addEventListener('click', () => { busy(); go(-1); });
  next.addEventListener('click', () => { busy(); go(1); });
  track.addEventListener('keydown', (e) => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  track.addEventListener('pointerdown', stop, { passive: true });
  track.addEventListener('wheel', stop, { passive: true });

  // ---- 3D tilt: the centred card faces forward, neighbours turn in towards it ----
  let tiltRaf = 0;
  const tilt = () => {
    tiltRaf = 0;
    const list = cards();
    const step = list[1]!.offsetLeft - list[0]!.offsetLeft;
    const x = track.scrollLeft;
    list.forEach((el) => {
      const d = (centreOf(el) - x) / step; // 0 = centred, ±1 = next card along
      if (Math.abs(d) > 2.5) return;
      const k = Math.max(-1, Math.min(1, d));
      el.style.setProperty('--ry', `${(-k * MAX_TILT).toFixed(2)}deg`);
      el.style.setProperty('--tz', `${(-Math.abs(k) * DEPTH).toFixed(1)}px`);
    });
  };
  const queueTilt = () => { if (!reduce.matches && !tiltRaf) tiltRaf = requestAnimationFrame(tilt); };

  let settle = 0;
  track.addEventListener('scroll', () => {
    markActive();
    queueTilt();
    // once a swipe or trackpad scroll settles, step back onto the real set
    clearTimeout(settle);
    settle = window.setTimeout(() => { if (!raf) recentre(); }, 160);
  }, { passive: true });

  // ---- autoplay, paused on hover, focus and just after interaction ----
  let hover = false;
  let focus = false;
  let busyUntil = 0;
  let timer = 0;
  function busy() { busyUntil = performance.now() + AUTOPLAY; }
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  root.addEventListener('pointerleave', () => { hover = false; });
  // a mouse click leaves focus on the arrow; only keyboard focus holds the row
  root.addEventListener('focusin', (e) => { focus = (e.target as Element).matches(':focus-visible'); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget as Node)) focus = false; });
  for (const type of ['pointerdown', 'wheel', 'touchmove', 'keydown']) root.addEventListener(type, busy, { passive: true });

  const tick = () => {
    if (!hover && !focus && performance.now() >= busyUntil && !raf) go(1);
  };
  const sync = () => {
    clearInterval(timer);
    root.dataset.autoplay = String(root.dataset.playing === 'true');
    if (root.dataset.playing === 'true') timer = window.setInterval(tick, AUTOPLAY);
  };
  root.addEventListener('motionchange', sync);

  // ---- start on the featured card ----
  const startAt = Math.max(0, originals.findIndex((el) => el.hasAttribute('data-featured')));
  const place = () => {
    track.classList.add('is-animating');
    track.scrollLeft = centreOf(cards()[n + (active >= 0 ? ((active % n) + n) % n : startAt)]!);
    requestAnimationFrame(() => track.classList.remove('is-animating'));
    markActive();
    queueTilt();
  };
  place();
  let width = track.clientWidth;
  new ResizeObserver(() => {
    if (Math.abs(track.clientWidth - width) < 1) return;
    width = track.clientWidth;
    place();
  }).observe(track);

  initMotion(root);
  sync();
}

document.querySelectorAll<HTMLElement>('[data-skew-carousel]').forEach(initSkewCarousel);
