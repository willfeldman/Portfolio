import * as rough from "@/lib/rough";
import type { Pt } from "@/lib/rough";

// Drawn shapes for use inside an <svg>. No hooks, so they render on the server.
// Colors are CSS values: use the board's tokens, such as "var(--blue)" and "var(--blue-fill)".
export type Pen = {
  stroke?: string;
  fill?: string;
  fillStyle?: "hachure" | "solid" | "cross";
  seed?: number;
  rough?: number;
  sw?: number;
  gap?: number;
  angle?: number;
  dash?: string;
  className?: string;
  style?: React.CSSProperties;
};

function Shape({ d, pts, stroke = "var(--ink)", fill, fillStyle = "hachure", seed = 1, sw = 2, gap = 8, angle, dash, className, style }: Pen & { d: string; pts?: Pt[] }) {
  return (
    <g className={className} style={style} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {fill && pts && fillStyle === "solid" && <path d={`M${pts.map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join("L")}Z`} fill={fill} />}
      {fill && pts && fillStyle !== "solid" && <path d={rough.hachure(pts, { seed, gap, angle })} stroke={fill} strokeWidth={sw * 1.1} />}
      {fill && pts && fillStyle === "cross" && <path d={rough.hachure(pts, { seed: seed + 1, gap, angle: 41 })} stroke={fill} strokeWidth={sw * 1.1} />}
      {stroke !== "none" && <path d={d} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} />}
    </g>
  );
}

export const RRect = ({ x, y, w, h, r = 0, ...p }: Pen & { x: number; y: number; w: number; h: number; r?: number }) => (
  <Shape {...p} d={rough.rect(x, y, w, h, { seed: p.seed, rough: p.rough, r })} pts={rough.rectPoints(x + 1, y + 1, w - 2, h - 2, r)} />
);
export const REllipse = ({ cx, cy, w, h, ...p }: Pen & { cx: number; cy: number; w: number; h: number }) => (
  <Shape {...p} d={rough.ellipse(cx, cy, w, h, { seed: p.seed, rough: p.rough })} pts={rough.ellipsePoints(cx, cy, w - 2, h - 2, 28)} />
);
export const RPoly = ({ points, open, ...p }: Pen & { points: Pt[]; open?: boolean }) => (
  <Shape {...p} d={rough.polygon(points, { seed: p.seed, rough: p.rough, open })} pts={points} />
);
export const RCurve = ({ points, ...p }: Pen & { points: Pt[] }) => <Shape {...p} d={rough.curve(points, { seed: p.seed, rough: p.rough })} pts={points} />;
export const RLine = ({ x1, y1, x2, y2, ...p }: Pen & { x1: number; y1: number; x2: number; y2: number }) => (
  <Shape {...p} d={rough.line(x1, y1, x2, y2, { seed: p.seed, rough: p.rough })} />
);
export const RArrow = ({ points, head, ...p }: Pen & { points: Pt[]; head?: number }) => <Shape {...p} d={rough.arrow(points, { seed: p.seed, rough: p.rough, head })} />;

// A drawn border for an HTML box of any size: put it first inside an element with class "boxed".
// w and h are the box's rough size in pixels; the drawing stretches to fit and the pen stays even.
export function Frame({ w = 320, h = 200, r = 18, ...p }: Pen & { w?: number; h?: number; r?: number }) {
  return (
    <svg className="frame" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <RRect x={0} y={0} w={w} h={h} r={r} rough={1.3} gap={11} {...p} />
    </svg>
  );
}

// A drawn underline that writes itself in. Wrap the words in <span className="underlined">.
export function Underline({ color = "var(--red)", seed = 3 }: { color?: string; seed?: number }) {
  return (
    <svg className="ink-underline" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d={rough.curve([[3, 11], [90, 6], [190, 9], [297, 5]], { seed, passes: 1 }) + rough.curve([[290, 12], [160, 15], [30, 16]], { seed, passes: 1 }).replace("M", "L")} stroke={color} />
    </svg>
  );
}
