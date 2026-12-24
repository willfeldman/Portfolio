import { curve, type Pt } from "@/lib/rough";
import { type Pen, RCurve } from "@/components/ink/Rough";

// A soft shape from a few points: flat marker color a little off its own line.
export function Blob({ points, fill, shade, off = [3, 3], ...pen }: Pen & { points: Pt[]; shade?: string; off?: Pt }) {
  const ring: Pt[] = [...points, points[0]];
  return (
    <g>
      <path d={curve(ring, { rough: 0, passes: 1 })} fill={fill} transform={`translate(${off[0]} ${off[1]})`} />
      <RCurve points={ring} fill={shade} {...pen} />
    </g>
  );
}

export const mirror = (points: Pt[], cx: number): Pt[] => points.map(([x, y]): Pt => [2 * cx - x, y]).reverse();

// A strip of masking tape.
export function Tape({ className = "" }: { className?: string }) {
  return <span className={`tape ${className}`} aria-hidden="true" />;
}
