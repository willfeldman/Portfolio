import { Frame, RCurve, RLine, RPoly, RRect } from "@/components/ink/Rough";

// The things in the marker tray. Everyone has a face, and the nib points up so a picked
// marker can follow the mouse with its tip on the pointer.
const mouths = ["M13 50q4 4 8 0", "M12.5 49h9q-1 6-4.5 6t-4.5-6z", "M13 51q5 3 8-2", "M15 51a2 2.4 0 1 0 4 0a2 2.4 0 1 0-4 0"];

export function Marker({ color, i }: { color: string; i: number }) {
  return (
    <svg className="mk" viewBox="0 0 34 96" aria-hidden="true" style={{ "--c": color, "--i": i } as React.CSSProperties}>
      <RPoly points={[[14, 14], [16, 3], [20, 5], [21, 14]]} fill={color} fillStyle="solid" seed={i + 2} sw={2} rough={0.4} />
      <RPoly points={[[9, 28], [12, 14], [22, 14], [25, 28]]} fill="var(--gray-fill)" fillStyle="solid" seed={i + 3} sw={2.2} rough={0.5} />
      <RRect x={5} y={27} w={24} h={80} r={4} fill="var(--paper)" fillStyle="solid" seed={i + 5} sw={2.4} rough={0.6} />
      <rect x={6.5} y={62} width={21} height={8} fill={color} />
      <g className="mk__eyes" fill="var(--ink)">
        <ellipse cx={12.5} cy={42} rx={1.9} ry={2.6} />
        {i === 2 ? <path d="M19 43q2.5-3 5 0" fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" /> : <ellipse cx={21.5} cy={42} rx={1.9} ry={2.6} />}
      </g>
      <path d={mouths[i]} fill={i === 1 ? "var(--red)" : "none"} stroke="var(--ink)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <g className="mk__cap">
        <RRect x={5} y={2} w={24} h={31} r={6} fill={color} fillStyle="solid" seed={i + 9} sw={2.4} rough={0.6} />
        <path d="M11 9v15" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function EraserBlock() {
  return (
    <svg className="mk mk--eraser" viewBox="0 0 64 60" aria-hidden="true">
      <RRect x={5} y={30} w={54} h={34} r={2} fill="var(--gray-fill)" fillStyle="solid" seed={4} sw={2.4} rough={1} />
      <RRect x={3} y={4} w={58} h={29} r={6} fill="var(--blue-fill)" fillStyle="solid" seed={7} sw={2.4} rough={0.8} />
      <path className="mk__asleep" d="M19 16q3.5 3.5 7 0M38 16q3.5 3.5 7 0" fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" />
      <g className="mk__awake" fill="var(--ink)">
        <ellipse cx={22.5} cy={16} rx={2.1} ry={2.9} />
        <ellipse cx={41.5} cy={16} rx={2.1} ry={2.9} />
      </g>
      <path d="M28 22q4 4 8 0" fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function NotePad() {
  return (
    <svg className="mk mk--pad" viewBox="0 0 50 60" aria-hidden="true">
      <RRect x={6} y={8} w={40} h={56} r={1} fill="var(--orange-fill)" fillStyle="solid" seed={3} sw={2.2} rough={0.8} />
      <RPoly points={[[3, 5], [32, 3], [43, 13], [43, 64], [3, 64]]} fill="var(--yellow-fill)" fillStyle="solid" seed={6} sw={2.4} rough={0.8} />
      <RCurve points={[[32, 3], [32, 13], [43, 13]]} seed={8} sw={2} rough={0.4} />
      <RLine x1={23} y1={19} x2={23} y2={35} seed={9} sw={3} rough={0.5} />
      <RLine x1={15} y1={27} x2={31} y2={27} seed={10} sw={3} rough={0.5} />
    </svg>
  );
}

export const Ledge = () => (
  <span className="tray__ledge">
    <Frame w={300} h={30} r={6} fill="var(--gray-fill)" fillStyle="solid" seed={12} sw={2.6} rough={1} />
  </span>
);
