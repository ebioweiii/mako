/**
 * Lightweight brand-coloured confetti on a fixed canvas. Ends after
 * `duration` ms (≈4.8s), cleans itself up, and does nothing when the user
 * prefers reduced motion. Returns a stop function.
 */
const COLORS = ['#B8D94E', '#243A29', '#F7F1DF', '#B8D94E', '#FFFEF9'];

export function launchConfetti(duration = 4800): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.confetti = '';
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '70' });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return () => {};
  }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const resize = () => {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const count = Math.min(220, Math.round(innerWidth / 6));
  const pieces = Array.from({ length: count }, () => ({
    x: innerWidth * (0.2 + Math.random() * 0.6),
    y: innerHeight * 0.35 + Math.random() * 40,
    vx: (Math.random() - 0.5) * 11,
    vy: -6 - Math.random() * 9,
    w: 6 + Math.random() * 7,
    h: 8 + Math.random() * 10,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
  }));

  const start = performance.now();
  let raf = 0;
  let stopped = false;
  let endTimer = 0;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(endTimer);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pagehide', stop);
    canvas.remove();
  };

  const frame = (now: number) => {
    const t = now - start;
    if (t >= duration) return stop();
    const fade = t > duration - 900 ? (duration - t) / 900 : 1;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of pieces) {
      p.vy += 0.22;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.color;
      ctx.scale(1, Math.cos(p.r * 2));
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  };
  endTimer = window.setTimeout(stop, duration);
  raf = requestAnimationFrame(frame);
  window.addEventListener('pagehide', stop);
  return stop;
}
