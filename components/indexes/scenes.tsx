"use client";

import { curve, type Pt } from "@/lib/rough";
import { Blob, Box, Dot, Line, Oval, Poly } from "@/components/ink/doodles";
import { RArrow } from "@/components/ink/Rough";

// The places along the road on the Work page. Each scene stands on the line y = 196. These are
// client components only so the page does not carry every path twice, as HTML and as React data.
const c = (name: string) => `var(--${name})`;
const f = (name: string) => `var(--${name}-fill)`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// One quick pass of the pen, for details too small to need two.
const Thin = ({ points, stroke = c("ink"), sw = 1.8 }: { points: Pt[]; stroke?: string; sw?: number }) => (
  <path d={curve(points, { seed: points[0][0] + points[0][1] + 1, rough: 0.6, passes: 1 })} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
);

const Tree = ({ x, y = 196, s = 1, color = "green" }: { x: number; y?: number; s?: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-5} y={-34} w={10} h={34} wash={f("orange")} />
    <Blob points={[[-22, -30], [-34, -48], [-24, -66], [-10, -82], [10, -84], [26, -68], [34, -48], [22, -30], [0, -26]]} wash={f(color)} fill={c(color)} gap={10} sw={3} />
  </g>
);
const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Blob points={[[-40, 12], [-46, 0], [-30, -9], [-20, -22], [2, -22], [14, -12], [34, -12], [44, 2], [36, 12], [0, 14]]} sw={2.6} wash={f("gray")} />
  </g>
);
const Waves = ({ from, to, y = 184 }: { from: number; to: number; y?: number }) => (
  <>
    {[0, 1].map((k) => (
      <Line key={k} points={range(Math.floor((to - from) / 14) + 1).map((i): Pt => [from + i * 14 + k * 8, y + k * 11 + (i % 2 ? -3 : 3)])} stroke={c("blue")} sw={3} />
    ))}
  </>
);
const Windows = ({ x, y, cols, rows, dx = 13, dy = 15, color = "yellow" }: { x: number; y: number; cols: number; rows: number; dx?: number; dy?: number; color?: string }) => (
  <>
    {range(cols * rows).map((i) => (
      <rect key={i} x={x + (i % cols) * dx} y={y + Math.floor(i / cols) * dy} width={6} height={8} rx={1} fill={(i * 5 + x) % 4 ? c("ink") : f(color)} opacity={0.85} />
    ))}
  </>
);

const cable = (x: number) => (x < 140 ? 40 + ((140 - x) / 150) ** 1.3 * 92 : x > 380 ? 40 + ((x - 380) / 150) ** 1.3 * 92 : 40 + 84 * (1 - ((x - 260) / 120) ** 2));

const GoldenGate = (
  <>
    <Oval cx={262} cy={60} w={78} wash={f("yellow")} stroke={c("yellow")} sw={3} />
    <Blob points={[[-14, 196], [-8, 150], [34, 120], [80, 136], [128, 196]]} wash={f("green")} fill={c("green")} gap={12} sw={3} />
    <Blob points={[[396, 196], [424, 138], [466, 112], [512, 130], [532, 196]]} wash={f("green")} fill={c("green")} gap={12} sw={3} />
    <Waves from={118} to={400} y={178} />
    {range(25).map((i) => {
      const x = 8 + i * 21;
      return Math.abs(x - 140) > 10 && Math.abs(x - 380) > 10 && <Thin key={i} points={[[x, cable(x)], [x, 140]]} stroke={c("red")} />;
    })}
    {[140, 380].map((x) => (
      <g key={x}>
        <Box x={x - 16} y={26} w={11} h={166} wash={f("red")} stroke={c("red")} sw={3} />
        <Box x={x + 5} y={26} w={11} h={166} wash={f("red")} stroke={c("red")} sw={3} />
        {[34, 66, 100].map((y) => (
          <Box key={y} x={x - 6} y={y} w={12} h={9} wash={f("red")} stroke={c("red")} sw={2.6} />
        ))}
      </g>
    ))}
    <Line points={range(27).map((i): Pt => [-10 + i * 20.8, cable(-10 + i * 20.8)])} stroke={c("red")} sw={4.4} rough={0.5} />
    <Box x={-12} y={138} w={546} h={10} wash={f("red")} stroke={c("red")} sw={3} />
    <Cloud x={52} y={62} s={1.05} />
    <Cloud x={420} y={176} s={1.15} />
    <Line points={[[196, 24], [204, 17], [211, 23], [219, 15], [227, 20]]} sw={2.6} />
    <Line points={[[318, 40], [325, 34], [331, 39], [338, 32], [345, 36]]} sw={2.6} />
  </>
);

const Boston = (
  <>
    <Cloud x={196} y={26} s={0.9} />
    <Waves from={-8} to={318} y={176} />
    {[70, 232].map((x) => (
      <g key={x}>
        {range(7).flatMap((i) => [-1, 1].map((k) => <Thin key={`${i}${k}`} points={[[x, 26 + i * 6], [x + k * (76 - i * 9), 146]]} stroke={c("teal")} />))}
        <Poly points={[[x - 5, 70], [x + 5, 70], [x + 21, 192], [x + 11, 192], [x, 92], [x - 11, 192], [x - 21, 192]]} wash={f("gray")} sw={2.8} />
        <Poly points={[[x - 6, 74], [x - 5, 20], [x, 8], [x + 5, 20], [x + 6, 74]]} wash={f("gray")} sw={2.8} />
      </g>
    ))}
    <Box x={-12} y={145} w={334} h={9} wash={f("teal")} sw={3} />
    <g transform="translate(150 0)">
      <Line points={[[0, 176], [0, 118]]} sw={3} />
      <Poly points={[[3, 118], [3, 168], [30, 168]]} sw={2.8} wash={f("red")} />
      <Poly points={[[-3, 126], [-3, 168], [-20, 168]]} sw={2.8} />
      <Blob points={[[-28, 174], [32, 174], [22, 190], [-18, 190]]} wash={f("yellow")} sw={3} />
    </g>
    {(["red", "orange", "red"] as const).map((k, i) => {
      const x = 330 + i * 64;
      return (
        <g key={x}>
          <Box x={x} y={62 + (i % 2) * 10} w={62} h={134 - (i % 2) * 10} wash={f(k)} fill={c(k)} gap={13} sw={3} />
          <Box x={x - 3} y={54 + (i % 2) * 10} w={68} h={10} r={2} sw={2.8} wash={f("gray")} />
          <Box x={x + 6} y={82} w={26} h={92} r={3} wash={f(k)} sw={2.6} />
          {[90, 118, 146].map((y) => (
            <Box key={y} x={x + 11} y={y} w={16} h={18} wash={f("blue")} sw={2.2} />
          ))}
          <Box x={x + 41} y={92} w={13} h={20} wash={f("yellow")} sw={2.2} />
          <Box x={x + 39} y={142} w={17} h={42} r={7} wash={c(k)} sw={2.6} />
          <Box x={x + 35} y={184} w={26} h={12} sw={2.6} wash={f("gray")} />
        </g>
      );
    })}
  </>
);

const Duck = ({ x, y, s, color }: { x: number; y: number; s: number; color: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Line points={[[-8, 0], [-9, 9], [-1, 9]]} stroke={c("orange")} sw={3.4} />
    <Line points={[[8, 0], [7, 9], [15, 9]]} stroke={c("orange")} sw={3.4} />
    <Blob points={[[-34, -24], [-20, -20], [4, -24], [16, -18], [18, -6], [4, 3], [-16, 2], [-28, -8]]} wash={color} sw={3.2} />
    <Line points={[[-16, -14], [-6, -7], [6, -13]]} sw={2.6} />
    <Oval cx={15} cy={-31} w={24} h={22} wash={color} sw={3.2} />
    <Poly points={[[26, -33], [41, -28], [26, -25]]} wash={f("orange")} sw={2.8} />
    <Dot x={18} y={-34} r={2.6} />
  </g>
);
const Ducks = (
  <>
    <Tree x={52} s={1.5} />
    <Tree x={132} s={1.05} color="teal" />
    <Cloud x={300} y={56} s={0.95} />
    <Line points={[[160, 188], [330, 190], [514, 187]]} sw={3} stroke={c("green")} />
    <Duck x={452} y={176} s={1.5} color={f("orange")} />
    {[388, 342, 300, 260].map((x, i) => (
      <Duck key={x} x={x} y={182 - (i % 2) * 2} s={0.62} color={f("yellow")} />
    ))}
  </>
);

const Downtown = (
  <>
    <Cloud x={92} y={58} s={0.95} />
    <Cloud x={440} y={44} s={0.8} />
    <Box x={70} y={116} w={62} h={80} wash={f("green")} fill={c("green")} gap={14} sw={3} />
    <Windows x={80} y={128} cols={4} rows={4} />
    <Box x={138} y={80} w={62} h={116} wash={f("blue")} sw={3} />
    <Windows x={148} y={92} cols={4} rows={6} />
    <Box x={204} y={120} w={112} h={76} wash={f("orange")} fill={c("orange")} gap={14} sw={3} />
    <Box x={230} y={56} w={60} h={140} wash={f("orange")} sw={3.2} />
    <Poly points={[[238, 56], [240, 34], [251, 20], [269, 20], [280, 34], [282, 56]]} wash={f("yellow")} sw={3} />
    <Line points={[[260, 20], [260, 1]]} sw={3} />
    {[242, 253, 264, 275].map((x) => (
      <Line key={x} points={[[x, 66], [x, 190]]} sw={2.2} stroke={c("orange")} rough={0.6} />
    ))}
    <Box x={320} y={92} w={56} h={104} wash={f("violet")} sw={3} />
    <Windows x={329} y={104} cols={3} rows={5} dx={15} />
    <Poly points={[[380, 196], [380, 122], [440, 104], [440, 196]]} wash={f("gray")} fill={c("blue")} gap={14} sw={3} />
    <Tree x={42} s={0.72} />
    <Tree x={468} s={0.85} />
    <Tree x={505} s={0.6} color="teal" />
  </>
);

const Campus = (
  <>
    <Cloud x={420} y={36} />
    <Box x={118} y={86} w={284} h={110} wash={f("red")} fill={c("red")} gap={15} sw={3.2} />
    {[138, 172, 320, 354].map((x) => (
      <g key={x}>
        <Box x={x} y={102} w={20} h={30} wash={f("blue")} sw={2.4} />
        <Box x={x} y={148} w={20} h={30} wash={f("blue")} sw={2.4} />
      </g>
    ))}
    <Box x={234} y={14} w={52} h={48} wash={f("red")} sw={3} />
    <Poly points={[[228, 14], [260, -12], [292, 14]]} wash={f("gray")} sw={3} />
    <Oval cx={260} cy={36} w={28} sw={3} />
    <Line points={[[260, 26], [260, 36], [268, 40]]} sw={2.6} />
    <Box x={202} y={84} w={116} h={112} wash={f("gray")} sw={3} />
    <Poly points={[[192, 86], [260, 52], [328, 86]]} wash={f("yellow")} sw={3.2} />
    {[210, 236, 274, 300].map((x) => (
      <Box key={x} x={x} y={90} w={11} h={104} sw={2.6} />
    ))}
    <Box x={250} y={138} w={21} h={56} r={9} wash={f("orange")} sw={2.8} />
    <Tree x={66} s={1.4} />
    <Tree x={452} s={1.55} color="teal" />
  </>
);

const House = ({ x, w, color, roof }: { x: number; w: number; color: string; roof: string }) => (
  <>
    <Box x={x + w * 0.68} y={62} w={16} h={40} wash={f("red")} sw={2.8} />
    <Box x={x} y={116} w={w} h={80} wash={f(color)} sw={3.2} />
    <Poly points={[[x - 14, 118], [x + w / 2, 58], [x + w + 14, 118]]} wash={f(roof)} fill={c(roof)} gap={11} sw={3.2} />
    <Oval cx={x + w / 2} cy={96} w={18} wash={f("blue")} sw={2.6} />
    <Box x={x + w / 2 - 12} y={146} w={24} h={50} r={3} wash={c(roof)} sw={2.8} />
    <Box x={x + 10} y={134} w={22} h={24} wash={f("blue")} sw={2.6} />
    <Box x={x + w - 32} y={134} w={22} h={24} wash={f("blue")} sw={2.6} />
  </>
);
const Neighborhood = (
  <>
    <Oval cx={272} cy={44} w={54} wash={f("yellow")} stroke={c("yellow")} sw={3} />
    <House x={86} w={122} color="yellow" roof="teal" />
    <House x={296} w={112} color="violet" roof="red" />
    <Tree x={40} s={1.35} />
    <Tree x={250} s={0.85} color="teal" />
    <Line points={[[456, 196], [456, 112]]} sw={5} />
    <Box x={434} y={74} w={48} h={36} r={2} sw={3} />
    <Box x={449} y={90} w={18} h={13} stroke={c("red")} sw={2.4} />
    <Line points={[[446, 112], [450, 128], [466, 128], [470, 112], [446, 112]]} stroke={c("orange")} sw={2.8} rough={0.6} />
    <Oval cx={498} cy={185} w={21} wash={f("orange")} fill={c("orange")} gap={7} sw={2.8} />
  </>
);

const Farm = (
  <>
    <Cloud x={90} y={44} />
    <Blob points={[[-10, 196], [40, 150], [150, 132], [280, 150], [400, 130], [530, 158], [534, 196]]} wash={f("green")} fill={c("green")} gap={16} sw={3} />
    <Box x={236} y={72} w={34} h={124} r={12} wash={f("gray")} sw={3} />
    {[96, 124, 152].map((y) => (
      <Line key={y} points={[[238, y], [268, y + 1]]} sw={2.2} />
    ))}
    <Poly points={[[272, 196], [272, 112], [290, 80], [328, 60], [366, 80], [384, 112], [384, 196]]} wash={f("red")} fill={c("red")} gap={12} sw={3.2} />
    <Box x={306} y={140} w={44} h={56} sw={3} />
    <Line points={[[307, 141], [349, 195]]} sw={2.6} />
    <Line points={[[349, 141], [307, 195]]} sw={2.6} />
    <Box x={318} y={92} w={20} h={20} sw={2.6} wash={f("yellow")} />
    {range(9).map((i) => {
      const x = 26 + i * 22;
      return (
        <g key={i}>
          <Line points={[[x, 198], [x + 1, 146 + (i % 3) * 6]]} stroke={c("green")} sw={3.4} />
          <Line points={[[x, 180], [x - 11, 166], [x - 13, 172]]} stroke={c("green")} sw={2.8} />
          <Line points={[[x, 172], [x + 10, 158], [x + 13, 164]]} stroke={c("green")} sw={2.8} />
          <Oval cx={x + 1} cy={146 + (i % 3) * 6} w={9} h={18} wash={f("yellow")} stroke={c("yellow")} sw={2.4} />
        </g>
      );
    })}
    <Tree x={440} s={1.3} />
    <Tree x={496} s={0.85} color="teal" />
  </>
);

const Chicago = (
  <>
    <Oval cx={470} cy={58} w={58} wash={f("yellow")} stroke={c("yellow")} sw={3} />
    <Box x={128} y={112} w={52} h={84} wash={f("teal")} sw={3} />
    <Windows x={137} y={124} cols={3} rows={4} dx={15} />
    <Line points={[[212, 26], [212, -6]]} sw={3} />
    <Line points={[[232, 26], [232, -12]]} sw={3} />
    <Box x={186} y={92} w={72} h={104} wash={f("gray")} fill={c("ink")} gap={15} sw={3.2} />
    <Box x={193} y={56} w={56} h={42} wash={f("gray")} fill={c("ink")} gap={15} sw={3.2} />
    <Box x={204} y={26} w={36} h={34} wash={f("gray")} fill={c("ink")} gap={15} sw={3.2} />
    <Box x={262} y={100} w={44} h={96} wash={f("orange")} sw={3} />
    <Windows x={270} y={112} cols={3} rows={5} />
    <Line points={[[328, 50], [328, 20]]} sw={3} />
    <Line points={[[344, 50], [344, 14]]} sw={3} />
    <Poly points={[[318, 50], [354, 50], [370, 196], [302, 196]]} wash={f("blue")} sw={3.2} />
    {[50, 98, 147].map((y) => {
      const l = (v: number) => 318 - ((v - 50) / 146) * 16, r = (v: number) => 354 + ((v - 50) / 146) * 16;
      return (
        <g key={y}>
          <Line points={[[l(y), y], [r(y + 49), y + 49]]} sw={2.4} />
          <Line points={[[r(y), y], [l(y + 49), y + 49]]} sw={2.4} />
          <Line points={[[l(y), y], [r(y), y]]} sw={2.4} />
        </g>
      );
    })}
    <Waves from={386} to={518} y={180} />
    <Poly points={[[440, 120], [440, 166], [470, 166]]} wash={f("red")} sw={2.8} />
    <Blob points={[[408, 170], [478, 170], [466, 186], [420, 186]]} wash={f("yellow")} sw={3} />
    <Line points={[[437, 170], [437, 116]]} sw={3} />
    <Blob points={[[10, 194], [4, 168], [26, 142], [64, 134], [104, 144], [122, 170], [114, 194], [92, 186], [64, 178], [36, 186]]} wash={f("blue")} sw={3.4} />
    <Line points={[[22, 170], [40, 154], [66, 148]]} sw={2.6} stroke={c("paper")} />
    <Line points={[[88, 154], [104, 168]]} sw={2.6} stroke={c("blue")} />
  </>
);

const scenes: Record<string, React.ReactNode> = {
  settle: GoldenGate,
  toast: Boston,
  blueport: Ducks,
  wasserstrom: Downtown,
  "northeastern-its": Campus,
  pausecircleplay: Neighborhood,
  freelance: Farm,
  statapile: Chicago,
};

export const Scene = ({ name }: { name: string }) => (
  <svg className="svg" viewBox="0 0 520 200" aria-hidden="true">
    {scenes[name]}
  </svg>
);

const coast: Pt[] = [[29,3],[28,36],[8,82],[0,116],[7,156],[9,177],[16,211],[39,226],[50,249],[79,252],[120,281],[155,284],[176,281],[197,314],[215,325],[226,315],[242,320],[261,351],[290,374],[289,346],[318,326],[336,318],[365,323],[391,326],[387,307],[414,303],[439,311],[456,303],[473,317],[477,337],[494,361],[513,367],[512,342],[491,306],[487,283],[504,256],[522,235],[544,211],[534,187],[539,164],[546,143],[550,127],[570,112],[584,104],[571,94],[574,75],[600,52],[582,22],[568,22],[559,56],[522,70],[508,86],[484,103],[485,112],[464,126],[443,132],[448,113],[435,102],[433,82],[418,77],[406,95],[408,118],[402,138],[395,134],[392,114],[394,90],[417,73],[419,66],[391,67],[362,65],[346,67],[367,49],[335,42],[313,32],[294,36],[228,33],[161,25],[104,14],[50,0]];
const cities: Pt[] = [[395, 136], [449, 158], [569, 98], [9, 158]];

export const UsMap = () => (
  <svg className="svg" viewBox="0 0 600 374" aria-hidden="true">
    <Blob points={coast} wash={f("green")} fill={f("teal")} gap={13} sw={3.4} rough={1} />
    {[[172, 78], [196, 100], [222, 74], [214, 142], [240, 166]].map(([x, y]) => (
      <Poly key={x} points={[[x - 17, y + 14], [x, y - 14], [x + 17, y + 14]]} wash={f("gray")} sw={2.6} />
    ))}
    <Line points={[[132, 266], [132, 232]]} stroke={c("green")} sw={6} />
    <Line points={[[132, 254], [120, 251], [120, 240]]} stroke={c("green")} sw={5} />
    <Line points={[[132, 250], [143, 247], [143, 237]]} stroke={c("green")} sw={5} />
    <RArrow points={[[399, 146], [418, 158], [438, 158]]} stroke={c("red")} sw={3.6} dash="9 9" head={9} seed={4} />
    <RArrow points={[[458, 150], [510, 108], [556, 99]]} stroke={c("red")} sw={3.6} dash="9 9" head={9} seed={5} />
    <RArrow points={[[560, 86], [440, 26], [280, 40], [120, 70], [18, 146]]} stroke={c("red")} sw={3.6} dash="11 10" head={13} seed={6} />
    {cities.map(([x, y]) => (
      <Oval key={x} cx={x} cy={y} w={17} wash={f("red")} fillStyle="solid" sw={3.4} />
    ))}
  </svg>
);

// The road leaving San Francisco, small at the pin and full size where the page's road begins.
export const OnRamp = () => (
  <svg className="on-ramp" viewBox="0 0 120 162" preserveAspectRatio="none" aria-hidden="true">
    <path d="M49 10C40 60 22 110 21 164H99C98 110 80 50 55 10Z" />
    <Line points={[[49, 10], [34, 70], [23, 120], [21.3, 164]]} sw={3.5} rough={0.4} />
    <Line points={[[55, 10], [80, 58], [95, 110], [98.7, 164]]} sw={3.5} rough={0.4} />
    <path className="on-ramp__line" d="M53 22C58 60 60 100 60 164" />
  </svg>
);

export const StartLine = () => (
  <svg className="svg start-line" viewBox="0 0 300 130" aria-hidden="true">
    <Line points={[[34, 128], [36, 14]]} sw={7} />
    <Line points={[[266, 128], [264, 14]]} sw={7} />
    <Box x={26} y={12} w={248} h={52} r={4} sw={3.6} />
    {range(20).map((i) => (
      <rect key={i} x={30 + Math.floor(i / 2) * 24} y={i % 2 ? 53 : 16} width={12} height={8} fill={c("ink")} />
    ))}
    <text x={150} y={48} textAnchor="middle" fontSize={27} style={{ fontWeight: 700 }}>
      START
    </text>
  </svg>
);

// From above, pointing up the road, with Will at the wheel.
export const CarArt = () => (
  <svg className="svg" viewBox="0 0 60 100" aria-hidden="true">
    {[[3, 16], [47, 16], [3, 66], [47, 66]].map(([x, y]) => (
      <rect key={`${x}${y}`} x={x} y={y} width={10} height={20} rx={4} fill="#1e1e1e" />
    ))}
    <Box x={7} y={4} w={46} h={92} r={15} wash={c("red")} fill="none" sw={3} />
    <Line points={[[17, 9], [19, 27]]} sw={2} />
    <Line points={[[43, 9], [41, 27]]} sw={2} />
    <Oval cx={16} cy={8} w={9} h={7} wash={f("yellow")} sw={2} />
    <Oval cx={44} cy={8} w={9} h={7} wash={f("yellow")} sw={2} />
    <Box x={13} y={36} w={34} h={38} r={6} wash={f("orange")} sw={2.4} />
    <Poly points={[[10, 28], [50, 28], [46, 40], [14, 40]]} wash={f("blue")} sw={2.6} />
    <Line points={[[14, 48], [22, 44], [30, 48]]} sw={2.6} />
    <Oval cx={22} cy={57} w={19} h={18} wash={c("hair")} sw={2.6} />
    <Line points={[[16, 55], [20, 51], [25, 53], [28, 57]]} sw={1.8} stroke={c("skin")} />
    <Box x={34} y={52} w={11} h={15} r={2} wash={f("yellow")} sw={2} />
    <Box x={14} y={77} w={32} h={14} r={3} wash={f("blue")} sw={2.4} />
    <Line points={[[24, 77], [24, 91]]} sw={2} />
    <Line points={[[36, 77], [36, 91]]} sw={2} />
  </svg>
);
