// Hand-drawn shapes, in the spirit of Rough.js and Excalidraw: every line is drawn twice, a
// little bowed and a little off. Pure and seeded, so the same drawing comes out on the server
// and in the browser, and a finished drawing ships as plain SVG with no script.

export type Pt = [number, number];

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => Math.round(v * 10) / 10;
type Rand = () => number;
const jitter = (rand: Rand, o: number) => (rand() * 2 - 1) * o;

function stroke(rand: Rand, a: Pt, b: Pt, rough: number, move = true) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const o = rough * Math.min(2, 0.5 + len / 90) * (len > 400 ? 0.7 : 1);
  const at = 0.2 + rand() * 0.2;
  const bowX = (jitter(rand, 1) * o * (b[1] - a[1])) / 200;
  const bowY = (jitter(rand, 1) * o * (a[0] - b[0])) / 200;
  const p = (t: number, k = 1): Pt => [a[0] + (b[0] - a[0]) * t + bowX + jitter(rand, o * k), a[1] + (b[1] - a[1]) * t + bowY + jitter(rand, o * k)];
  const s: Pt = [a[0] + jitter(rand, o * 0.7), a[1] + jitter(rand, o * 0.7)];
  const c1 = p(at), c2 = p(at * 2);
  const e: Pt = [b[0] + jitter(rand, o * 0.7), b[1] + jitter(rand, o * 0.7)];
  return `${move ? `M${n(s[0])} ${n(s[1])}` : ""}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(e[0])} ${n(e[1])}`;
}

export type Opts = { seed?: number; rough?: number; passes?: number };

export function line(x1: number, y1: number, x2: number, y2: number, { seed = 1, rough = 1, passes = 2 }: Opts = {}) {
  const rand = rng(seed);
  return Array.from({ length: passes }, (_, i) => stroke(rand, [x1, y1], [x2, y2], i ? rough * 0.6 : rough)).join("");
}

export function polygon(pts: Pt[], { seed = 1, rough = 1, passes = 2, open = false }: Opts & { open?: boolean } = {}) {
  const rand = rng(seed);
  let d = "";
  for (let k = 0; k < passes; k++)
    for (let i = 0; i < pts.length - (open ? 1 : 0); i++) d += stroke(rand, pts[i], pts[(i + 1) % pts.length], k ? rough * 0.6 : rough);
  return d;
}

export function rect(x: number, y: number, w: number, h: number, { seed = 1, rough = 1, passes = 2, r = 0 }: Opts & { r?: number } = {}) {
  if (!r) return polygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { seed, rough, passes });
  const rand = rng(seed);
  r = Math.min(r, w / 2, h / 2);
  let d = "";
  for (let k = 0; k < passes; k++) {
    const g = k ? rough * 0.6 : rough;
    const j = () => jitter(rand, g);
    d += `M${n(x + r + j())} ${n(y + j())}`;
    const side = (a: Pt, b: Pt, c: Pt, e: Pt) => {
      d += stroke(rand, a, b, g, false) + `Q${n(c[0] + j())} ${n(c[1] + j())} ${n(e[0] + j())} ${n(e[1] + j())}`;
    };
    side([x + r, y], [x + w - r, y], [x + w, y], [x + w, y + r]);
    side([x + w, y + r], [x + w, y + h - r], [x + w, y + h], [x + w - r, y + h]);
    side([x + w - r, y + h], [x + r, y + h], [x, y + h], [x, y + h - r]);
    side([x, y + h - r], [x, y + r], [x, y], [x + r, y]);
  }
  return d;
}

// A smooth line through points (Catmull–Rom), the way a wrist would draw it.
export function curve(pts: Pt[], { seed = 1, rough = 1, passes = 2 }: Opts = {}) {
  const rand = rng(seed);
  let d = "";
  for (let k = 0; k < passes; k++) {
    const g = (k ? 0.6 : 1) * rough;
    const p = pts.map(([x, y]): Pt => [x + jitter(rand, g), y + jitter(rand, g)]);
    d += `M${n(p[0][0])} ${n(p[0][1])}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
      d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
  }
  return d;
}

export function ellipsePoints(cx: number, cy: number, w: number, h: number, steps = 14): Pt[] {
  return Array.from({ length: steps }, (_, i): Pt => {
    const t = (i / steps) * Math.PI * 2;
    return [cx + (Math.cos(t) * w) / 2, cy + (Math.sin(t) * h) / 2];
  });
}

export function ellipse(cx: number, cy: number, w: number, h: number, { seed = 1, rough = 1, passes = 2 }: Opts = {}) {
  const rand = rng(seed);
  let d = "";
  for (let k = 0; k < passes; k++) {
    const start = rand() * Math.PI * 2;
    // Each loop runs a little past its own start, like a circle drawn quickly.
    const pts = Array.from({ length: 12 }, (_, i): Pt => {
      const t = start + (i / 10) * Math.PI * 2;
      return [cx + (Math.cos(t) * w) / 2, cy + (Math.sin(t) * h) / 2];
    });
    d += curve(pts, { seed: rand() * 1e6, rough: rough * 0.9, passes: 1 });
  }
  return d;
}

// Marker shading: parallel lines across a shape.
export function hachure(pts: Pt[], { seed = 1, gap = 8, angle = -41, rough = 0.6 }: { seed?: number; gap?: number; angle?: number; rough?: number } = {}) {
  const rand = rng(seed + 7);
  const a = (angle * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  const turned = pts.map(([x, y]): Pt => [x * cos + y * sin, -x * sin + y * cos]);
  const ys = turned.map((p) => p[1]);
  const back = (x: number, y: number): Pt => [x * cos - y * sin, x * sin + y * cos];
  let d = "";
  for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap) {
    const xs: number[] = [];
    turned.forEach((p, i) => {
      const q = turned[(i + 1) % turned.length];
      if (p[1] <= y !== q[1] <= y) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    });
    xs.sort((m, o) => m - o);
    for (let i = 0; i + 1 < xs.length; i += 2) d += stroke(rand, back(xs[i], y), back(xs[i + 1], y), rough);
  }
  return d;
}

// An arrow along a curve through its points, with a two-stroke head at the end.
export function arrow(pts: Pt[], { seed = 1, rough = 1, head = 13 }: Opts & { head?: number } = {}) {
  const e = pts[pts.length - 1], b = pts[pts.length - 2];
  const t = Math.atan2(e[1] - b[1], e[0] - b[0]);
  const wing = (k: number) => line(e[0], e[1], e[0] - head * Math.cos(t + k), e[1] - head * Math.sin(t + k), { seed: seed + k * 10, rough: rough * 0.5 });
  return curve(pts, { seed, rough }) + wing(0.45) + wing(-0.45);
}

// With a radius, each corner is five points along its curve, so fills stay inside rounded outlines.
export function rectPoints(x: number, y: number, w: number, h: number, r = 0): Pt[] {
  if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const k = Math.min(r, w / 2, h / 2);
  const centers: Pt[] = [[x + w - k, y + k], [x + w - k, y + h - k], [x + k, y + h - k], [x + k, y + k]];
  return centers.flatMap(([cx, cy], corner) =>
    [0, 1, 2, 3, 4].map((i): Pt => {
      const a = ((corner - 1) * Math.PI) / 2 + (i * Math.PI) / 8;
      return [cx + k * Math.cos(a), cy + k * Math.sin(a)];
    }),
  );
}
