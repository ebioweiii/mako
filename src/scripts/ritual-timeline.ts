/**
 * Drives the shared Why Mako and Science timeline (RitualTimeline.astro).
 *
 * The rail's fill follows the scroll: its tip sits two thirds of the way down
 * the screen. When the tip passes a step's leaf marker the marker gets
 * `.is-hit`, which plays its pop and ripples; scrolling back above it clears
 * the class so it can play again. With reduced motion the script does nothing
 * and the rail stays full and still.
 */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const ANCHOR = 0.66; // share of the viewport height where the tip sits

function init(root: HTMLElement): void {
  const rail = root.querySelector<HTMLElement>('.ritual-timeline__rail');
  const marks = [...root.querySelectorAll<HTMLElement>('[data-ritual-mark]')];
  if (!rail) return;

  let raf = 0;
  const update = () => {
    raf = 0;
    if (reduce.matches) {
      delete root.dataset.live;
      rail.style.removeProperty('--p');
      marks.forEach((m) => m.classList.remove('is-hit'));
      return;
    }
    root.dataset.live = '';
    const edge = innerHeight * ANCHOR;
    const r = rail.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (edge - r.top) / r.height));
    rail.style.setProperty('--p', p.toFixed(4));
    marks.forEach((m) => {
      const mr = m.getBoundingClientRect();
      m.classList.toggle('is-hit', mr.top + mr.height / 2 <= edge);
    });
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  reduce.addEventListener('change', queue);
  update();
}

document.querySelectorAll<HTMLElement>('[data-ritual-timeline]').forEach(init);

export {};
