import { curve, type Pt, rng } from "@/lib/rough";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Blob, mirror } from "./ink";
import { trail } from "./trail";

const ink = "#1e1e1e";
const gold = "#ffd43b";
const cloud: Pt[] = [[30, 92], [8, 66], [34, 40], [62, 44], [86, 12], [132, 10], [156, 30], [196, 6], [240, 18], [252, 44], [288, 42], [312, 70], [290, 98], [262, 102], [236, 124], [190, 118], [160, 132], [116, 118], [78, 126], [56, 104]];

export const Thought = ({ seed }: { seed: number }) => (
  <svg viewBox="0 0 320 140" preserveAspectRatio="none" aria-hidden="true" className="ab-thought__cloud">
    <Blob points={cloud} fill="var(--paper)" off={[0, 0]} seed={seed} sw={3} rough={1.2} />
  </svg>
);

export const ThoughtTrail = () => (
  <svg viewBox="0 0 130 120" className="svg ab-trail" aria-hidden="true">
    <REllipse cx={14} cy={106} w={18} h={15} seed={3} sw={3} fill="var(--paper)" fillStyle="solid" />
    <REllipse cx={44} cy={78} w={30} h={25} seed={4} sw={3} fill="var(--paper)" fillStyle="solid" />
    <REllipse cx={92} cy={38} w={50} h={41} seed={5} sw={3} fill="var(--paper)" fillStyle="solid" />
  </svg>
);

const hill = trail.map(([x, y]): Pt => [x * 12, y * 6]);
// The ground runs off both sides of the page.
const ground: Pt[] = [[-900, 470], [-620, 520], [-320, 462], [-90, 520], ...hill, [1210, 96], [1420, 250], [1660, 330], [2100, 300]];
const under: Pt[] = [[2100, 622], [1600, 648], [1100, 624], [600, 652], [100, 634], [-400, 655], [-900, 630]];

const Tree = ({ x, y, s, seed }: { x: number; y: number; s: number; seed: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <RLine x1={0} y1={0} x2={0} y2={-18} stroke="#6b4a32" sw={5} seed={seed} />
    <RPoly points={[[-22, -14], [22, -14], [0, -48]]} fill="var(--green)" fillStyle="solid" stroke="var(--ink)" sw={2.5} seed={seed + 1} />
    <RPoly points={[[-17, -36], [17, -36], [0, -68]]} fill="var(--green)" fillStyle="solid" stroke="var(--ink)" sw={2.5} seed={seed + 2} />
  </g>
);

export const Hill = () => (
  <svg className="ab-hill" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
    <path d={`${curve(ground, { rough: 0, passes: 1 })}${curve(under, { rough: 0, passes: 1 }).replace("M", "L")}Z`} fill="var(--green-fill)" />
    <RPoly points={[[1128, 130], [1215, 112], [1420, 262], [1660, 342], [2100, 312], [2100, 612], [1400, 632], [1085, 618], [1090, 400]]} fill="var(--green)" stroke="none" gap={18} sw={1.4} seed={3} />
    <Tree x={-170} y={530} s={1.3} seed={43} />
    <Tree x={-60} y={548} s={0.9} seed={48} />
    <Tree x={226} y={520} s={0.9} seed={3} />
    <Tree x={262} y={544} s={1.15} seed={8} />
    <Tree x={618} y={510} s={1} seed={13} />
    <Tree x={862} y={452} s={1.1} seed={23} />
    <Tree x={900} y={476} s={0.8} seed={28} />
    <Tree x={1130} y={330} s={0.95} seed={33} />
    <Tree x={1290} y={360} s={1.25} seed={38} />
    <path className="ab-hill__path" d={curve(hill, { rough: 0, passes: 1 })} />
  </svg>
);

export const Flag = () => (
  <svg className="svg ab-flag" viewBox="0 0 90 130" aria-hidden="true">
    <RLine x1={12} y1={128} x2={14} y2={6} sw={4.5} seed={2} />
    <Blob points={[[15, 8], [44, 14], [82, 6], [74, 28], [84, 50], [48, 56], [16, 48]]} fill="var(--red)" sw={3} seed={3} off={[2, 2]} />
  </svg>
);

// A felt pennant. The school's name is HTML, laid over it.
export function Pennant({ felt, band, seed }: { felt: string; band: string; seed: number }) {
  const flag: Pt[] = [[34, 14], [240, 38], [430, 62], [626, 88], [630, 122], [624, 156], [430, 186], [240, 212], [34, 240]];
  return (
    <svg className="svg" viewBox="0 0 640 256" aria-hidden="true">
      <path d="M40 24L632 96L630 166L40 250Z" fill="#00000026" />
      <RPoly points={flag} fill={felt} fillStyle="solid" stroke="none" />
      <RPoly points={flag} fill="#ffffff30" stroke={ink} seed={seed} sw={3} gap={10} angle={-60} rough={1.6} />
      <RCurve points={[[48, 28], [240, 50], [430, 74], [612, 98]]} stroke="#ffffff" dash="9 8" sw={2.2} seed={seed + 1} rough={0.5} />
      <RCurve points={[[48, 226], [240, 200], [430, 174], [612, 146]]} stroke="#ffffff" dash="9 8" sw={2.2} seed={seed + 2} rough={0.5} />
      <RPoly points={[[8, 8], [38, 12], [38, 242], [8, 248]]} fill={band} fillStyle="solid" stroke={ink} seed={seed + 3} sw={3} />
      {[36, 126, 216].map((y, i) => (
        <RCurve key={y} points={[[22, y], [2, y - 12], [-14, y - 4], [-24, y + 14]]} sw={3} seed={seed + 5 + i} />
      ))}
    </svg>
  );
}

export const GradCap = () => (
  <svg className="svg" viewBox="0 0 230 190" aria-hidden="true">
    <Blob points={[[58, 88], [60, 134], [92, 154], [140, 152], [172, 130], [172, 84]]} fill="#2b2b2e" stroke={ink} sw={3} seed={2} />
    <RPoly points={[[8, 66], [116, 16], [224, 58], [118, 114]]} fill="#3a3a40" fillStyle="solid" stroke={ink} sw={3.5} seed={5} />
    <RPoly points={[[28, 66], [116, 26], [204, 59], [118, 103]]} fill="#ffffff2e" stroke="none" gap={9} seed={6} />
    <RCurve points={[[116, 62], [160, 74], [200, 86], [206, 120]]} stroke="#f0a500" sw={4.5} seed={7} />
    <REllipse cx={116} cy={62} w={14} h={10} fill="#f0a500" fillStyle="solid" stroke={ink} sw={2.5} seed={8} />
    <Blob points={[[198, 118], [214, 118], [222, 170], [190, 172]]} fill="#ffc53d" stroke={ink} sw={2.5} seed={9} />
    {[199, 206, 213].map((x, i) => (
      <RLine key={x} x1={x} y1={128} x2={x + (i - 1) * 3} y2={166} stroke={ink} sw={1.8} seed={x} />
    ))}
  </svg>
);

const skins = ["#ffe0c7", "#e8b48c", "#b97a50", "#f5cfae", "#8a5637"];
const hairs = ["#3a2a20", "#a8552d", "#e3b34f", "#1f1f22", "#6b4a32", "#8c8c92"];
const tints = ["#ffec99", "#a5d8ff", "#ffc9c9", "#b2f2bb", "#ffd8a8"];
const shirts = ["#e03131", "#1971c2", "#2f9e44", "#f08c00"];
// Eight haircuts: [behind the head, in front of it].
const cuts: [Pt[] | null, Pt[] | null][] = [
  [null, [[26, 40], [18, 28], [28, 12], [44, 14], [54, 6], [68, 14], [78, 22], [76, 40], [66, 30], [50, 32], [38, 28]]],
  [[[22, 40], [28, 16], [52, 8], [76, 18], [82, 44], [84, 84], [70, 92], [30, 92], [16, 82]], [[28, 44], [30, 26], [50, 16], [70, 26], [72, 42], [52, 28]]],
  [null, [[25, 34], [30, 16], [52, 10], [72, 18], [76, 32], [92, 36], [74, 40], [50, 34], [26, 40]]],
  [[[36, 20], [38, 4], [56, 0], [68, 10], [62, 22]], [[27, 44], [30, 24], [50, 16], [70, 24], [74, 44], [64, 30], [42, 28]]],
  [null, [[28, 34], [34, 20], [50, 15], [66, 20], [73, 34], [60, 25], [42, 25]]],
  [null, [[26, 40], [24, 18], [36, 24], [40, 8], [50, 20], [60, 6], [64, 22], [78, 16], [75, 40], [60, 32], [42, 32]]],
  [null, [[22, 66], [22, 34], [36, 14], [60, 12], [78, 30], [80, 66], [70, 64], [70, 38], [50, 30], [32, 40], [32, 66]]],
  [[[24, 62], [16, 44], [22, 24], [38, 10], [62, 8], [80, 22], [86, 44], [76, 64]], [[30, 40], [36, 26], [52, 24], [68, 28], [72, 42], [60, 34], [44, 34]]],
];

// One doodled classmate for the yearbook page.
export function Classmate({ n }: { n: number }) {
  const r = rng(n + 40), hair = hairs[(n * 5 + 1) % 6], pen = { stroke: ink, sw: 2.6, seed: n * 7 + 1 };
  const [back, front] = cuts[n % 8], eye = 47 + r() * 4;
  return (
    <svg className="svg" viewBox="0 0 100 110" aria-hidden="true">
      <rect width="100" height="110" fill={tints[n % 5]} />
      {back && <Blob points={back} fill={hair} {...pen} />}
      <Blob points={[[12, 112], [20, 92], [40, 84], [62, 84], [82, 92], [90, 112]]} fill={shirts[n % 4]} off={[0, 0]} {...pen} />
      <Blob points={[[28, 44], [32, 26], [50, 20], [68, 26], [73, 46], [68, 66], [51, 78], [34, 67]]} fill={skins[(n * 3) % 5]} off={[1, 1]} {...pen} />
      {front && <Blob points={front} fill={n % 8 === 2 ? "#1971c2" : hair} off={[1, 1]} {...pen} />}
      {[41, 60].map((x) => (
        <circle key={x} cx={x} cy={eye} r="2.8" fill={ink} />
      ))}
      {n % 3 === 1 && [41, 60].map((x) => <REllipse key={x} cx={x} cy={eye} w={16} h={15} {...pen} sw={2} />)}
      <RCurve points={[[42, 60], [50, 64 + r() * 5], [60, 59]]} {...pen} />
    </svg>
  );
}

export const RedCircle = () => (
  <svg className="ab-ring" viewBox="0 0 120 130" preserveAspectRatio="none" aria-hidden="true">
    <REllipse cx={60} cy={65} w={118} h={126} stroke="#e03131" sw={4} seed={14} rough={2} />
  </svg>
);

export const Lanyard = () => (
  <svg className="svg" viewBox="0 0 300 190" aria-hidden="true">
    <RPoly points={[[8, -10], [38, -14], [160, 128], [140, 142]]} fill="#e8590c" fillStyle="solid" stroke={ink} sw={3} seed={2} />
    <RPoly points={[[292, -10], [262, -14], [140, 128], [160, 142]]} fill="#ff922b" fillStyle="solid" stroke={ink} sw={3} seed={3} />
    <RLine x1={30} y1={4} x2={146} y2={128} stroke="#ffffff" sw={2} dash="7 8" seed={4} rough={0.4} />
    <RLine x1={270} y1={4} x2={154} y2={128} stroke="#ffffff" sw={2} dash="7 8" seed={5} rough={0.4} />
    <RRect x={138} y={132} w={24} h={18} r={4} fill="#adb5bd" fillStyle="solid" stroke={ink} sw={3} seed={6} />
    <RCurve points={[[150, 150], [138, 162], [142, 180], [156, 182], [162, 166], [152, 152]]} sw={4} seed={7} />
  </svg>
);

export const TagString = () => (
  <svg className="svg" viewBox="0 0 120 110" aria-hidden="true">
    <RCurve points={[[62, 92], [34, 60], [36, 18], [70, 6], [92, 34], [80, 70], [64, 92]]} sw={3} seed={5} />
    <REllipse cx={62} cy={94} w={24} h={22} stroke={ink} fill="#e8590c" fillStyle="solid" sw={3} seed={6} />
    <REllipse cx={62} cy={94} w={9} h={8} stroke={ink} fill={ink} fillStyle="solid" sw={2} seed={7} />
  </svg>
);

export const Globe = () => (
  <svg className="svg" viewBox="0 0 120 120" aria-hidden="true">
    <REllipse cx={60} cy={60} w={104} h={104} fill="#a5d8ff" fillStyle="solid" stroke={ink} sw={3} seed={3} />
    <Blob points={[[26, 34], [46, 20], [60, 28], [54, 44], [58, 56], [44, 66], [32, 56], [20, 50]]} fill="#69c97a" stroke={ink} sw={2.2} seed={4} off={[1, 1]} />
    <Blob points={[[70, 46], [88, 38], [104, 52], [100, 74], [84, 92], [74, 80], [78, 66]]} fill="#69c97a" stroke={ink} sw={2.2} seed={5} off={[1, 1]} />
    <Blob points={[[40, 82], [54, 80], [58, 94], [48, 104], [38, 96]]} fill="#69c97a" stroke={ink} sw={2.2} seed={6} off={[1, 1]} />
  </svg>
);

const star = (cx: number, cy: number, r: number, turn = 0): Pt[] =>
  Array.from({ length: 10 }, (_, i): Pt => {
    const t = (i / 10) * Math.PI * 2 - Math.PI / 2 + turn, k = i % 2 ? r * 0.45 : r;
    return [cx + Math.cos(t) * k, cy + Math.sin(t) * k];
  });

export const CampaignButton = () => (
  <svg className="ab-button__art" viewBox="0 0 320 320" aria-hidden="true">
    <circle cx="164" cy="168" r="150" fill="#00000026" />
    <REllipse cx={160} cy={160} w={304} h={304} fill="#1c5fb0" fillStyle="solid" stroke={ink} sw={3.5} seed={2} />
    <REllipse cx={160} cy={160} w={296} h={296} fill="#ffffff26" stroke="none" gap={10} seed={4} />
    <REllipse cx={160} cy={160} w={236} h={236} fill="#ffffff" fillStyle="solid" stroke={ink} sw={3} seed={3} />
    {Array.from({ length: 12 }, (_, i) => {
      const t = (i / 12) * Math.PI * 2;
      return <RPoly key={i} points={star(160 + Math.cos(t) * 135, 160 + Math.sin(t) * 135, 11, t)} fill={i % 2 ? "#ffffff" : gold} fillStyle="solid" stroke="none" />;
    })}
    <RCurve points={[[44, 92], [70, 56], [106, 32]]} stroke="#ffffff" sw={5} seed={9} />
  </svg>
);

export function Cup() {
  const cx = 170;
  const side: Pt[] = [[70, 52], [74, 110], [92, 164], [122, 204], [148, 220]];
  const handle: Pt[] = [[74, 78], [40, 66], [14, 84], [16, 124], [44, 162], [94, 172]];
  const handles = [handle, mirror(handle, cx)];
  return (
    <svg className="svg" viewBox="0 0 340 372" aria-hidden="true">
      {handles.map((p, i) => <RCurve key={i} points={p} stroke={ink} sw={17} seed={i + 2} rough={0.6} />)}
      {handles.map((p, i) => <RCurve key={i} points={p} stroke={gold} sw={10} seed={i + 2} rough={0.6} />)}
      <Blob points={[[152, 214], [188, 214], [182, 238], [192, 258], [148, 258], [158, 238]]} fill="#ffc53d" stroke={ink} sw={3.5} seed={11} />
      <Blob points={[...side, ...mirror(side, cx)]} fill={gold} stroke={ink} sw={3.5} seed={12} off={[4, 3]} />
      <RPoly points={[[214, 66], [264, 60], [258, 116], [242, 160], [212, 200], [192, 212], [208, 170]]} fill="#f08c0090" stroke="none" gap={8} seed={13} />
      <REllipse cx={cx} cy={52} w={202} h={36} fill="#ffec99" fillStyle="solid" stroke={ink} sw={3.5} seed={14} />
      <REllipse cx={cx} cy={55} w={166} h={20} fill="#c98a00" fillStyle="solid" stroke={ink} sw={2.2} seed={15} />
      <RCurve points={[[88, 88], [94, 130], [106, 158]]} stroke="#ffffff" sw={7} seed={16} />
      <RPoly points={[[148, 102], [154, 88], [180, 88], [186, 102]]} fill="#fff8db" fillStyle="solid" stroke={ink} sw={3} seed={18} />
      <RRect x={122} y={100} w={92} h={62} r={9} fill="#fff8db" fillStyle="solid" stroke={ink} sw={3} seed={17} />
      <REllipse cx={168} cy={132} w={42} h={42} fill="#74c0fc" fillStyle="solid" stroke={ink} sw={3} seed={19} />
      <REllipse cx={168} cy={132} w={22} h={22} stroke={ink} sw={2.5} seed={20} />
      <REllipse cx={200} cy={112} w={8} h={8} fill="#e03131" fillStyle="solid" stroke={ink} sw={2} seed={21} />
      <Blob points={[[128, 258], [212, 258], [226, 284], [114, 284]]} fill={gold} stroke={ink} sw={3.5} seed={22} />
      <RPoly points={[[96, 286], [246, 284], [254, 366], [86, 366]]} fill="#6b4a32" fillStyle="solid" stroke={ink} sw={3.5} seed={23} />
      <RPoly points={[[100, 290], [242, 290], [248, 362], [92, 362]]} fill="#ffffff26" stroke="none" gap={11} angle={8} seed={24} />
      <RRect x={122} y={308} w={98} h={34} r={3} fill="#ffec99" fillStyle="solid" stroke={ink} sw={2.5} seed={25} />
      <RCurve points={[[134, 326], [146, 318], [154, 332], [166, 318], [176, 330], [188, 320], [208, 326]]} stroke={ink} sw={2.2} seed={26} />
      {[[20, 22, 40, 40], [56, 0, 62, 24], [322, 20, 302, 38], [286, -2, 280, 22]].map(([x1, y1, x2, y2], i) => (
        <RLine key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--red)" sw={4} seed={i + 30} />
      ))}
    </svg>
  );
}

// Given to the most well-rounded students, so it is as round as a trophy gets.
export const RoundTrophy = () => (
  <svg className="svg" viewBox="0 0 220 270" aria-hidden="true">
    <REllipse cx={110} cy={100} w={176} h={176} fill="#ff9d6e" fillStyle="solid" stroke={ink} sw={3.5} seed={3} />
    <RPoly points={[[150, 24], [186, 58], [196, 104], [180, 150], [146, 180], [112, 188], [150, 140], [162, 90]]} fill="#d9480f80" stroke="none" gap={8} seed={5} />
    <RCurve points={[[40, 84], [52, 54], [78, 34]]} stroke="#ffffff" sw={7} seed={6} />
    <circle cx="84" cy="94" r="6" fill={ink} />
    <circle cx="130" cy="90" r="6" fill={ink} />
    <RCurve points={[[74, 122], [92, 142], [118, 144], [142, 118]]} stroke={ink} sw={4} seed={7} />
    <Blob points={[[82, 184], [140, 184], [152, 210], [70, 210]]} fill="#ffc53d" stroke={ink} sw={3.5} seed={8} />
    <RRect x={46} y={210} w={130} h={56} fill="#6b4a32" fillStyle="solid" stroke={ink} sw={3.5} seed={9} />
    <RRect x={74} y={224} w={74} h={26} fill="#ffec99" fillStyle="solid" stroke={ink} sw={2.5} seed={10} />
    <RPoly points={star(111, 237, 10)} fill={ink} fillStyle="solid" stroke="none" />
  </svg>
);

export function Rosette({ color, light, seed, stars = 0 }: { color: string; light: string; seed: number; stars?: number }) {
  const pleats = Array.from({ length: 36 }, (_, i): Pt => {
    const t = (i / 36) * Math.PI * 2, r = i % 2 ? 84 : 72;
    return [100 + Math.cos(t) * r, 92 + Math.sin(t) * r];
  });
  const tail = { fill: color, fillStyle: "solid" as const, stroke: ink, sw: 3 };
  return (
    <svg className="svg" viewBox="0 0 200 262" aria-hidden="true">
      <RPoly points={[[66, 130], [100, 140], [82, 250], [62, 228], [36, 240]]} {...tail} seed={seed} />
      <RPoly points={[[134, 130], [100, 140], [120, 254], [138, 230], [166, 238]]} {...tail} seed={seed + 1} />
      <RPoly points={pleats} {...tail} seed={seed + 2} rough={0.8} />
      {pleats.filter((_, i) => i % 2).map(([x, y], i) => (
        <RLine key={i} x1={100 + (x - 100) * 0.7} y1={92 + (y - 92) * 0.7} x2={100 + (x - 100) * 0.94} y2={92 + (y - 92) * 0.94} stroke={ink} sw={1.6} seed={i + seed} />
      ))}
      <REllipse cx={100} cy={92} w={112} h={112} fill={light} fillStyle="solid" stroke={ink} sw={3} seed={seed + 4} />
      <REllipse cx={100} cy={92} w={96} h={96} stroke={color} sw={2.5} seed={seed + 5} />
      <text x="100" y={stars ? 104 : 109} textAnchor="middle" fontSize="48" style={{ fontWeight: 800, fill: ink }}>
        AP
      </text>
      <REllipse cx={100} cy={18} w={22} h={22} fill="#e03131" fillStyle="solid" stroke={ink} sw={3} seed={seed + 6} />
      {Array.from({ length: stars }, (_, i) => (
        <RPoly key={i} points={star(76 + i * 24, 122 + (i === 1 ? 4 : 0), 8)} fill={color} fillStyle="solid" stroke="none" />
      ))}
    </svg>
  );
}

export const NoteArrow = ({ points, box }: { points: Pt[]; box: string }) => (
  <svg className="svg" viewBox={box} aria-hidden="true">
    <RArrow points={points} stroke="currentColor" sw={3} seed={4} />
  </svg>
);
