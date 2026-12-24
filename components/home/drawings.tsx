"use client";

import { RArrow, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { type Pt, rng } from "@/lib/rough";

// The drawings beside the numbers. They hold no facts of their own: every figure is written out
// as text next to them. "use client" sends them once, as HTML, and not again as React data.

const Art = ({ box, className = "", children }: { box: string; className?: string; children: React.ReactNode }) => (
  <svg className={`svg ${className}`} viewBox={box} aria-hidden="true">
    {children}
  </svg>
);
const ink = { fill: "none", stroke: "var(--ink)", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// Six people, reused with different sweaters. The body takes the color of each <use>.
const hair = [
  "M-16 -4C-19 -22 15 -25 16 -4C8 -12 -6 -13 -16 -4Z",
  "M-15 12C-24 -24 22 -26 15 12C20 -8 6 -12 -4 -11C-14 -9 -16 2 -15 12Z",
  "M-15 -5C-16 -20 15 -21 15 -5C6 -10 -8 -11 -15 -5ZM-7 -19C-9 -31 9 -31 7 -19Z",
  "M-19 -6L19 -6M-14 -7C-13 -22 13 -22 14 -7Z",
  "M-14 4C-12 22 12 22 14 4C8 9 -8 9 -14 4Z",
  "M-17 0C-24 -10 -14 -24 -5 -18C0 -28 16 -20 14 -14C22 -10 18 2 16 0C10 -10 -8 -12 -17 0Z",
];
const tops = ["blue", "red", "yellow", "green", "teal", "violet", "orange"];

export function Crowd({ cols = 17 }: { cols?: number }) {
  const rand = rng(12);
  const people = [0, 1, 2].flatMap((row) =>
    Array.from({ length: cols - (row % 2) }, (_, i) => ({ x: 34 + i * 42 + (row % 2) * 21 + rand() * 10 - 5, y: 44 + row * 44 + rand() * 12 - 6, kind: Math.floor(rand() * 6), top: tops[Math.floor(rand() * 7)], i })),
  );
  return (
    <Art box={`0 0 ${cols * 42 + 24} 190`} className="crowd">
      <defs>
        {hair.map((d, k) => (
          <g key={k} id={`person-${k}`}>
            <path d="M-25 62C-26 28 -14 19 0 19C14 19 26 28 25 62Z" fill="currentColor" stroke="var(--ink)" strokeWidth="2.6" />
            <ellipse rx="15.5" ry="17" fill={`color-mix(in srgb, var(--skin) ${[100, 62, 82, 45, 92, 72][k]}%, var(--hair))`} stroke="var(--ink)" strokeWidth="2.6" />
            <path d={d} fill={["var(--hair)", "#2e2a2a", "var(--orange)", "var(--red)", "var(--hair)", "#2e2a2a"][k]} stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" />
            <path d={k === 4 ? "M-5 -1V0M5 -1V0" : "M-5 -1V0M5 -1V0M-5 6C-2 10 3 10 6 6"} {...ink} stroke="#1e1e1e" strokeWidth="2.8" />
          </g>
        ))}
      </defs>
      {people.map((p, k) => (
        <g key={k} className="crowd__one" style={{ "--i": p.i, color: `var(--${p.top}-fill)` } as React.CSSProperties}>
          <use href={`#person-${p.kind}`} x={Math.round(p.x)} y={Math.round(p.y)} />
        </g>
      ))}
    </Art>
  );
}

// Two stacks of toast, drawn to scale: a slice is the smaller amount.
const Slice = ({ x, y, h, seed }: { x: number; y: number; h: number; seed: number }) => (
  <>
    <rect x={x} y={y} width="112" height={h} rx="7" fill="var(--orange-fill)" />
    <RRect x={x} y={y} w={112} h={h} r={7} seed={seed} sw={2.8} rough={1} />
    {h > 14 && <RLine x1={x + 14} y1={y + h - 8} x2={x + 98} y2={y + h - 8} stroke="var(--orange)" seed={seed + 1} sw={2} />}
  </>
);
export function Slices({ times }: { times: number }) {
  const h = 34, full = Math.floor(times), rest = (times - full) * h;
  const top = 206 - full * (h + 2) - rest;
  return (
    <Art box="0 0 330 240">
      <Slice x={18} y={206 - h} h={h} seed={2} />
      <Slice x={196} y={top} h={rest} seed={5} />
      {Array.from({ length: full }, (_, i) => (
        <Slice key={i} x={196} y={206 - h - i * (h + 2)} h={h} seed={8 + i * 3} />
      ))}
      <RLine x1={0} y1={210} x2={326} y2={210} seed={9} sw={3} />
      <RArrow points={[[74, 156], [96, 86], [176, top + 22]]} seed={6} sw={3} stroke="var(--orange)" head={15} />
      <text x="74" y="234" textAnchor="middle" fontSize="21">Before</text>
      <text x="252" y="234" textAnchor="middle" fontSize="21">After</text>
    </Art>
  );
}

// The phone the apps sit on. The icons are real links laid over it.
export const Phone = () => (
  <Art box="0 0 260 560">
    <rect x="6" y="6" width="248" height="548" rx="46" fill="var(--paper)" />
    <RRect x={6} y={6} w={248} h={548} r={46} seed={5} sw={4.5} rough={1.6} />
    <RRect x={18} y={18} w={224} h={524} r={36} seed={8} sw={2} rough={1} />
    <rect x="96" y="30" width="68" height="19" rx="9.5" fill="var(--ink)" />
    <text x="48" y="47" textAnchor="middle" fontSize="16">9:41</text>
    <RLine x1={92} y1={530} x2={168} y2={530} seed={3} sw={4} />
    <RLine x1={256} y1={150} x2={256} y2={210} seed={3} sw={6} />
    <RLine x1={4} y1={128} x2={4} y2={150} seed={4} sw={6} />
    <RLine x1={4} y1={172} x2={4} y2={210} seed={5} sw={6} />
  </Art>
);

// A laptop with its Dock along the bottom of the screen.
export const Laptop = () => (
  <Art box="0 0 460 300">
    <rect x="50" y="8" width="360" height="236" rx="18" fill="var(--blue-fill)" />
    <RRect x={50} y={8} w={360} h={236} r={18} seed={4} sw={4} rough={1.5} />
    <RPoly points={[[8, 250], [452, 250], [436, 284], [24, 284]]} seed={6} sw={4} fill="var(--gray-fill)" fillStyle="solid" />
    <RLine x1={190} y1={262} x2={270} y2={262} seed={3} sw={3} />
    <path d="M170 34h156a15 15 0 0 1 15 15v96a15 15 0 0 1 -15 15h-66l-12 13l-12 -13h-66a15 15 0 0 1 -15 -15v-96a15 15 0 0 1 15 -15Z" fill="var(--paper)" />
    <RPoly points={[[158, 34], [340, 34], [342, 160], [262, 160], [248, 175], [234, 160], [156, 160]]} seed={7} sw={2.8} />
    {(["orange", "blue", "red", "teal", "yellow", "violet", "green", "red", "blue"] as const).map((c, i) => (
      <g key={i}>
        <rect x={182 + (i % 3) * 50} y={43 + Math.floor(i / 3) * 38} width="30" height="30" rx="8" fill={`var(--${c}-fill)`} />
        <RRect x={182 + (i % 3) * 50} y={43 + Math.floor(i / 3) * 38} w={30} h={30} r={8} seed={30 + i} sw={2.2} rough={0.7} />
      </g>
    ))}
    <rect x="96" y="186" width="268" height="46" rx="13" fill="var(--paper)" />
    <RRect x={96} y={186} w={268} h={46} r={13} seed={9} sw={2.6} rough={1} />
    {(["red", "yellow", "green", "violet", "teal"] as const).map((c, i) => (
      <g key={c}>
        <rect x={106 + (i > 2 ? i + 1 : i) * 42} y="193" width="31" height="31" rx="8" fill={`var(--${c}-fill)`} />
        <RRect x={106 + (i > 2 ? i + 1 : i) * 42} y={193} w={31} h={31} r={8} seed={12 + i} sw={2.2} rough={0.7} />
      </g>
    ))}
  </Art>
);

const RRing = ({ r, seed, sw }: { r: number; seed: number; sw: number }) => <REllipse cx={318} cy={150} w={r * 2} h={r * 2} seed={seed} sw={sw} stroke="#f6f1e7" rough={0.5} />;

// The folding phone with a record playing on its right half.
export const Duo = () => (
  <Art box="0 0 460 300">
    <rect x="42" y="12" width="376" height="272" rx="34" fill="#0f323c" />
    <RRect x={42} y={12} w={376} h={272} r={34} seed={6} sw={4} rough={1.5} />
    <RLine x1={230} y1={14} x2={230} y2={282} seed={4} sw={2.4} stroke="#f6f1e7" />
    <rect x="70" y="42" width="62" height="62" rx="6" fill="#173f4a" stroke="#f6f1e7" strokeWidth="2.4" />
    <path d="M83 80a18 18 0 0 1 36 0Z" fill="#f26b3a" />
    {[126, 156, 186, 216, 246].map((y, i) => (
      <RLine key={y} x1={70} y1={y} x2={[190, 172, 200, 160, 184][i]} y2={y} seed={y} sw={i === 2 ? 9 : 4} stroke={i === 2 ? "#f26b3a" : "#8fb0b8"} />
    ))}
    <g className="duo__disc">
      <circle cx="318" cy="150" r="74" fill="#0b0c0d" />
      <RRing r={74} seed={3} sw={3} />
      <RRing r={58} seed={4} sw={1.6} />
      <RRing r={46} seed={5} sw={1.6} />
      <circle cx="318" cy="150" r="30" fill="#173f4a" />
      <path d="M300 153a18 18 0 0 1 36 0Z" fill="#f26b3a" />
      <RRing r={30} seed={6} sw={2} />
    </g>
    <RLine x1={394} y1={58} x2={366} y2={190} seed={3} sw={6} stroke="#ffffff" rough={0.5} />
    <circle cx="394" cy="58" r="12" fill="#ffffff" />
    <path d="M357 184l16 4l-5 24l-16 -4Z" fill="#ffffff" />
  </Art>
);

const curves: Pt[][] = [[[4, 44], [50, 22], [112, 30]], [[4, 30], [56, 40], [112, 30]], [[4, 18], [52, 42], [112, 32]]];
export const Callout = ({ n, color }: { n: number; color: string }) => (
  <svg className="callout" viewBox="0 0 120 60" aria-hidden="true">
    <RArrow points={curves[n]} seed={n + 4} sw={3} stroke={color} head={13} />
  </svg>
);
