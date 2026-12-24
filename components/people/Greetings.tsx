import { curve, type Pt } from "@/lib/rough";
import { RCurve, REllipse, RLine, RPoly } from "@/components/ink/Rough";
import { Blob } from "./ink";

const ink = "#1e1e1e";
const bridge = "#e8501f";
// The main cable, tower to tower, and down to each shore.
const cable: Pt[] = [[-20, 232], [60, 196], [170, 84], [230, 178], [300, 212], [370, 180], [436, 104], [520, 196], [640, 238]];
const drop = (x: number) => {
  for (let i = 0; i < cable.length - 1; i++) {
    const [a, b] = [cable[i], cable[i + 1]];
    if (x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  return 250;
};

function Tower({ x, top, base, w, seed }: { x: number; top: number; base: number; w: number; seed: number }) {
  const pen = { fill: bridge, fillStyle: "solid" as const, stroke: ink, sw: 3 };
  const h = base - top;
  return (
    <g>
      {[-1, 1].map((s) => (
        <RPoly key={s} points={[[x + s * w - 7, top], [x + s * w + 7, top], [x + s * w + 9, base], [x + s * w - 9, base]]} {...pen} seed={seed + s} rough={0.7} />
      ))}
      {[0.06, 0.26, 0.48].map((k, i) => (
        <RPoly key={k} points={[[x - w + 5, top + h * k], [x + w - 5, top + h * k], [x + w - 5, top + h * k + 15], [x - w + 5, top + h * k + 15]]} {...pen} seed={seed + 5 + i} rough={0.7} />
      ))}
    </g>
  );
}

// The picture side of the postcard.
export function Greetings({ city }: { city: string }) {
  return (
    <svg className="pc-picture" viewBox="0 0 600 400" aria-hidden="true">
      <rect width="600" height="400" fill="#ffb27a" />
      <path d="M0 0H600V130Q300 190 0 120Z" fill="#ff8f6b" />
      <REllipse cx={330} cy={176} w={150} h={150} fill="#ffe066" fillStyle="solid" stroke={ink} sw={3} seed={3} />
      <Blob points={[[-30, 270], [40, 214], [110, 236], [190, 206], [260, 250], [270, 300], [-30, 300]]} fill="#3b8f7a" stroke={ink} sw={3} seed={4} off={[2, 2]} />
      <Blob points={[[380, 300], [420, 236], [490, 214], [560, 190], [640, 226], [640, 310]]} fill="#2f7a68" stroke={ink} sw={3} seed={5} off={[2, 2]} />
      <path d={`${curve([[-10, 292], [120, 286], [300, 294], [460, 286], [610, 292]], { rough: 0, passes: 1 })}L610 410L-10 410Z`} fill="#2b78b8" />
      <RCurve points={[[-10, 292], [120, 286], [300, 294], [460, 286], [610, 292]]} stroke={ink} sw={3} seed={6} />
      {Array.from({ length: 27 }, (_, i) => 16 + i * 22).map((x) => (
        <RLine key={x} x1={x} y1={drop(x)} x2={x} y2={250} stroke={bridge} sw={1.8} seed={x} rough={0.5} />
      ))}
      <RCurve points={cable} stroke={ink} sw={7} seed={7} rough={0.6} />
      <RCurve points={cable} stroke={bridge} sw={3.5} seed={7} rough={0.6} />
      <Tower x={170} top={74} base={318} w={22} seed={10} />
      <Tower x={436} top={96} base={306} w={18} seed={30} />
      <RPoly points={[[-10, 246], [610, 244], [610, 260], [-10, 263]]} fill={bridge} fillStyle="solid" stroke={ink} sw={3} seed={8} />
      <Blob points={[[60, 330], [70, 300], [110, 306], [130, 280], [176, 286], [210, 274], [240, 300], [290, 298], [300, 328], [200, 340]]} fill="#fffaf0" stroke={ink} sw={3} seed={9} off={[0, 0]} />
      <Blob points={[[360, 312], [374, 292], [410, 296], [432, 278], [470, 284], [500, 276], [520, 298], [550, 306], [530, 322], [430, 324]]} fill="#fffaf0" stroke={ink} sw={3} seed={12} off={[0, 0]} />
      <g transform="translate(330 330)">
        <RPoly points={[[4, -4], [4, -62], [42, -8]]} fill="#ffffff" fillStyle="solid" stroke={ink} sw={3} seed={14} />
        <RPoly points={[[-4, -6], [-4, -50], [-26, -8]]} fill="#ffe066" fillStyle="solid" stroke={ink} sw={3} seed={15} />
        <RPoly points={[[-34, 0], [50, 0], [36, 20], [-20, 20]]} fill="#e03131" fillStyle="solid" stroke={ink} sw={3} seed={16} />
      </g>
      {[[40, 372], [150, 384], [430, 352], [520, 378], [240, 366]].map(([x, y], i) => (
        <RCurve key={x} points={[[x, y], [x + 14, y - 7], [x + 28, y], [x + 42, y - 7], [x + 56, y]]} stroke="#a5d8ff" sw={3.5} seed={i + 20} />
      ))}
      <g className="pc-lettering">
        <text x="24" y="52" fontSize="29">Greetings from</text>
        <text x="20" y="116" fontSize="73">{city}</text>
      </g>
    </svg>
  );
}
