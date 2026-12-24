import { arrow, type Pt, rng } from "@/lib/rough";

// Geometry for the diagram: where the boxes start on wide, middle and small screens, and how an
// arrow finds its way between two of them. Used by the server for the still drawing and by the
// browser while things move. Every layout has its own drawing units; CSS scales them to fit.

export type Box = { x: number; y: number; w: number; h: number };
export type Id = "will" | "settle" | "toast" | "blueport" | "in-reserve" | "atlas" | "supper" | "dock-folders";
export type Edge = { from: Id; to: Id; bend: number };
export type LayoutName = "wide" | "mid" | "small";
export type Layout = { w: number; h: number; boxes: Record<Id, Box>; labels: Record<string, [dx: number, dy: number, width?: number]> };

const b = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

// Boxes are placed by their middle. Labels sit on the middle of their arrow; these move one over
// and set how wide it may run.
export const layouts: Record<LayoutName, Layout> = {
  wide: {
    w: 1240,
    h: 740,
    boxes: {
      will: b(600, 292, 236, 236), settle: b(180, 145, 270, 232), toast: b(150, 480, 238, 208), blueport: b(425, 648, 200, 160),
      "in-reserve": b(985, 118, 208, 178), atlas: b(1122, 345, 200, 176), supper: b(1010, 575, 208, 178), "dock-folders": b(735, 640, 200, 166),
    },
    labels: {},
  },
  mid: {
    w: 720,
    h: 860,
    boxes: {
      will: b(352, 385, 164, 164), settle: b(128, 118, 226, 196), toast: b(116, 420, 202, 178), blueport: b(140, 752, 190, 146),
      "in-reserve": b(570, 118, 186, 162), atlas: b(608, 352, 180, 158), supper: b(580, 600, 186, 162), "dock-folders": b(360, 720, 180, 152),
    },
    labels: { "will-toast": [6, -42, 130], "will-atlas": [0, 26, 110] },
  },
  small: {
    w: 358,
    h: 814,
    boxes: {
      will: b(222, 326, 128, 128), settle: b(88, 84, 172, 156), toast: b(276, 94, 158, 150), blueport: b(66, 312, 128, 122),
      "in-reserve": b(280, 530, 146, 134), atlas: b(82, 520, 146, 132), supper: b(270, 736, 152, 136), "dock-folders": b(88, 732, 150, 128),
    },
    labels: { "will-settle": [-8, 0, 90], "will-toast": [40, 0, 90], "will-in-reserve": [44, 0, 90], "will-atlas": [-34, 0, 90], "will-supper": [6, 92, 170], "will-dock-folders": [-60, 92, 150] },
  },
};

export const edges: Edge[] = [
  { from: "will", to: "settle", bend: -0.16 },
  { from: "will", to: "toast", bend: 0.14 },
  { from: "will", to: "blueport", bend: 0.12 },
  { from: "will", to: "in-reserve", bend: 0.16 },
  { from: "will", to: "atlas", bend: -0.1 },
  { from: "will", to: "supper", bend: -0.16 },
  { from: "will", to: "dock-folders", bend: -0.14 },
];

// The point an arrow bows through: off the middle of the line between two boxes, to one side.
export function elbow(p: Pt, q: Pt, bend: number): Pt {
  return [(p[0] + q[0]) / 2 - (q[1] - p[1]) * bend, (p[1] + q[1]) / 2 + (q[0] - p[0]) * bend];
}

const within = (box: Box, [x, y]: Pt, gap: number) => Math.abs(x - box.x) < box.w / 2 + gap && Math.abs(y - box.y) < box.h / 2 + gap;

// Aims from middle to middle through the elbow, then keeps the part between the two borders.
export function route(from: Box, to: Box, via: Pt): Pt[] | null {
  const at = (t: number): Pt => {
    const u = 1 - t;
    return [u * u * from.x + 2 * u * t * via[0] + t * t * to.x, u * u * from.y + 2 * u * t * via[1] + t * t * to.y];
  };
  let start = 0, end = 1;
  while (start < 1 && within(from, at(start), 7)) start += 0.01;
  while (end > 0 && within(to, at(end), 9)) end -= 0.01;
  if (end - start < 0.16) return null;
  return [0, 0.25, 0.5, 0.75, 1].map((k) => at(start + (end - start) * k));
}

export const arrowPath = (pts: Pt[] | null, seed: number) => (pts ? arrow(pts, { seed, rough: 1.1, head: 15 }) : "");

// A band stretched around some boxes, like a rubber band around pins.
export function band(boxes: Box[], pad: number) {
  const pts: Pt[] = [];
  for (const { x, y, w, h } of boxes)
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
      for (let a = 0; a < 6; a++) pts.push([x + (sx * w) / 2 + Math.cos((a / 6) * Math.PI * 2) * pad, y + (sy * h) / 2 + Math.sin((a / 6) * Math.PI * 2) * pad]);
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (list: Pt[]) => {
    const out: Pt[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [m, n] = out.slice(-2);
        if ((n[0] - m[0]) * (p[1] - m[1]) - (n[1] - m[1]) * (p[0] - m[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  const hull = [...half(pts), ...half([...pts].reverse())];
  const rand = rng(8);
  const d = hull.map((p, i) => {
    const q = hull[(i + 1) % hull.length];
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2].map((v) => Math.round((v + rand() * 3 - 1.5) * 10) / 10);
    return `${i ? "Q" : "M"}${i ? `${Math.round(p[0])} ${Math.round(p[1])} ` : ""}${mid.join(" ")}`;
  });
  const last = boxes.reduce((p, q) => (q.y + q.h / 2 > p.y + p.h / 2 ? q : p));
  return { d: `${d.join("")}Q${Math.round(hull[0][0])} ${Math.round(hull[0][1])} ${d[0].slice(1)}`, low: [last.x, last.y + last.h / 2 + pad] };
}

export const appStore: Id[] = ["in-reserve", "atlas", "supper"];

export const span = (pts: Pt[] | null) => (pts ? Math.hypot(pts[4][0] - pts[0][0], pts[4][1] - pts[0][1]) : 0);

export function still(layout: Layout) {
  const { boxes, labels } = layout;
  return edges.map((e, i) => {
    const p = boxes[e.from], q = boxes[e.to];
    const pts = route(p, q, elbow([p.x, p.y], [q.x, q.y], e.bend));
    const [dx, dy, width = 170] = labels[`${e.from}-${e.to}`] ?? [0, 0];
    return { d: arrowPath(pts, i + 3), label: pts ? [pts[2][0] + dx, pts[2][1] + dy, width] : [-999, 0, width], length: span(pts) };
  });
}
