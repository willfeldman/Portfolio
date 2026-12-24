import { RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Blob } from "./ink";

const ink = "var(--ink)";

const drawings: Record<string, React.ReactNode> = {
  // No cookies.
  Visits: (
    <>
      <Blob points={[[60, 16], [92, 26], [104, 60], [92, 94], [58, 104], [26, 92], [16, 58], [30, 26]]} fill="#e6a765" stroke={ink} sw={3} seed={2} />
      {[[46, 42], [74, 38], [82, 66], [54, 76], [36, 64]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5.5" fill="#5c3a1e" />
      ))}
      <RLine x1={8} y1={104} x2={112} y2={14} stroke="var(--red)" sw={6} seed={3} />
    </>
  ),
  "Ask about Will": (
    <>
      <Blob points={[[60, 14], [98, 22], [110, 50], [94, 76], [62, 82], [34, 106], [38, 78], [14, 62], [16, 30]]} fill="var(--blue-fill)" stroke={ink} sw={3} seed={4} />
      <RCurve points={[[46, 40], [54, 28], [70, 32], [70, 44], [60, 52]]} stroke={ink} sw={4} seed={5} />
      <circle cx="59" cy="65" r="3.6" fill={ink} />
    </>
  ),
  "Drawing on the board": (
    <>
      <RCurve points={[[10, 98], [28, 74], [44, 98], [60, 76], [76, 96]]} stroke="var(--green)" sw={5} seed={6} />
      <g transform="rotate(38 74 50)">
        <RRect x={62} y={4} w={24} h={62} r={4} fill="var(--green)" fillStyle="solid" stroke={ink} sw={3} seed={7} />
        <RLine x1={62} y1={26} x2={86} y2={26} stroke={ink} sw={3} seed={8} />
        <RPoly points={[[67, 66], [81, 66], [76, 80], [72, 80]]} fill={ink} fillStyle="solid" stroke={ink} sw={2.5} seed={9} />
      </g>
    </>
  ),
  Email: (
    <>
      <RRect x={10} y={28} w={100} h={68} r={5} fill="var(--paper)" fillStyle="solid" stroke={ink} sw={3} seed={10} />
      <RCurve points={[[12, 32], [58, 70], [108, 32]]} stroke={ink} sw={3} seed={11} />
      <REllipse cx={60} cy={68} w={20} h={20} fill="var(--red)" fillStyle="solid" stroke={ink} sw={2.5} seed={12} />
    </>
  ),
  Questions: (
    <>
      <RCurve points={[[36, 42], [42, 20], [66, 14], [84, 30], [78, 50], [60, 60], [59, 76]]} stroke="var(--red)" sw={9} seed={13} />
      <circle cx="59" cy="98" r="7" fill="var(--red)" />
    </>
  ),
};

export const PrivacyDrawing = ({ of }: { of: string }) => (
  <svg className="pv-draw" viewBox="0 0 120 120" aria-hidden="true">
    {drawings[of]}
  </svg>
);
