import Link from "next/link";
import { Blob, Box, Doodle, Dot, Line, Oval, Poly } from "@/components/ink/doodles";
import { CarArt } from "./scenes";

const c = (n: string) => `var(--${n})`;
const f = (n: string) => `var(--${n}-fill)`;

const House = () => (
  <svg className="svg" viewBox="0 -44 300 314" aria-hidden="true">
    <Blob points={[[4, 262], [40, 238], [150, 230], [262, 238], [297, 262]]} wash={f("green")} fill={c("green")} gap={11} stroke={c("green")} />
    <Box x={204} y={26} w={30} h={62} wash={f("gray")} sw={3.4} />
    <Line points={[[219, 18], [210, 4], [228, -8], [218, -24], [232, -36]]} stroke={c("text-secondary")} sw={4} />
    <Box x={58} y={112} w={186} h={132} wash={f("yellow")} sw={4} />
    <Poly points={[[34, 118], [150, 24], [268, 118]]} wash={f("red")} fill={c("red")} gap={11} sw={4.4} />
    <Oval cx={150} cy={86} w={34} wash={f("blue")} sw={3.2} />
    <Box x={128} y={164} w={46} h={80} r={20} wash={f("blue")} fill={c("blue")} gap={8} sw={3.6} />
    <Dot x={163} y={208} r={4} />
    {[78, 192].map((x) => (
      <g key={x}>
        <Box x={x} y={150} w={34} h={38} r={3} wash={c("note")} sw={3.2} />
        <Line points={[[x + 17, 151], [x + 17, 187]]} sw={2.2} />
        <Line points={[[x + 1, 169], [x + 33, 169]]} sw={2.2} />
      </g>
    ))}
    <Box x={126} y={245} w={52} h={12} r={3} wash={f("orange")} sw={2.8} />
  </svg>
);

const Hello = () => (
  <svg className="svg" viewBox="0 0 120 100" aria-hidden="true">
    <Blob points={[[16, 40], [22, 16], [60, 8], [98, 15], [106, 40], [99, 66], [62, 73], [46, 73], [28, 92], [30, 69], [20, 60]]} wash={f("violet")} fill={c("violet")} sw={3.2} />
    <text x="61" y="56" textAnchor="middle" style={{ fontSize: 44, fontWeight: 800, fill: "#1e1e1e", stroke: "#ffffff", strokeWidth: 7, paintOrder: "stroke", fontFamily: "var(--hand)" }}>Hi</text>
  </svg>
);

const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-6} y={-34} w={12} h={34} wash={f("orange")} />
    <Oval cx={0} cy={-62} w={62} h={72} wash={f("green")} fill={c("green")} gap={8} sw={3} />
  </g>
);
const Tuft = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Line points={[[0, 0], [-5, -8], [-10, -12]]} stroke={c("green")} />
    <Line points={[[2, 0], [2, -10], [4, -17]]} stroke={c("green")} />
    <Line points={[[4, 0], [10, -7], [15, -9]]} stroke={c("green")} />
  </g>
);

const places = [
  { at: "home", href: "/", label: "Home", art: <House /> },
  { at: "work", href: "/work", label: "Work", art: <div className="wipe__car"><CarArt /></div> },
  { at: "projects", href: "/projects", label: "Projects", art: <Doodle name="dock-folders" /> },
  { at: "about", href: "/about", label: "About", art: <Hello /> },
  { at: "contact", href: "/contact", label: "Contact", art: <Doodle name="contact" /> },
];

// What is under the 404: a path home, with every main page along the way.
export function WayHome() {
  return (
    <>
      <svg className="wipe__path wipe__path--wide" viewBox="0 0 1100 560" preserveAspectRatio="none" aria-hidden="true">
        <Line points={[[120, 190], [60, 290], [90, 410], [180, 420], [270, 330], [350, 220], [450, 170], [545, 240], [590, 360], [660, 450], [770, 470], [860, 440]]} stroke={c("orange")} sw={7} />
      </svg>
      <svg className="wipe__extras" viewBox="0 0 1100 560" aria-hidden="true">
        <Oval cx={690} cy={92} w={84} wash={c("note")} stroke={c("orange")} sw={3.4} />
        <Blob points={[[250, 96], [262, 74], [290, 72], [306, 54], [338, 62], [350, 82], [372, 96]]} wash={f("gray")} sw={3} />
        <Tree x={742} y={330} s={0.9} />
        <Tree x={1050} y={496} s={1.15} />
        <Tree x={424} y={500} s={1.1} />
        <Tree x={480} y={516} s={0.75} />
        {[[60, 510], [180, 520], [350, 506], [560, 530], [720, 526], [860, 524], [960, 516], [250, 210]].map(([x, y]) => (
          <Tuft key={x} x={x} y={y} />
        ))}
      </svg>
      <svg className="wipe__path wipe__path--tall" viewBox="0 0 360 640" preserveAspectRatio="none" aria-hidden="true">
        <Line points={[[60, 620], [90, 540], [260, 500], [290, 420], [150, 370], [80, 300], [170, 230], [190, 200]]} stroke={c("orange")} sw={6} />
      </svg>
      <ul className="wipe__places">
        {places.map((p) => (
          <li key={p.at} className={`place place--${p.at}`}>
            <Link href={p.href} draggable={false}>
              {p.art}
              <b>{p.label}</b>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export const EraserArt = () => (
  <svg className="svg" viewBox="0 0 120 74" aria-hidden="true">
    <Box x={5} y={34} w={110} h={34} r={5} wash={f("gray")} fill={c("gray")} gap={6} sw={3} />
    <Box x={3} y={6} w={114} h={34} r={8} wash={c("blue")} sw={3.4} />
    <Line points={[[14, 14], [70, 13]]} stroke={c("paper")} sw={3} />
  </svg>
);
