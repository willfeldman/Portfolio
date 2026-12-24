import { curve, line, type Pt } from "@/lib/rough";
import { Tape } from "./ink";

const outline: Pt[] = [
  [92, 1112], [150, 985], [240, 842], [352, 706], [330, 625], [258, 520], [205, 400], [208, 275], [285, 182], [385, 160], [455, 122], [552, 140], [612, 232], [645, 340], [650, 450], [644, 545], [628, 592],
  [770, 628], [905, 668], [985, 742], [1050, 880], [1110, 985],
];
const rays: [Pt, Pt][] = [[[962, 212], [842, 252]], [[985, 262], [882, 344]], [[1030, 292], [980, 396]], [[944, 152], [812, 146]], [[964, 98], [868, 44]]];

// The portrait, taped up and gone over with a paint marker.
export function Portrait({ src }: { src: string }) {
  return (
    <figure className="ab-portrait">
      <Tape className="ab-portrait__tape-a" />
      <Tape className="ab-portrait__tape-b" />
      <div className="ab-portrait__photo">
        <img src={src} alt="Portrait of Will Feldman, smiling in the sun on a grassy hill, in a teal jacket with a patterned fleece collar" width={1113} height={1113} />
        <svg className="svg" viewBox="0 0 1113 1113" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path className="ink-draw" pathLength={1} d={curve(outline, { seed: 3, rough: 3, passes: 1 })} stroke="#ffffff" strokeWidth={11} />
          {rays.map(([a, b], i) => (
            <path key={i} className="ink-draw" pathLength={1} style={{ "--i": 6 + i } as React.CSSProperties} d={line(...a, ...b, { seed: i + 50, rough: 2 })} stroke="#ffe03b" strokeWidth={13} />
          ))}
        </svg>
      </div>
    </figure>
  );
}
