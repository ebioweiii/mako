/**
 * Step carousel: prev/next moves one card with a ~650ms eased scroll.
 * Native touch/trackpad scrolling and scroll-snap remain active; snapping is
 * suspended only while the scripted animation runs, and the animation always
 * lands on an exact snap position, so there is no final jump.
 */

const DURATION = 650;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initCarousel(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]');
  const prev = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
  if (!track || !prev || !next) return;

  let raf = 0;

  const items = () => [...track.children] as HTMLElement[];
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const padStart = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
  const snapPoints = () => items().map((el) => Math.min(maxScroll(), Math.max(0, el.offsetLeft - padStart())));

  /** Width of one set of cards when the row loops (see drift.ts), else 0. */
  const loop = () => Number(root.dataset.loop) || 0;

  function update() {
    if (loop()) {
      prev!.disabled = next!.disabled = false;
      return;
    }
    const x = track!.scrollLeft;
    prev!.disabled = x <= 2;
    next!.disabled = x >= maxScroll() - 2;
  }

  function animateTo(target: number) {
    cancelAnimationFrame(raf);
    if (reduceMotion()) {
      track!.scrollLeft = target;
      update();
      return;
    }
    const start = track!.scrollLeft;
    const delta = target - start;
    if (Math.abs(delta) < 1) return;
    const t0 = performance.now();
    track!.classList.add('is-animating');
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION);
      track!.scrollLeft = start + delta * easeInOutCubic(p);
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        track!.scrollLeft = target;
        // restore snapping on the next frame, already at a snap point
        requestAnimationFrame(() => track!.classList.remove('is-animating'));
        update();
      }
    };
    raf = requestAnimationFrame(step);
  }

  function jump(x: number) {
    track!.classList.add('is-animating');
    track!.scrollLeft = Math.max(0, x);
  }

  function go(dir: 1 | -1) {
    // A looping row first steps onto the matching copy, so there is always room.
    if (loop() && dir < 0 && track!.scrollLeft < loop() * 0.5) jump(track!.scrollLeft + loop());
    else if (loop() && dir > 0 && track!.scrollLeft >= loop() - 4) jump(track!.scrollLeft - loop());
    const x = track!.scrollLeft;
    const points = snapPoints();
    const target =
      dir > 0 ? points.find((p) => p > x + 4) ?? maxScroll() : [...points].reverse().find((p) => p < x - 4) ?? 0;
    animateTo(target);
  }

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  // a user touch/wheel cancels a running animation so the two never fight
  const cancel = () => {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    track!.classList.remove('is-animating');
  };
  track.addEventListener('pointerdown', cancel, { passive: true });
  track.addEventListener('wheel', cancel, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  new ResizeObserver(update).observe(track);
  update();
}

document.querySelectorAll<HTMLElement>('[data-carousel]').forEach(initCarousel);
