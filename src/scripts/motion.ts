/**
 * Shared on/off state for ambient motion.
 *
 * Markup: <section data-motion> … <MotionToggle /> … </section>
 * The root gets data-playing="true" only while it should move: motion is
 * allowed, the visitor has not paused it, it is on screen and the tab is
 * visible. CSS and scripts key off that one attribute. Without JS, or with
 * reduced motion, the attribute is never "true" and everything stays still.
 */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const started = new WeakSet<HTMLElement>();

export function initMotion(root: HTMLElement): void {
  if (started.has(root)) return;
  started.add(root);
  const toggle = root.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  const label = root.querySelector<HTMLElement>('[data-motion-label]');
  let paused = false;
  let visible = false;

  const sync = () => {
    root.dataset.paused = String(paused);
    const playing = !paused && visible && !reduce.matches && !document.hidden;
    if (root.dataset.playing !== String(playing)) {
      root.dataset.playing = String(playing);
      root.dispatchEvent(new CustomEvent('motionchange', { detail: playing }));
    }
    if (!toggle) return;
    toggle.hidden = reduce.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    if (label) label.textContent = paused ? 'Play' : 'Pause';
  };

  toggle?.addEventListener('click', () => { paused = !paused; sync(); });
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver((entries) => { visible = entries.at(-1)!.isIntersecting; sync(); }).observe(root);
  sync();
}

document.querySelectorAll<HTMLElement>('[data-motion]').forEach(initMotion);
