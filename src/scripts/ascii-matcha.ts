/**
 * Matcha leaves made of letters, drifting like koi in a pond.
 *
 * The section is a grid of small square cells. Each frame, every leaf is
 * sampled onto the grid: a covered cell becomes a tinted tile with a letter
 * whose weight follows how solid the leaf is there (" .:+xX%Z#"). Leaves swim
 * slowly, turning on gentle curves, flutter a little, steer around anything
 * marked [data-ascii-avoid] and away from the pointer. They live in the pond
 * behind the cards (the canvas's parent) and peek out around them.
 * Among them float the matcha set: chawan bowls with a foamy top, chasen
 * whisks, and sprigs of three leaves (the emblem from the Mako logo).
 *
 * Runs only while the section is on screen (motion.ts). With reduced motion it
 * draws one still frame. Purely decorative: the canvas is aria-hidden.
 */
import { initMotion } from './motion';

const RAMP = ' .:+xX%Z#';
/** Light → deep matcha, plus forest for the midrib. */
const TINTS = [
  [222, 236, 176],
  [184, 217, 78],
  [140, 178, 74],
  [92, 138, 58],
];
const FOREST = [36, 58, 41];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Leaf {
  x: number; y: number; a: number; // position (px) and heading (rad)
  len: number; wid: number; // half length / half width (px)
  speed: number; turn: number; phase: number;
  tint: number; kind: Kind;
}

type Kind = 'leaf' | 'sprig' | 'bowl' | 'whisk';
/** Order the shapes appear in; phones take the first six. */
const KINDS: Kind[] = ['bowl', 'leaf', 'whisk', 'sprig', 'leaf', 'bowl', 'whisk', 'leaf', 'sprig', 'leaf'];
/** A sample: density (0–1) and tone (-1 forest, -2 the leaf's own shading, 0–3 a fixed tint). */
type Sample = [number, number];
const NONE: Sample = [0, 0];

const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export function initAsciiMatcha(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  const ctx = canvas?.getContext('2d');
  // the leaves live in the pond behind the cards (the canvas's parent)
  const pond = canvas?.parentElement;
  if (!canvas || !ctx || !pond) return;

  let W = 0, H = 0, cell = 15, cols = 0, rows = 0, dpr = 1;
  let leaves: Leaf[] = [];
  let avoid: DOMRect[] = [];
  let floor = 0; // lowest point leaves swim to: the top of any [data-ascii-floor], else the pond bottom
  let pointer: { x: number; y: number } | null = null;
  // per-cell density and colour, reused every frame
  let dens = new Float32Array(0);
  let col = new Uint8Array(0);
  let clear = new Uint8Array(0);

  const measure = () => {
    const r = pond.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    cell = W < 700 ? 13 : 15;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    dens = new Float32Array(cols * rows);
    col = new Uint8Array(cols * rows * 3);
    clear = new Uint8Array(cols * rows);
    measureRects();
  };

  /** Where the heading and cards are; re-read now and then, as entrances move them. */
  const measureRects = () => {
    const r = pond.getBoundingClientRect();
    clear.fill(0);
    avoid = [...root.querySelectorAll<HTMLElement>('[data-ascii-avoid]')].map((el) => {
      const b = el.getBoundingClientRect();
      return new DOMRect(b.left - r.left, b.top - r.top, b.width, b.height);
    });
    const f = root.querySelector('[data-ascii-floor]')?.getBoundingClientRect();
    floor = f ? f.top - r.top + 40 : H;
    // keep the heading and intro readable: no tiles are drawn over them
    for (const b of avoid) {
      for (let rr = Math.max(0, Math.floor((b.top - 10) / cell)); rr <= Math.min(rows - 1, Math.floor((b.bottom + 10) / cell)); rr++)
        for (let cc = Math.max(0, Math.floor((b.left - 10) / cell)); cc <= Math.min(cols - 1, Math.floor((b.right + 10) / cell)); cc++) clear[rr * cols + cc] = 1;
    }
  };

  const spawn = () => {
    const count = W < 700 ? 6 : KINDS.length;
    leaves = Array.from({ length: count }, (_, i) => {
      const kind = KINDS[i % KINDS.length]!;
      const scale = kind === 'sprig' ? 1.35 : kind === 'bowl' ? 1.7 : kind === 'whisk' ? 1.5 : 1;
      const len = ((W < 700 ? 52 : 78) + hash(i, 3) * (W < 700 ? 22 : 40)) * scale;
      return {
        x: hash(i, 1) * W, y: hash(i, 2) * floor,
        a: hash(i, 4) * Math.PI * 2,
        len, wid: len * 0.42,
        speed: 14 + hash(i, 5) * 12,
        turn: (hash(i, 6) - 0.5) * 0.5,
        phase: hash(i, 7) * 10,
        tint: i % TINTS.length,
        kind,
      };
    });
  };

  /** One leaf in its own frame: u along it (-1 base … 1 tip), v across, scaled by length. */
  const leafAt = (u: number, v: number): Sample => {
    if (u < -1.28 || u > 1) return NONE;
    if (u < -1) return Math.abs(v) < 0.06 ? [0.9, -1] : NONE; // stem
    const half = 0.42 * Math.pow(1 - u * u, 0.75) * (u > 0 ? 1 - u * 0.25 : 1);
    const av = Math.abs(v);
    if (av > half) return NONE;
    if (av < 0.045) return [1, -1]; // midrib
    return [0.35 + 0.65 * (1 - av / half), -2];
  };

  /** The logo sprig: three cupped leaf pairs along a stem. */
  const sprigAt = (u: number, v: number): Sample => {
    if (Math.abs(v) < 0.05 && u > -1.1 && u < 0.9) return [1, -1];
    let best = 0;
    for (const k of [-0.55, 0.05, 0.65]) {
      const du = (u - k) / 0.42;
      for (const side of [-1, 1]) {
        // each leaf of the pair leans out from the stem
        const lu = du * 0.8 + side * v * 0.6;
        const lv = v * 0.8 - side * du * 0.6 - side * 0.28;
        const [d] = leafAt(lu * 1.6, lv * 1.6);
        if (d > best) best = d;
      }
    }
    return best > 0 ? [best, -2] : NONE;
  };

  /** A chawan seen from the side: foamy matcha on top, a round body, a small foot. u across, v down. */
  const bowlAt = (u: number, v: number): Sample => {
    const au = Math.abs(u);
    const top = (u / 0.98) ** 2 + ((v + 0.36) / 0.13) ** 2; // the surface, an ellipse
    if (top < 1) return [0.5 + 0.3 * Math.abs(Math.sin(u * 9 + v * 13)), 1]; // bright frothy matcha
    if (top < 1.6 && v < -0.28) return [1, -1]; // dark rim
    if (v > -0.36 && v < 0.4) {
      const w = Math.sqrt(Math.max(0, 1 - ((v + 0.36) / 0.8) ** 2.4));
      if (au < w) return [0.55 + 0.4 * (au / w) + 0.1 * (v + 0.36), v > 0.12 ? 3 : 2];
    }
    if (v >= 0.32 && v < 0.52 && au < 0.36) return [0.95, -1]; // foot
    return NONE;
  };

  /** A chasen whisk standing up: handle, binding, then a bulb of tines. u across, v down. */
  const whiskAt = (u: number, v: number): Sample => {
    const au = Math.abs(u);
    if (v >= -1 && v < -0.34 && au < 0.13) return Math.abs(v + 0.66) < 0.05 ? [1, -1] : [0.7, 1]; // handle with a node
    if (v >= -0.34 && v < -0.26 && au < 0.18) return [1, -1]; // binding
    if (v >= -0.26 && v < 0.8) {
      const k = (v + 0.26) / 1.06;
      const hw = 0.17 + 0.4 * Math.pow(Math.sin(k * Math.PI), 0.7) * (k < 0.5 ? 1 : 1 - (k - 0.5) * 0.4);
      if (au < hw) {
        const stripe = Math.abs(Math.cos((u / hw) * Math.PI * 2.2));
        const inner = au < hw * 0.4 && k < 0.75;
        return [0.35 + 0.6 * stripe, inner ? 3 : 1];
      }
    }
    return NONE;
  };

  const shapeAt = (kind: Kind, u: number, v: number): Sample =>
    kind === 'leaf' ? leafAt(u, v) : kind === 'sprig' ? sprigAt(u, v) : kind === 'bowl' ? bowlAt(u, v) : whiskAt(u, v);

  const render = (t: number) => {
    dens.fill(0);
    for (const L of leaves) {
      // leaves point where they swim and flutter; the bowl and whisk stay upright and sway
      const upright = L.kind === 'bowl' || L.kind === 'whisk';
      const a = upright ? Math.sin(t * 0.9 + L.phase) * 0.12 : L.a + Math.sin(t * 1.3 + L.phase) * 0.18;
      const ca = Math.cos(a), sa = Math.sin(a);
      const reach = L.len * 1.4;
      const c0 = Math.max(0, Math.floor((L.x - reach) / cell)), c1 = Math.min(cols - 1, Math.ceil((L.x + reach) / cell));
      const r0 = Math.max(0, Math.floor((L.y - reach) / cell)), r1 = Math.min(rows - 1, Math.ceil((L.y + reach) / cell));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const dx = (c + 0.5) * cell - L.x, dy = (r + 0.5) * cell - L.y;
          const u = (dx * ca + dy * sa) / L.len, v = (-dx * sa + dy * ca) / L.len;
          const [d, tn] = shapeAt(L.kind, u, v);
          if (d <= 0) continue;
          // texture that travels with the leaf, so it never flickers
          const grain = 0.75 + 0.25 * hash(Math.round(u * 9), Math.round(v * 9) + L.phase);
          const val = Math.min(1, d * grain);
          const i = r * cols + c;
          if (val <= dens[i]!) continue;
          dens[i] = val;
          // tip lighter, base deeper
          const tone = tn === -1 ? FOREST : tn >= 0 ? TINTS[tn]! : TINTS[Math.min(TINTS.length - 1, Math.max(0, L.tint + (u < -0.3 ? 1 : u > 0.5 ? -1 : 0)))]!;
          col[i * 3] = tone[0]!; col[i * 3 + 1] = tone[1]!; col[i * 3 + 2] = tone[2]!;
        }
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.font = `600 ${Math.round(cell * 0.62)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const g = 1.5; // gap between tiles
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const d = dens[i]!;
        if (d <= 0.02 || clear[i]) continue;
        const R = col[i * 3]!, G = col[i * 3 + 1]!, B = col[i * 3 + 2]!;
        const x = c * cell, y = r * cell;
        ctx.fillStyle = `rgb(${R} ${G} ${B} / ${(0.25 + d * 0.7).toFixed(2)})`;
        ctx.fillRect(x + g / 2, y + g / 2, cell - g, cell - g);
        const ch = RAMP[Math.min(RAMP.length - 1, Math.round(d * (RAMP.length - 1)))]!;
        const dark = R + G + B > 420;
        ctx.fillStyle = dark ? 'rgb(36 58 41 / 0.75)' : 'rgb(255 254 249 / 0.85)';
        ctx.fillText(ch, x + cell / 2, y + cell / 2 + 0.5);
      }
    }
  };

  const steer = (L: Leaf, dt: number, t: number) => {
    // wander on gentle curves
    let target = L.a + L.turn * Math.sin(t * 0.25 + L.phase) * 1.6;
    // make room: turn away from the heading, the cards and the pointer
    const look = L.len * 1.6;
    const ax = L.x + Math.cos(L.a) * look, ay = L.y + Math.sin(L.a) * look;
    const away = (cx: number, cy: number, strength: number) => {
      const want = Math.atan2(ay - cy, ax - cx);
      let diff = want - L.a;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      target = L.a + diff * strength;
    };
    for (const b of avoid) {
      if (ax > b.left - 20 && ax < b.right + 20 && ay > b.top - 20 && ay < b.bottom + 20) {
        away(b.left + b.width / 2, b.top + b.height / 2, 0.9);
      }
    }
    if (pointer && Math.hypot(L.x - pointer.x, L.y - pointer.y) < 170) away(pointer.x, pointer.y, 1.2);
    const diff = Math.atan2(Math.sin(target - L.a), Math.cos(target - L.a));
    L.a += Math.max(-1.4 * dt, Math.min(1.4 * dt, diff));
    const boost = pointer && Math.hypot(L.x - pointer.x, L.y - pointer.y) < 170 ? 2.4 : 1;
    L.x += Math.cos(L.a) * L.speed * boost * dt;
    L.y += Math.sin(L.a) * L.speed * boost * dt;
    // a leaf that drifts over the heading is eased back out of it
    for (const b of avoid) {
      if (L.x > b.left && L.x < b.right && L.y > b.top && L.y < b.bottom) {
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        const d = Math.hypot(L.x - cx, L.y - cy) || 1;
        L.x += ((L.x - cx) / d) * 60 * dt;
        L.y += ((L.y - cy) / d) * 60 * dt;
      }
    }
    // swim off one edge, come back on the other
    const m = L.len * 1.5;
    if (L.x < -m) L.x = W + m; else if (L.x > W + m) L.x = -m;
    if (L.y < -m) L.y = floor + m; else if (L.y > floor + m) L.y = -m;
  };

  let raf = 0, last = 0, t = 0, rectsAt = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    if (t - rectsAt > 1) { rectsAt = t; measureRects(); }
    for (const L of leaves) steer(L, dt, t);
    render(t);
  };

  const sync = () => {
    cancelAnimationFrame(raf);
    raf = 0; last = 0;
    if (root.dataset.playing === 'true' && !reduce.matches) raf = requestAnimationFrame(frame);
    else render(t);
  };

  root.addEventListener('pointermove', (e) => {
    const r = pond.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  root.addEventListener('pointerleave', () => { pointer = null; });

  measure();
  spawn();
  let width = W;
  new ResizeObserver(() => {
    measure();
    if (Math.abs(W - width) > 80) { width = W; spawn(); }
    if (!raf) render(t);
  }).observe(pond);
  root.addEventListener('motionchange', sync);
  reduce.addEventListener('change', sync);
  initMotion(root);
  sync();
}

document.querySelectorAll<HTMLElement>('[data-ascii-field]').forEach(initAsciiMatcha);

export {};
