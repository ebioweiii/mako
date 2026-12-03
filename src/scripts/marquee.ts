/**
 * Continuous rAF marquee shared by the press strip and the community row.
 *
 * Markup contract inside `root`:
 *   [data-marquee-viewport] > [data-marquee-track] > [data-marquee-group]
 *
 * Copies of the group are added until they cover the viewport plus one group,
 * so the wrap is never visible. Copies are aria-hidden and inert.
 * It waits on hover, focus, off screen and in a hidden tab. With reduced motion
 * it never starts, and the row stays a plain sideways scroller.
 */
export interface MarqueeOptions {
  /** Pixels per second. */
  speed: number;
}

export function initMarquee(root: HTMLElement, { speed }: MarqueeOptions): void {
  const viewport = root.querySelector<HTMLElement>('[data-marquee-viewport]');
  const track = root.querySelector<HTMLElement>('[data-marquee-track]');
  const group = root.querySelector<HTMLElement>('[data-marquee-group]');
  if (!viewport || !track || !group) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (reduce.matches) return;

  let stopped = false;
  let hoverPaused = false;
  let focusPaused = false;
  let offscreen = false;
  let offset = 0;
  let groupWidth = 0;
  let last = 0;
  let raf = 0;

  root.classList.add('is-enhanced');

  function fill() {
    const gap = parseFloat(getComputedStyle(track!).columnGap) || 0;
    groupWidth = group!.getBoundingClientRect().width + gap;
    if (!groupWidth) return;
    const needed = Math.ceil((viewport!.clientWidth + groupWidth) / groupWidth) + 1;
    let copies = track!.querySelectorAll('[data-marquee-group]').length;
    while (copies < needed) {
      const clone = group!.cloneNode(true) as HTMLElement;
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      clone.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
      track!.appendChild(clone);
      copies++;
    }
    offset = offset % groupWidth;
  }

  const running = () => !stopped && !hoverPaused && !focusPaused && !offscreen;

  function frame(now: number) {
    const dt = last ? Math.min(64, now - last) / 1000 : 0;
    last = now;
    offset += speed * dt;
    if (groupWidth && offset >= groupWidth) offset -= groupWidth;
    track!.style.transform = `translate3d(${-offset}px,0,0)`;
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    if (running() && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!running() && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  viewport.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hoverPaused = true; sync(); } });
  viewport.addEventListener('pointerleave', () => { hoverPaused = false; sync(); });
  viewport.addEventListener('focusin', () => { focusPaused = true; sync(); });
  viewport.addEventListener('focusout', () => { focusPaused = false; sync(); });
  reduce.addEventListener('change', () => { stopped = reduce.matches; sync(); });

  new IntersectionObserver(([entry]) => { offscreen = !entry!.isIntersecting; sync(); }).observe(root);
  new ResizeObserver(() => fill()).observe(viewport);
  document.addEventListener('visibilitychange', () => { offscreen = document.hidden; sync(); });

  fill();
  sync();
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
}
