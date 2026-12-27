import * as rough from "@/lib/rough";
import type { Pt } from "@/lib/rough";
import { type Pen, RCurve, REllipse, RPoly, RRect } from "./Rough";

// Marker drawings, one per job and project, by slug, and the shapes they are made of. Each shape gets its seed from where it sits,
// covers what is behind it, and can take a flat wash of color that lands a little off the line.
type Ink = Pen & { wash?: string };
const pen = { sw: 2.6, gap: 5.5, rough: 0.85 };
const seed = (...v: number[]) => Math.abs(Math.round(v.reduce((a, b) => a * 1.7 + b, 3))) + 1;
const off = "translate(1.8 1.6)";

function Under({ wash, children }: { wash?: string; children: React.ReactElement }) {
  return (
    <>
      <g fill="var(--paper)">{children}</g>
      {wash && (
        <g fill={wash} transform={off}>
          {children}
        </g>
      )}
    </>
  );
}

export const Box = ({ wash, x, y, w, h, r = 0, ...p }: Ink & { x: number; y: number; w: number; h: number; r?: number }) => (
  <>
    <Under wash={wash}>
      <rect x={x} y={y} width={w} height={h} rx={r} />
    </Under>
    <RRect {...pen} seed={seed(x, y, w, h)} {...p} x={x} y={y} w={w} h={h} r={r} />
  </>
);
export const Oval = ({ wash, cx, cy, w, h = w, ...p }: Ink & { cx: number; cy: number; w: number; h?: number }) => (
  <>
    <Under wash={wash}>
      <ellipse cx={cx} cy={cy} rx={w / 2} ry={h / 2} />
    </Under>
    <REllipse {...pen} seed={seed(cx, cy, w, h)} {...p} cx={cx} cy={cy} w={w} h={h} />
  </>
);
export const Poly = ({ wash, points, ...p }: Ink & { points: Pt[] }) => (
  <>
    <Under wash={wash}>
      <path d={`M${points.join("L")}Z`} />
    </Under>
    <RPoly {...pen} seed={seed(...points.flat())} {...p} points={points} />
  </>
);
// A closed shape with soft sides. Start it at a corner.
export const Blob = ({ wash, points, ...p }: Ink & { points: Pt[] }) => {
  const loop = [...points, points[0]];
  return (
    <>
      <Under wash={wash}>
        <path d={rough.curve(loop, { rough: 0, passes: 1 })} />
      </Under>
      <RCurve {...pen} seed={seed(...points.flat())} {...p} points={loop} />
    </>
  );
};
export const Line = ({ points, ...p }: Pen & { points: Pt[] }) => <RCurve {...pen} seed={seed(...points.flat())} {...p} points={points} />;
export const Dot = ({ x, y, r = 2.4, c = "var(--ink)" }: { x: number; y: number; r?: number; c?: string }) => <circle cx={x} cy={y} r={r} fill={c} />;

export function Face({ x, y, s = 1, cheeks = true }: { x: number; y: number; s?: number; cheeks?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {cheeks && <ellipse cx={-14} cy={6} rx={4.5} ry={2.8} fill="var(--red)" opacity={0.4} />}
      {cheeks && <ellipse cx={14} cy={6} rx={4.5} ry={2.8} fill="var(--red)" opacity={0.4} />}
      <ellipse cx={-8} cy={0} rx={2.4} ry={3.2} fill="var(--ink)" />
      <ellipse cx={8} cy={0} rx={2.4} ry={3.2} fill="var(--ink)" />
      <Line points={[[-6, 7], [0, 11], [6, 6.5]]} sw={2.4} rough={0.4} />
    </g>
  );
}

const round = (v: number) => Math.round(v * 10) / 10;
const star = (cx: number, cy: number, r: number): Pt[] =>
  Array.from({ length: 10 }, (_, i): Pt => {
    const t = (i / 10) * Math.PI * 2 - Math.PI / 2 + 0.15, k = i % 2 ? r * 0.46 : r;
    return [round(cx + Math.cos(t) * k), round(cy + Math.sin(t) * k)];
  });
const grid = (cols: number, rows: number) => Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as const);
const brights = ["red", "yellow", "blue", "green", "violet", "orange", "teal"].map((c) => `var(--${c}-fill)`);

const drawings: Record<string, React.ReactNode> = {
  settle: (
    <>
      <Oval cx={99} cy={62} w={32} wash="var(--yellow-fill)" stroke="var(--yellow)" />
      {[[99, 38, 100, 30], [83, 45, 78, 38], [114, 44, 119, 37]].map(([a, b, c, d]) => (
        <Line key={a} points={[[a, b], [c, d]]} stroke="var(--yellow)" />
      ))}
      <Blob points={[[3, 95], [6, 84], [30, 74], [58, 70], [88, 76], [117, 72], [118, 95]]} fill="var(--green)" wash="var(--green-fill)" gap={7} sw={2.4} />
      <Line points={[[45, 46], [28, 80]]} sw={3} />
      <Line points={[[47, 46], [48, 84]]} sw={3} />
      <Line points={[[49, 46], [68, 80]]} sw={3} />
      <g transform="translate(47 38) rotate(-13)">
        <Box x={-39} y={-6} w={16} h={12} r={2} wash="var(--gray-fill)" />
        <Box x={-24} y={-9} w={30} h={18} r={2} wash="var(--blue-fill)" />
        <Box x={4} y={-13} w={36} h={26} r={3} wash="var(--blue-fill)" fill="var(--blue)" gap={7} sw={2.8} />
        <Oval cx={41} cy={0} w={9} h={27} />
      </g>
      <Oval cx={47} cy={46} w={8} wash="var(--red-fill)" />
    </>
  ),
  toast: (
    <>
      <Line points={[[26, 30], [18, 24]]} stroke="var(--orange)" />
      <Line points={[[29, 17], [23, 8]]} stroke="var(--orange)" />
      <Line points={[[95, 30], [103, 24]]} stroke="var(--orange)" />
      <Line points={[[92, 17], [98, 8]]} stroke="var(--orange)" />
      <Blob points={[[41, 62], [41, 34], [35, 25], [40, 11], [60, 7], [81, 11], [86, 25], [80, 34], [80, 62]]} wash="var(--orange-fill)" sw={3} />
      <Line points={[[46, 56], [47, 33], [42, 24], [46, 16], [60, 13], [75, 16], [79, 24], [74, 33]]} stroke="var(--orange)" sw={1.8} />
      <Face x={60} y={30} s={0.95} />
      <Box x={14} y={52} w={90} h={38} r={13} wash="var(--red-fill)" fill="var(--red)" gap={9} sw={3} />
      <Line points={[[30, 58], [60, 57], [90, 58]]} sw={3.4} />
      <Box x={102} y={62} w={11} h={8} r={3} />
      <Oval cx={29} cy={76} w={11} />
      <Line points={[[29, 76], [32, 72]]} sw={2} />
      <Line points={[[26, 91], [26, 96]]} sw={4} />
      <Line points={[[92, 91], [92, 96]]} sw={4} />
    </>
  ),
  blueport: (
    <>
      <Box x={6} y={7} w={106} h={84} r={8} sw={3} />
      <Line points={[[7, 24], [60, 23], [111, 24]]} />
      {["var(--red)", "var(--yellow)", "var(--green)"].map((c, i) => (
        <Dot key={c} x={16 + i * 9} y={15.5} r={3} c={c} />
      ))}
      <Box x={48} y={11.5} w={54} h={7.5} r={4} sw={1.8} />
      <Line points={[[14, 80], [60, 81], [104, 80]]} sw={2} stroke="var(--border-strong)" />
      <Line points={[[32, 74], [30, 82]]} sw={3.4} />
      <Line points={[[86, 74], [88, 82]]} sw={3.4} />
      <Box x={28} y={34} w={62} h={32} r={9} wash="var(--blue-fill)" fill="var(--blue)" gap={7} />
      <Line points={[[59, 36], [59, 54]]} sw={2} />
      <Box x={30} y={54} w={29} h={13} r={5} wash="var(--blue-fill)" />
      <Box x={59} y={54} w={29} h={13} r={5} wash="var(--blue-fill)" />
      <Box x={18} y={46} w={14} h={29} r={6} wash="var(--blue-fill)" />
      <Box x={86} y={46} w={14} h={29} r={6} wash="var(--blue-fill)" />
      <Line points={[[31, 70], [60, 71], [87, 70]]} />
      <g transform="translate(66 42) rotate(14)">
        <Box x={-8} y={-7} w={15} h={15} r={2} wash="var(--yellow-fill)" sw={2.2} />
      </g>
      <Poly points={[[92, 66], [93, 92], [99, 86], [104, 97], [109, 94], [104, 84], [112, 83]]} sw={2.6} />
    </>
  ),
  wasserstrom: (
    <>
      <g transform="rotate(-5 60 20)">
        <Box x={10} y={10} w={98} h={17} r={2} wash="var(--yellow-fill)" sw={2.8} />
        {Array.from({ length: 12 }, (_, i) => (
          <Line key={i} points={[[17 + i * 7.6, 27], [17 + i * 7.6, i % 3 ? 22 : 17]]} sw={2} rough={0.4} />
        ))}
      </g>
      <Line points={[[18, 48], [18, 94]]} sw={4} />
      <Line points={[[102, 48], [102, 94]]} sw={4} />
      <Box x={27} y={58} w={32} h={19} r={4} wash="var(--gray-fill)" />
      <Line points={[[25, 58], [43, 56], [61, 58]]} />
      <Oval cx={43} cy={54} w={6} h={5} />
      <Box x={70} y={65} w={22} h={12} r={2} wash="var(--red-fill)" />
      <Line points={[[68, 65], [81, 60], [94, 65]]} />
      <Box x={14} y={77} w={92} h={6} r={2} wash="var(--gray-fill)" />
      <Box x={7} y={40} w={106} h={11} r={2} wash="var(--gray-fill)" fill="var(--blue)" gap={9} sw={3} />
    </>
  ),
  "northeastern-its": (
    <>
      <Line points={[[107, 6], [112, 0]]} stroke="var(--red)" />
      <Line points={[[114, 13], [120, 9]]} stroke="var(--red)" />
      <Line points={[[26, 78], [12, 74], [16, 66], [8, 62], [13, 54], [5, 49], [14, 40]]} sw={2.4} />
      <Poly points={[[30, 38], [90, 38], [104, 92], [18, 92]]} wash="var(--red-fill)" sw={3} />
      <Box x={38} y={44} w={44} h={15} r={3} wash="var(--blue-fill)" fill="var(--blue)" gap={7} sw={2.2} />
      {grid(3, 3).map(([c, r]) => (
        <Box key={`${c}${r}`} x={36 + c * 17 - r * 1.5 + c * r * 1.5} y={65 + r * 8.5} w={12} h={5.5} r={2} sw={1.9} />
      ))}
      <Blob points={[[11, 36], [9, 20], [24, 10], [60, 7], [96, 10], [111, 20], [109, 36], [98, 40], [86, 36], [84, 24], [60, 22], [36, 24], [34, 36], [22, 40]]} wash="var(--gray-fill)" fill="var(--red)" gap={9} sw={3} />
    </>
  ),
  pausecircleplay: (
    <>
      <Poly points={[[44, 9], [52, 15], [68, 15], [76, 9], [97, 18], [115, 42], [99, 54], [91, 46], [92, 94], [28, 94], [29, 46], [21, 54], [5, 42], [23, 18]]} wash="var(--ink)" sw={3} />
      <Line points={[[45, 11], [53, 20], [67, 20], [75, 11]]} stroke="var(--paper)" sw={2} />
      <g fill="none" stroke="var(--yellow-fill)">
        <Line points={[[40, 47], [40, 62]]} stroke="var(--red-fill)" sw={4.5} rough={0.5} />
        <Line points={[[47, 47], [47, 62]]} stroke="var(--red-fill)" sw={4.5} rough={0.5} />
        <REllipse cx={62} cy={54.5} w={14} h={14} stroke="var(--yellow-fill)" sw={3.4} rough={0.5} seed={4} />
        <RPoly points={[[76, 46], [76, 63], [89, 54.5]]} stroke="var(--green-fill)" fill="var(--green-fill)" fillStyle="solid" sw={2.6} rough={0.5} seed={5} />
      </g>
      <Line points={[[37, 76], [36, 88]]} stroke="var(--paper)" sw={1.8} />
    </>
  ),
  freelance: (
    <>
      <Box x={6} y={22} w={106} h={70} r={8} wash="var(--violet-fill)" sw={3} />
      <Oval cx={46} cy={57} w={60} wash="var(--ink)" />
      <REllipse cx={46} cy={57} w={46} h={46} stroke="var(--paper)" sw={1.4} seed={3} rough={0.6} />
      <REllipse cx={46} cy={57} w={34} h={34} stroke="var(--paper)" sw={1.4} seed={8} rough={0.6} />
      <Oval cx={46} cy={57} w={20} wash="var(--red-fill)" sw={2} />
      <Dot x={46} y={57} r={2} />
      <Oval cx={96} cy={35} w={15} wash="var(--gray-fill)" />
      <Line points={[[96, 35], [94, 58], [76, 70]]} sw={3.4} />
      <Poly points={[[79, 64], [83, 71], [73, 77], [69, 71]]} wash="var(--yellow-fill)" sw={2.2} />
      <Line points={[[101, 60], [101, 85]]} sw={2} />
      <Box x={95} y={70} w={12} h={7} r={2} wash="var(--yellow-fill)" sw={2.2} />
      <Line points={[[70, 17], [70, 3], [84, 1], [84, 14]]} sw={2.6} rough={0.5} stroke="var(--violet)" />
      <Dot x={67} y={17} r={3.6} c="var(--violet)" />
      <Dot x={81} y={14.5} r={3.6} c="var(--violet)" />
    </>
  ),
  statapile: (
    <>
      {[[40, 9], [48, 19], [56, 12], [64, 25], [72, 15], [80, 8]].map(([x, h]) => (
        <Line key={x} points={[[x, 56 - h], [x, 56 + h]]} stroke="var(--orange)" sw={4.4} rough={0.5} />
      ))}
      <Line points={[[20, 52], [24, 26], [42, 10], [60, 6], [78, 10], [96, 26], [100, 52]]} sw={7} />
      <Line points={[[20, 52], [24, 26], [42, 10], [60, 6], [78, 10], [96, 26], [100, 52]]} sw={2.6} stroke="var(--yellow-fill)" rough={0.4} />
      <Line points={[[20, 78], [27, 92], [47, 92]]} sw={3} />
      <Box x={9} y={46} w={20} h={34} r={9} wash="var(--orange-fill)" fill="var(--orange)" gap={7} sw={3} />
      <Box x={91} y={46} w={20} h={34} r={9} wash="var(--orange-fill)" fill="var(--orange)" gap={7} sw={3} />
      <Oval cx={52} cy={91} w={16} h={10} wash="var(--red-fill)" />
    </>
  ),
  runflat: (
    <>
      <Poly points={[[5, 30], [41, 17], [78, 30], [113, 17], [115, 84], [79, 97], [42, 84], [6, 97]]} wash="var(--teal-fill)" />
      <Poly points={[[41, 17], [78, 30], [79, 97], [42, 84]]} wash="var(--green-fill)" />
      <Line points={[[7, 44], [23, 55], [29, 72], [44, 76], [62, 89]]} stroke="var(--blue)" sw={4} />
      <Line points={[[17, 78], [21, 56], [46, 41], [56, 70], [79, 68], [92, 45]]} dash="4 6" sw={3.2} />
      <Oval cx={17} cy={78} w={11} wash="var(--yellow-fill)" />
      <Blob points={[[92, 48], [72, 25], [76, 10], [92, 4], [108, 11], [111, 25]]} wash="var(--orange-fill)" sw={3} />
      <Face x={92} y={21} s={0.9} />
    </>
  ),
  "dock-folders": (
    <>
      <Box x={5} y={80} w={110} h={17} r={7} wash="var(--gray-fill)" sw={2.6} />
      {[14, 32, 72, 90].map((x, i) => (
        <Box key={x} x={x} y={83} w={11.5} h={10.5} r={3} wash={brights[i + 3]} sw={1.9} />
      ))}
      <Poly points={[[52, 70], [68, 70], [60, 81]]} wash="var(--blue-fill)" />
      <Box x={19} y={3} w={82} h={70} r={16} wash="var(--blue-fill)" sw={3} />
      {grid(3, 3).map(([c, r], i) => (
        <g key={i} transform={i === 4 ? "rotate(-13 60 38)" : i === 8 ? "rotate(9 82 60)" : undefined}>
          <Box x={29 + c * 22} y={11 + r * 19.5} w={17} h={15.5} r={4.5} wash={brights[(i * 3) % 7]} sw={2.2} />
        </g>
      ))}
    </>
  ),
  "in-reserve": (
    <>
      <Line points={[[52, 66], [47, 82], [38, 90]]} sw={3.2} />
      <Line points={[[68, 66], [73, 82], [82, 90]]} sw={3.2} />
      <Line points={[[40, 91], [30, 92]]} sw={5} />
      <Line points={[[80, 91], [90, 92]]} sw={5} />
      <Box x={3} y={33} w={14} h={30} r={5} wash="var(--gray-fill)" sw={3} />
      <Box x={103} y={33} w={14} h={30} r={5} wash="var(--gray-fill)" sw={3} />
      <Box x={16} y={18} w={19} h={60} r={7} wash="var(--blue-fill)" fill="var(--blue)" gap={7} sw={3} />
      <Box x={85} y={18} w={19} h={60} r={7} wash="var(--blue-fill)" fill="var(--blue)" gap={7} sw={3} />
      <Box x={33} y={31} w={54} h={36} r={12} wash="var(--yellow-fill)" sw={3} />
      <Face x={60} y={47} s={1.1} />
      <Line points={[[46, 40], [55, 42]]} sw={2.6} rough={0.4} />
      <Line points={[[74, 40], [65, 42]]} sw={2.6} rough={0.4} />
      <Blob points={[[74, 10], [79, 19], [74, 23], [69, 19]]} wash="var(--blue-fill)" stroke="var(--blue)" sw={2.2} />
    </>
  ),
  atlas: (
    <>
      <Line points={[[14, 62], [4, 54], [6, 42]]} sw={3} />
      <Line points={[[106, 58], [116, 68], [108, 80]]} sw={3} />
      <Line points={[[42, 28], [43, 13], [52, 8], [68, 8], [77, 13], [78, 28]]} sw={6.5} />
      <Line points={[[42, 28], [43, 13], [52, 8], [68, 8], [77, 13], [78, 28]]} sw={2.2} stroke="var(--yellow-fill)" rough={0.4} />
      <Line points={[[32, 86], [32, 95]]} sw={5} />
      <Line points={[[88, 86], [88, 95]]} sw={5} />
      <Box x={13} y={26} w={94} h={62} r={13} wash="var(--orange-fill)" sw={3} />
      <Line points={[[28, 28], [27, 86]]} stroke="var(--orange)" sw={2.4} />
      <Line points={[[92, 28], [93, 86]]} stroke="var(--orange)" sw={2.4} />
      <Face x={60} y={50} s={1.45} />
      <Oval cx={29} cy={74} w={19} wash="var(--blue-fill)" sw={2} />
      <Blob points={[[25, 69], [31, 71], [29, 76], [24, 76]]} stroke="var(--green)" fill="var(--green)" sw={1.4} gap={3} />
      <g transform="rotate(10 92 38)">
        <Box x={81} y={32} w={21} h={13} r={1} wash="var(--red-fill)" sw={2} />
        <Line points={[[82, 38.5], [101, 38.5]]} sw={2.4} stroke="var(--red)" rough={0.4} />
      </g>
      <Poly points={star(88, 76, 8)} wash="var(--yellow-fill)" sw={1.9} rough={0.4} />
    </>
  ),
  needledrop: (
    <>
      <Oval cx={52} cy={54} w={88} h={86} wash="#2e2a2a" sw={3} />
      <Oval cx={52} cy={54} w={66} h={64} stroke="#8a8f94" sw={1.6} />
      <Oval cx={52} cy={54} w={42} h={41} wash="var(--orange-fill)" sw={2.6} />
      <Dot x={45} y={51} r={2.4} />
      <Dot x={59} y={51} r={2.4} />
      <Line points={[[46, 59], [52, 63], [58, 59]]} sw={2.4} />
      <Line points={[[104, 16], [92, 60], [78, 78]]} sw={6} />
      <Line points={[[104, 16], [92, 60], [78, 78]]} sw={2.4} stroke="var(--gray-fill)" rough={0.4} />
      <Poly points={[[82, 70], [90, 77], [78, 91], [69, 83]]} wash="var(--red-fill)" sw={2.6} />
      <Oval cx={104} cy={15} w={20} h={20} wash="var(--teal-fill)" sw={2.8} />
    </>
  ),
  supper: (
    <>
      {[34, 52, 70].map((x, i) => (
        <Line key={x} points={[[x, 36], [x - 6, 28], [x + 5, 19], [x - 2, 10 - (i % 2) * 6]]} stroke="var(--orange)" sw={3} />
      ))}
      <g transform="rotate(-12 86 58)">
        <Box x={84} y={52} w={34} h={11} r={5} wash="var(--orange-fill)" sw={3} />
      </g>
      <Blob points={[[9, 52], [14, 76], [26, 90], [54, 93], [80, 90], [92, 76], [96, 52], [54, 58]]} wash="var(--gray-fill)" fill="var(--ink)" gap={8} sw={3} />
      <Oval cx={52.5} cy={52} w={88} h={25} wash="var(--green-fill)" sw={3} />
      <Blob points={[[22, 50], [32, 44], [47, 46], [54, 52], [44, 59], [28, 58]]} sw={2} />
      <Oval cx={38} cy={51.5} w={14} h={9} wash="var(--yellow-fill)" stroke="var(--yellow)" sw={2} />
      <Oval cx={68} cy={49} w={13} h={8} wash="var(--red-fill)" stroke="var(--red)" sw={2} />
      <Oval cx={79} cy={55} w={12} h={7} wash="var(--red-fill)" stroke="var(--red)" sw={2} />
      <Blob points={[[56, 60], [62, 55], [69, 59], [62, 62]]} stroke="var(--green)" wash="var(--green-fill)" sw={2} />
    </>
  ),
  readu: (
    <>
      <Blob points={[[60, 40], [20, 24], [5, 28], [6, 88], [32, 86], [60, 94], [88, 86], [114, 88], [115, 28], [100, 24]]} wash="var(--violet-fill)" sw={3} />
      <Blob points={[[60, 27], [46, 16], [28, 13], [11, 18], [11, 80], [30, 77], [46, 80], [60, 89]]} sw={3} />
      <Blob points={[[60, 27], [74, 16], [92, 13], [109, 18], [109, 80], [90, 77], [74, 80], [60, 89]]} sw={3} />
      <Line points={[[22, 58], [34, 26], [46, 60]]} stroke="var(--violet)" sw={4.4} />
      <Line points={[[26, 47], [42, 48]]} stroke="var(--violet)" sw={4} />
      <Line points={[[19, 68], [34, 66], [50, 71]]} sw={2} />
      {[30, 40, 50, 60].map((y, i) => (
        <Line key={y} points={[[70, y + 3], [84, y - 1], [i % 2 ? 94 : 101, y]]} sw={2.2} />
      ))}
      <Poly points={[[86, 66], [96, 65], [96, 96], [91, 90], [86, 96]]} wash="var(--red-fill)" fill="var(--red)" gap={5} sw={2.4} />
    </>
  ),
  classmate: (
    <>
      <Box x={14} y={14} w={76} h={80} r={6} wash="var(--yellow-fill)" fill="var(--yellow)" gap={8} sw={3} />
      <Box x={21} y={27} w={62} h={60} r={2} sw={2.2} />
      {[26, 39, 52, 65, 78].map((x) => (
        <Line key={x} points={[[x, 19], [x - 3, 8], [x + 3, 7], [x + 3, 17]]} sw={2.4} rough={0.5} />
      ))}
      {[36, 49, 62, 75].map((y, i) => (
        <g key={y}>
          <Box x={27} y={y - 4} w={8} h={8} r={1} sw={2} />
          <Line points={[[41, y + 1], [i % 2 ? 60 : 74, y]]} sw={2.4} stroke={i < 2 ? "var(--border-strong)" : "var(--ink)"} />
        </g>
      ))}
      <Line points={[[28, 35], [31, 39], [38, 29]]} stroke="var(--green)" sw={3} rough={0.4} />
      <Line points={[[28, 48], [31, 52], [38, 42]]} stroke="var(--green)" sw={3} rough={0.4} />
      <g transform="translate(88 56) rotate(24)">
        <Box x={-6} y={-42} w={12} h={9} r={2} wash="var(--red-fill)" sw={2.4} />
        <Box x={-6} y={-33} w={12} h={54} wash="var(--orange-fill)" sw={2.6} />
        <Line points={[[0, -32], [0, 20]]} sw={1.6} />
        <Poly points={[[-6, 21], [6, 21], [0, 36]]} sw={2.4} />
        <Poly points={[[-2, 31], [2, 31], [0, 36]]} wash="var(--ink)" sw={2} rough={0.2} />
      </g>
    </>
  ),
  "bike-traffic-visualizer": (
    <>
      <Line points={[[2, 90], [40, 91], [118, 89]]} stroke="var(--border-strong)" />
      <Oval cx={27} cy={66} w={44} wash="var(--teal-fill)" sw={3.2} />
      <Oval cx={93} cy={66} w={44} wash="var(--teal-fill)" sw={3.2} />
      {[27, 93].map((x) => (
        <g key={x}>
          <Line points={[[x - 15, 50], [x + 15, 82]]} sw={1.4} />
          <Line points={[[x + 15, 50], [x - 15, 82]]} sw={1.4} />
          <Line points={[[x - 21, 66], [x + 21, 66]]} sw={1.4} />
          <Dot x={x} y={66} r={3} />
        </g>
      ))}
      <Line points={[[27, 66], [44, 34], [80, 32], [56, 67], [27, 66]]} stroke="var(--red)" sw={4} rough={0.5} />
      <Line points={[[56, 67], [40, 25]]} stroke="var(--red)" sw={4} />
      <Line points={[[93, 66], [77, 20]]} stroke="var(--red)" sw={4} />
      <Line points={[[30, 23], [39, 24], [50, 22]]} sw={6} />
      <Line points={[[77, 20], [86, 14], [94, 19], [90, 26]]} sw={3.6} />
      <Oval cx={56} cy={67} w={13} sw={2.6} />
      <Line points={[[50, 75], [62, 59]]} sw={3} />
      <Line points={[[1, 34], [16, 33]]} stroke="var(--teal)" />
      <Line points={[[4, 24], [22, 23]]} stroke="var(--teal)" />
      <Line points={[[2, 14], [12, 14]]} stroke="var(--teal)" />
    </>
  ),
  mentis: (
    <>
      <Line points={[[4, 34], [1, 25], [3, 16], [11, 12], [18, 16], [18, 24], [12, 26], [9, 21]]} stroke="var(--teal)" />
      <Line points={[[116, 30], [119, 21], [117, 12], [109, 8], [102, 12], [102, 20], [108, 22], [111, 17]]} stroke="var(--teal)" />
      <Oval cx={60} cy={54} w={82} h={80} wash="var(--teal-fill)" sw={3.2} />
      <Line points={[[32, 48], [36, 53], [42, 54.5], [47, 53], [50, 48]]} sw={3.6} rough={0.5} />
      <Line points={[[69, 48], [73, 53], [78, 54.5], [84, 53], [88, 48]]} sw={3.6} rough={0.5} />
      <Line points={[[45, 68], [51, 74], [60, 76.5], [69, 74], [75, 67]]} sw={3.6} rough={0.5} />
      <ellipse cx={34} cy={64} rx={6} ry={4} fill="var(--red-fill)" />
      <ellipse cx={86} cy={64} rx={6} ry={4} fill="var(--red-fill)" />
      <Blob points={[[60, 17], [48, 12], [46, 1], [58, 5]]} wash="var(--green-fill)" stroke="var(--green)" />
      <Blob points={[[60, 17], [64, 5], [77, 2], [73, 13]]} wash="var(--green-fill)" stroke="var(--green)" />
    </>
  ),
  "portfolio-website": (
    <>
      <Box x={6} y={7} w={108} h={86} r={8} sw={3} />
      <Line points={[[7, 24], [60, 23], [113, 24]]} />
      {["var(--red)", "var(--yellow)", "var(--green)"].map((c, i) => (
        <Dot key={c} x={16 + i * 9} y={15.5} r={3} c={c} />
      ))}
      <Oval cx={31} cy={45} w={27} wash="var(--skin)" />
      <Blob points={[[18, 42], [18, 32], [30, 28], [43, 33], [44, 42], [34, 36]]} wash="var(--hair)" sw={2.2} />
      <Dot x={27} y={46} r={1.7} />
      <Dot x={36} y={46} r={1.7} />
      <Line points={[[27, 51], [31, 54], [36, 51]]} sw={2} rough={0.3} />
      <Line points={[[54, 37], [76, 36], [100, 38]]} sw={5} />
      <Line points={[[54, 48], [90, 47]]} sw={2.4} stroke="var(--border-strong)" />
      <Line points={[[54, 55], [80, 55]]} sw={2.4} stroke="var(--border-strong)" />
      {["blue", "yellow", "red"].map((c, i) => (
        <Box key={c} x={15 + i * 31} y={65} w={26} h={20} r={3} wash={`var(--${c}-fill)`} fill={`var(--${c})`} gap={7} sw={2.4} />
      ))}
    </>
  ),
  "chrome-commands": (
    <>
      <Blob points={[[12, 86], [22, 12], [32, 5], [88, 5], [98, 12], [109, 86], [100, 95], [22, 95]]} wash="var(--gray-fill)" fill="var(--blue)" gap={9} sw={3} />
      <Box x={27} y={9} w={66} h={62} r={12} sw={3} />
      <Line points={[[12, 86], [30, 69]]} sw={2} />
      <Line points={[[109, 86], [90, 69]]} sw={2} />
      <RPoly points={[[51, 31], [69, 31], [69, 49], [51, 49]]} sw={3.4} seed={3} rough={0.6} stroke="var(--blue)" />
      {[[46, 26], [74, 26], [74, 54], [46, 54]].map(([x, y]) => (
        <Oval key={`${x}${y}`} cx={x} cy={y} w={11} stroke="var(--blue)" sw={3.4} rough={0.5} />
      ))}
    </>
  ),
  "food-reviews": (
    <>
      <Blob points={[[14, 76], [18, 48], [38, 30], [62, 26], [86, 32], [106, 52], [110, 76]]} wash="var(--orange-fill)" sw={3} />
      <Blob points={[[13, 66], [9, 56], [18, 52], [18, 42], [29, 42], [32, 32], [43, 34], [50, 25], [60, 30], [71, 24], [77, 33], [89, 32], [90, 43], [102, 44], [101, 54], [112, 59], [107, 70]]} wash="var(--green-fill)" stroke="var(--green)" sw={2.6} />
      <Oval cx={33} cy={46} w={15} wash="var(--red-fill)" stroke="var(--red)" />
      <Oval cx={59} cy={37} w={16} wash="var(--red-fill)" stroke="var(--red)" />
      <Oval cx={86} cy={46} w={15} wash="var(--red-fill)" stroke="var(--red)" />
      <Blob points={[[7, 92], [9, 70], [26, 51], [52, 43], [78, 47], [98, 64], [105, 92]]} wash="var(--yellow-fill)" fill="var(--yellow)" gap={9} sw={3.2} />
      <Dot x={34} y={72} r={1.8} c="var(--orange)" />
      <Dot x={58} y={60} r={1.8} c="var(--orange)" />
      <Dot x={77} y={76} r={1.8} c="var(--orange)" />
      <Dot x={50} y={82} r={1.8} c="var(--orange)" />
      <Poly points={star(26, 15, 11)} wash="var(--yellow-fill)" sw={2.2} rough={0.4} />
      <Poly points={star(60, 11, 11)} wash="var(--yellow-fill)" sw={2.2} rough={0.4} />
      <Poly points={star(94, 16, 11)} wash="var(--yellow-fill)" sw={2.2} rough={0.4} />
    </>
  ),
  "photo-filtering-application": (
    <>
      <Line points={[[44, 12], [60, 2], [76, 12]]} sw={2} />
      <Box x={7} y={11} w={106} h={82} r={3} wash="var(--orange-fill)" fill="var(--orange)" gap={8} sw={3} />
      <Box x={19} y={22} w={82} h={59} wash="var(--blue-fill)" sw={2.6} />
      <Oval cx={37} cy={37} w={14} wash="var(--yellow-fill)" stroke="var(--yellow)" />
      <Poly points={[[20, 80], [20, 66], [38, 48], [52, 64], [60, 56], [60, 80]]} wash="var(--green-fill)" sw={2.4} />
      {["green", "green", "teal", "blue", "blue", "blue"].map((c, row) =>
        [0, 1, 2, 3].map((col) => <rect key={`${row}${col}`} x={61 + col * 9.6} y={70.5 - row * 9.4} width={8.8} height={8.6} fill={`var(--${(row + col) % 3 || row > 3 ? c : "teal"}-fill)`} />),
      )}
      <Line points={[[60, 22], [60, 81]]} sw={3} />
      <Oval cx={60} cy={52} w={12} wash="var(--red-fill)" sw={2.6} />
    </>
  ),
  "grade-calculator": (
    <>
      <Box x={24} y={4} w={72} h={92} r={10} wash="var(--violet-fill)" sw={3.2} />
      <Box x={33} y={13} w={54} h={25} r={4} wash="var(--green-fill)" sw={2.6} />
      <Line points={[[45, 34], [53, 17], [60, 34]]} sw={3.2} rough={0.5} />
      <Line points={[[48, 28], [58, 28]]} sw={2.8} rough={0.5} />
      <Line points={[[67, 25], [79, 25]]} sw={3} rough={0.4} stroke="var(--green)" />
      <Line points={[[73, 19], [73, 31]]} sw={3} rough={0.4} stroke="var(--green)" />
      {grid(4, 3).map(([c, r], i) => (
        <Box key={i} x={33 + c * 14.4} y={46 + r * 15} w={10.5} h={10} r={3} wash={c === 3 ? "var(--orange-fill)" : undefined} sw={2.2} />
      ))}
    </>
  ),
  "youtube-vlogs": (
    <>
      <Line points={[[36, 78], [26, 96]]} sw={3} />
      <Line points={[[46, 78], [46, 97]]} sw={3} />
      <Line points={[[56, 78], [66, 96]]} sw={3} />
      <Poly points={[[78, 52], [109, 36], [109, 78], [78, 64]]} wash="var(--gray-fill)" fill="var(--ink)" gap={8} sw={3} />
      <Oval cx={27} cy={23} w={28} wash="var(--blue-fill)" sw={3} />
      <Oval cx={61} cy={20} w={34} wash="var(--blue-fill)" sw={3} />
      {[[27, 23, 4], [61, 20, 5]].map(([x, y, r]) => (
        <g key={x}>
          <Dot x={x} y={y} r={r * 0.6} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={round(x + Math.cos(i * 2.1 + 0.4) * r * 1.9)} cy={round(y + Math.sin(i * 2.1 + 0.4) * r * 1.9)} r={r * 0.62} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.8} />
          ))}
        </g>
      ))}
      <Box x={10} y={37} w={70} h={44} r={9} wash="var(--red-fill)" fill="var(--red)" gap={9} sw={3.2} />
      <Poly points={[[36, 47], [36, 71], [57, 59]]} sw={3} />
      <Dot x={70} y={46} r={3.2} c="var(--red)" />
    </>
  ),
  "succulent-emojis": (
    <>
      {[-78, 78, -52, 52, -26, 26, 0].map((a) => (
        <g key={a} transform={`rotate(${a} 60 54)`}>
          <Blob points={[[60, 56], [49, 34], [52, 16], [60, 5], [68, 16], [71, 34]]} wash="var(--green-fill)" sw={2.6} />
          <Line points={[[60, 44], [60, 20]]} stroke="var(--green)" sw={2} />
        </g>
      ))}
      <Poly points={[[34, 60], [87, 60], [79, 96], [42, 96]]} wash="var(--orange-fill)" sw={3} />
      <Box x={29} y={51} w={63} h={12} r={4} wash="var(--orange-fill)" fill="var(--orange)" gap={7} sw={3} />
      <Face x={60} y={75} s={1.05} />
    </>
  ),
  photos: (
    <>
      <Line points={[[14, 34], [4, 50], [10, 74]]} sw={3} stroke="var(--red)" />
      <Blob points={[[40, 27], [46, 12], [74, 12], [81, 27]]} wash="var(--gray-fill)" sw={3} />
      <Box x={20} y={18} w={16} h={9} r={3} wash="var(--red-fill)" />
      <Box x={9} y={25} w={102} h={65} r={11} wash="var(--yellow-fill)" sw={3.2} />
      <Line points={[[11, 42], [34, 41]]} sw={2.4} />
      <Line points={[[86, 41], [110, 42]]} sw={2.4} />
      <Oval cx={60} cy={57} w={56} wash="var(--gray-fill)" sw={3} />
      <Oval cx={60} cy={57} w={39} wash="var(--blue-fill)" fill="var(--blue)" gap={7} sw={3} />
      <Oval cx={60} cy={57} w={18} wash="var(--ink)" sw={2} />
      <Dot x={52} y={48} r={3.6} c="var(--paper)" />
      <Box x={91} y={31} w={12} h={7} r={2} wash="var(--blue-fill)" sw={2.2} />
    </>
  ),
  contact: (
    <>
      <Line points={[[2, 44], [13, 43]]} stroke="var(--blue)" sw={3} />
      <Line points={[[0, 58], [10, 57]]} stroke="var(--blue)" sw={3} />
      <Line points={[[4, 72], [11, 71]]} stroke="var(--blue)" sw={3} />
      <g transform="rotate(-5 64 54)">
        <Box x={18} y={22} w={94} h={64} r={4} wash="var(--blue-fill)" sw={3.2} />
        <Line points={[[19, 85], [52, 55]]} sw={2.4} />
        <Line points={[[111, 85], [78, 55]]} sw={2.4} />
        <Poly points={[[18, 22], [112, 22], [67, 62], [62, 62]]} fill="var(--blue)" gap={8} sw={3.2} />
        <Blob points={[[65, 70], [53, 59], [54, 50], [61, 49], [65, 54], [70, 49], [77, 51], [77, 60]]} wash="var(--red-fill)" fill="var(--red)" gap={4} stroke="var(--red)" sw={2.6} />
      </g>
    </>
  ),
};

export function Doodle({ name, size = 120, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 100" width={size} height={(size * 100) / 120} aria-hidden="true" data-doodle={name} style={{ overflow: "visible" }}>
      {drawings[name]}
    </svg>
  );
}
