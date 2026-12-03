/**
 * Shared on/off state for ambient motion.
 *
 * A [data-motion] root gets data-playing="true" only while motion is allowed,
 * it is on screen and the tab is visible. CSS and scripts key off that one
 * attribute. Without JS, or with reduced motion, everything stays still.
 */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const started = new WeakSet<HTMLElement>();

export function initMotion(root: HTMLElement): void {
  if (started.has(root)) return;
  started.add(root);
  let visible = false;

  const sync = () => {
    const playing = visible && !reduce.matches && !document.hidden;
    if (root.dataset.playing !== String(playing)) {
      root.dataset.playing = String(playing);
      root.dispatchEvent(new CustomEvent('motionchange', { detail: playing }));
    }
  };

  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver((entries) => { visible = entries.at(-1)!.isIntersecting; sync(); }).observe(root);
  sync();
}

document.querySelectorAll<HTMLElement>('[data-motion]').forEach(initMotion);
