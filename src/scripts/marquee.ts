/**
 * Continuous rAF marquee shared by the press strip and the community row.
 *
 * Markup contract inside `root`:
 *   [data-marquee-viewport] > [data-marquee-track] > [data-marquee-group]
 *   optional [data-marquee-toggle] (button) and [data-marquee-label]
 *
 * Copies of the group are added until they cover the viewport plus one group,
 * so the wrap is never visible. Copies are aria-hidden and inert.
 * Auto-pause (hover, focus, offscreen, hidden tab) is separate from the manual
 * Pause/Play state, which hover never overrides. Reduced motion starts paused.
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
  const toggle = root.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
  const label = root.querySelector<HTMLElement>('[data-marquee-label]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let manualPaused = reduce.matches;
  let hoverPaused = false;
  let focusPaused = false;
  let offscreen = false;
  let offset = 0;
  let groupWidth = 0;
  let last = 0;
  let raf = 0;

  root.classList.add('is-enhanced');
  if (toggle) toggle.hidden = false;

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

  const running = () => !manualPaused && !hoverPaused && !focusPaused && !offscreen;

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
    root.dataset.paused = String(manualPaused);
    if (toggle) toggle.setAttribute('aria-pressed', String(manualPaused));
    if (label) label.textContent = manualPaused ? 'Play' : 'Pause';
  }

  viewport.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hoverPaused = true; sync(); } });
  viewport.addEventListener('pointerleave', () => { hoverPaused = false; sync(); });
  viewport.addEventListener('focusin', () => { focusPaused = true; sync(); });
  viewport.addEventListener('focusout', () => { focusPaused = false; sync(); });
  toggle?.addEventListener('click', () => { manualPaused = !manualPaused; sync(); });
  reduce.addEventListener('change', () => { manualPaused = reduce.matches; sync(); });

  new IntersectionObserver(([entry]) => { offscreen = !entry!.isIntersecting; sync(); }).observe(root);
  new ResizeObserver(() => fill()).observe(viewport);
  document.addEventListener('visibilitychange', () => { offscreen = document.hidden; sync(); });

  fill();
  sync();
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
}
