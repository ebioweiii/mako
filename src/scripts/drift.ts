/**
 * Slow endless drift for a [data-carousel][data-drift] row.
 *
 * Copies of the cards are appended (inert, hidden from assistive tech) so the
 * row loops. The row stays a native scroller: arrows, swipe and trackpad work.
 * Drift waits while the pointer is over the row, focus is inside it, or the
 * visitor has just scrolled it. Pause and off-screen come from motion.ts.
 */
import { initMotion } from './motion';

const SPEED = 26; // px per second
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initDrift(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]');
  if (!track || reduce.matches) return;
  const originals = [...track.children] as HTMLElement[];
  const first = originals[0];
  if (!first) return;

  const loop = () => {
    const copy = track.children[originals.length] as HTMLElement | undefined;
    return copy ? copy.offsetLeft - first.offsetLeft : 0;
  };
  const addSet = () => originals.forEach((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.setAttribute('aria-hidden', 'true');
    c.inert = true;
    track.append(c);
  });
  const fill = () => {
    if (!loop()) addSet();
    while (loop() > 0 && track.scrollWidth - track.clientWidth < loop() * 1.6 && track.children.length < 30) addSet();
    root.dataset.loop = String(loop());
  };
  fill();
  new ResizeObserver(fill).observe(track);

  let hover = false, focus = false, busyUntil = 0, pos = 0, last = 0, raf = 0;
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  root.addEventListener('pointerleave', () => { hover = false; });
  root.addEventListener('focusin', (e) => { focus = (e.target as Element).matches(':focus-visible'); });
  root.addEventListener('focusout', () => { focus = false; });
  const busy = () => { busyUntil = performance.now() + 3500; };
  for (const type of ['pointerdown', 'wheel', 'touchmove', 'keydown']) root.addEventListener(type, busy, { passive: true });

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(50, now - last) / 1000 : 0;
    last = now;
    if (hover || focus || now < busyUntil) {
      if (root.dataset.drifting === 'true') {
        root.dataset.drifting = 'false';
      }
      return;
    }
    if (root.dataset.drifting !== 'true') {
      root.dataset.drifting = 'true';
      track.classList.remove('is-animating');
      pos = track.scrollLeft;
    }
    pos += SPEED * dt;
    const width = loop();
    if (width && pos >= width) pos -= width;
    track.scrollLeft = pos;
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    last = 0;
    root.dataset.drifting = 'false';
    if (root.dataset.playing === 'true') raf = requestAnimationFrame(frame);
  };
  root.addEventListener('motionchange', sync);
  initMotion(root);
  sync();
}

document.querySelectorAll<HTMLElement>('[data-drift]').forEach(initDrift);
