import { World } from "@/components/World";
import { Chapters } from "@/components/Chapters";
import { Back, WorkLinks, WorkPager } from "@/components/pieces";
import { Frame, RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { type Part, TimeStudy } from "@/components/worlds/Wasserstrom";
import { site } from "@/content/site";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";
import type { Pt } from "@/lib/rough";

export const metadata = workMeta("wasserstrom");
const e = work("wasserstrom");
const role = e.positions[0];
const [started, finished] = e.range.split(" – ");
const [hours, drawings] = [30, "3,000+"]; // from this job in content/site.ts

const steel = "var(--ws-steel)", shade = "var(--ws-shade)", red = "var(--red)";

// The table is a real little model, in inches, seen in isometric.
const iso = (x: number, y: number, z: number): Pt => [383 + (x - y) * 4.5, 492 + (x + y) * 2.6 - z * 5.2];
const [W, D, H] = [60, 30, 36];

function Face({ points, tone, seed, gap = 9, sw = 2.5 }: { points: Pt[]; tone?: string; seed: number; gap?: number; sw?: number }) {
  return (
    <>
      <RPoly points={points} stroke="none" fill="var(--paper)" fillStyle="solid" />
      <RPoly points={points} fill={tone} seed={seed} gap={gap} sw={sw} rough={0.7} />
    </>
  );
}

function Box({ from: [x, y, z], to: [X, Y, Z], seed, gap, sw }: { from: number[]; to: number[]; seed: number; gap?: number; sw?: number }) {
  return (
    <>
      <Face points={[iso(x, Y, z), iso(X, Y, z), iso(X, Y, Z), iso(x, Y, Z)]} tone={steel} seed={seed} gap={gap} sw={sw} />
      <Face points={[iso(X, y, z), iso(X, Y, z), iso(X, Y, Z), iso(X, y, Z)]} tone={shade} seed={seed + 1} gap={(gap ?? 9) * 0.7} sw={sw} />
      <Face points={[iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)]} seed={seed + 2} sw={sw} />
    </>
  );
}

function Legs({ x, seed }: { x: number; seed: number }) {
  return (
    <>
      {[2, D - 5].map((y, i) => (
        <g key={y}>
          <REllipse cx={iso(x + 1.5, y + 1.5, 1)[0]} cy={iso(x + 1.5, y + 1.5, 1)[1]} w={24} h={14} fill={shade} gap={4} seed={seed + 9 + i} />
          <Box from={[x, y, 2]} to={[x + 3, y + 3, H - 2]} seed={seed + i * 4} gap={7} />
          {i === 0 && <Box from={[x + 0.5, 5, 26]} to={[x + 2.5, D - 5, 28]} seed={seed + 14} gap={6} />}
        </g>
      ))}
    </>
  );
}

const hole = [34, 8, 52, 23];

function Top() {
  const [a, b, c, d] = hole;
  const ring = (x: number, y: number, X: number, Y: number, z: number) => [iso(x, y, z), iso(X, y, z), iso(X, Y, z), iso(x, Y, z)];
  const path = (p: Pt[]) => `M${p.map((q) => q.join(" ")).join("L")}Z`;
  return (
    <>
      <path d={path(ring(0, 0, W, D, H)) + path(ring(a, b, c, d, H))} fill="var(--paper)" fillRule="evenodd" />
      {[[0, 0, a, D], [c, 0, W, D], [a, 0, c, b], [a, d, c, D]].map((r, i) => (
        <RPoly key={i} points={ring(r[0], r[1], r[2], r[3], H)} stroke="none" fill="var(--ws-sheen)" seed={i + 3} gap={15} angle={-62} sw={2} />
      ))}
      <Face points={[iso(0, D, H - 2), iso(W, D, H - 2), iso(W, D, H), iso(0, D, H)]} tone={steel} seed={41} gap={6} />
      <Face points={[iso(W, 0, H - 2), iso(W, D, H - 2), iso(W, D, H), iso(W, 0, H)]} tone={shade} seed={42} gap={5} />
      <RPoly points={ring(0, 0, W, D, H)} seed={43} sw={3} rough={0.7} />
      <RPoly points={ring(a, b, c, d, H)} seed={44} rough={0.6} />
    </>
  );
}

function Bowl() {
  const [x, y, X, Y] = hole, z = H - 1, low = H - 9;
  const rim = [iso(x, y, z), iso(X, y, z), iso(X, Y, z), iso(x, Y, z)];
  const drain = iso(X - 5, Y - 4.5, low);
  return (
    <>
      <Face points={[iso(x, Y, low), iso(X, Y, low), iso(X, Y, z), iso(x, Y, z)]} tone={steel} seed={51} />
      <Face points={[iso(X, y, low), iso(X, Y, low), iso(X, Y, z), iso(X, y, z)]} tone={shade} seed={52} gap={6} />
      <clipPath id="ws-rim">
        <path d={`M${rim.map((p) => p.join(" ")).join("L")}Z`} />
      </clipPath>
      <g clipPath="url(#ws-rim)">
        <Face points={[iso(x, y, low), iso(X, y, low), iso(X, Y, low), iso(x, Y, low)]} seed={53} />
        <Face points={[iso(x, y, low), iso(X, y, low), iso(X, y, z), iso(x, y, z)]} tone={steel} seed={54} gap={6} />
        <Face points={[iso(x, y, low), iso(x, Y, low), iso(x, Y, z), iso(x, y, z)]} tone={shade} seed={55} gap={5} />
        <REllipse cx={drain[0]} cy={drain[1]} w={26} h={14} fill={shade} gap={4} seed={56} />
      </g>
      <RPoly points={rim} seed={57} sw={3} rough={0.6} />
    </>
  );
}

function Faucet() {
  const spout = [iso(43, 4, H), iso(43, 4, H + 14), iso(43, 6, H + 19), iso(43, 11, H + 18), iso(43, 13, H + 12)];
  return (
    <>
      <REllipse cx={spout[0][0]} cy={spout[0][1]} w={66} h={24} fill={steel} gap={5} seed={61} />
      {[-1, 1].map((k) => (
        <g key={k}>
          <RLine x1={spout[0][0] + k * 24} y1={spout[0][1] + k * 8} x2={spout[0][0] + k * 24} y2={spout[0][1] + k * 8 - 20} sw={7} seed={62} />
          <REllipse cx={spout[0][0] + k * 24} cy={spout[0][1] + k * 8 - 24} w={24} h={12} fill={k < 0 ? "var(--red-fill)" : "var(--blue-fill)"} gap={3} seed={64 + k} />
        </g>
      ))}
      <RCurve points={spout} sw={15} rough={0.3} />
      <RCurve points={spout} stroke="var(--paper)" sw={9} rough={0.3} />
      <RCurve points={spout.map(([x, y]): Pt => [x + 2, y])} stroke={steel} sw={2.5} rough={0.3} />
    </>
  );
}

// Part number balloons, in red pencil, with a leader line to the part.
const balloon = (n: number, [x, y]: Pt, to: Pt) => (
  <g className="ws-balloon">
    <RArrow points={[[x, y], [(x + to[0]) / 2, (y + to[1]) / 2 - 5], to]} stroke={red} seed={n + 80} head={10} />
    <REllipse cx={x} cy={y} w={44} h={44} stroke={red} fill="var(--paper)" fillStyle="solid" seed={n + 90} sw={2.5} />
    <text x={x} y={y + 8} textAnchor="middle" fontSize={25} style={{ fill: red, fontFamily: "var(--pen)", fontWeight: 700 }}>{n}</text>
  </g>
);

// Dimensions along the front and side of the top, set on the same slant as the drawing.
const sizes = (
  <g className="ws-balloon">
    {([[[0, D + 7], [W, D + 7], W, 30], [[W + 7, D], [W + 7, 0], D, -30]] as [Pt, Pt, number, number][]).map(([a, b, inches, tilt], i) => {
      const [p, q] = [iso(...a, H - 2), iso(...b, H - 2)], mid: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      return (
        <g key={inches} stroke="none">
          <RArrow points={[mid, [(mid[0] + p[0]) / 2, (mid[1] + p[1]) / 2], p]} sw={1.5} seed={i + 1} head={11} />
          <RArrow points={[mid, [(mid[0] + q[0]) / 2, (mid[1] + q[1]) / 2], q]} sw={1.5} seed={i + 3} head={11} />
          <text x={mid[0]} y={mid[1] + 6} textAnchor="middle" fontSize={21} transform={`rotate(${tilt} ${mid.join(" ")})`} style={{ fontFamily: "var(--pen)", paintOrder: "stroke", stroke: "var(--paper)", strokeWidth: 12 }}>
            {inches} in
          </text>
        </g>
      );
    })}
  </g>
);

const parts: Part[] = [
  { name: "Left legs", from: [-146, 0], needs: [], art: <Legs x={2} seed={11} />, balloon: balloon(1, [236, 652], iso(2, D - 3, 9)) },
  { name: "Undershelf", from: [-26, 104], needs: [0, 2], why: "The legs hold up the shelf. Legs first.", art: <Box from={[5, 2, 9]} to={[W - 5, D - 2, 11]} seed={31} gap={6} />, balloon: balloon(3, [372, 696], iso(36, D - 2, 9)) },
  { name: "Right legs", from: [118, 26], needs: [], art: <Legs x={W - 5} seed={21} />, balloon: balloon(2, [674, 676], iso(W - 2, 5, 6)) },
  { name: "Sink bowl", from: [-44, 12], aside: [-350, 262], needs: [4], why: "No top, no sink hole. Top first.", art: <Bowl />, balloon: balloon(5, [648, 470], iso(52, 13, 31)) },
  { name: "Top", from: [-44, -152], needs: [0, 2], why: "The top needs legs to stand on. Legs first.", art: <Top />, balloon: <>{balloon(4, [200, 350], iso(3, D - 5, H))}<g className="ws-sizes">{sizes}</g></> },
  { name: "Backsplash", from: [150, -196], needs: [4], why: "The backsplash bolts onto the top. Top first.", art: <Box from={[0, 0, H]} to={[W, 1.5, H + 9]} seed={71} gap={12} />, balloon: balloon(6, [590, 296], iso(40, 0, H + 9)) },
  { name: "Faucet", from: [-44, -256], needs: [4], why: "The faucet goes on the top. Top first.", art: <Faucet />, balloon: balloon(7, [456, 344], iso(41, 7, H + 13)) },
];

// Center lines show where each floating part belongs.
const moved = ([x, y]: Pt, [dx, dy]: Pt): Pt => [x + dx, y + dy];
const axes = (
  <>
    {([[iso(43, 4, H), 6, 4], [iso(43, 15.5, H - 4), 4, 3]] as [Pt, number, number][]).map(([p, a, b]) => {
      const [from, to] = [moved(p, parts[a].from), moved(p, parts[b].from)];
      return <RLine key={a} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={red} dash="22 7 4 7" sw={1.5} rough={0.5} />;
    })}
  </>
);

// Someone standing, feet at y 0, about 190 tall.
function Person({ x, y, shirt, hair, arms, children, seed }: { x: number; y: number; shirt: string; hair: string; arms: Pt[][]; children?: React.ReactNode; seed: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <RCurve points={[[-12, -70], [-15, -36], [-14, -4]]} sw={13} rough={0.6} seed={seed} />
      <RCurve points={[[12, -70], [17, -36], [16, -4]]} sw={13} rough={0.6} seed={seed + 1} />
      <RLine x1={-14} y1={-2} x2={-28} y2={-2} sw={10} seed={seed + 2} />
      <RLine x1={16} y1={-2} x2={30} y2={-2} sw={10} seed={seed + 3} />
      <RRect x={-27} y={-138} w={54} h={74} r={18} stroke="none" fill="var(--paper)" fillStyle="solid" />
      <RRect x={-27} y={-138} w={54} h={74} r={18} fill={shirt} gap={6} seed={seed + 4} sw={3} />
      <REllipse cx={0} cy={-164} w={44} h={48} fill="var(--skin)" fillStyle="solid" seed={seed + 5} sw={3} />
      <RCurve points={[[-23, -166], [-20, -188], [0, -195], [20, -188], [23, -168], [12, -180], [-8, -180], [-23, -166]]} fill={hair} fillStyle="solid" seed={seed + 6} />
      {arms.map((a, i) => (
        <RCurve key={i} points={a} sw={6} seed={seed + 7 + i} />
      ))}
      {children}
    </g>
  );
}

const eyes = <path d="M-4 -166v3M10 -166v3M-2 -153q7 5 12 -1" fill="none" stroke="var(--ink)" strokeWidth={3.5} strokeLinecap="round" />;

function Bridge() {
  const deck = (x: number) => 330 - 74 * Math.sin(((x - 330) / 540) * Math.PI);
  const posts = [330, 398, 465, 532, 600, 668, 735, 802, 870];
  return (
    <svg className="svg" viewBox="0 0 1200 470" aria-hidden="true">
      <RLine x1={10} y1={432} x2={330} y2={430} sw={3.5} seed={1} />
      <RLine x1={870} y1={430} x2={1190} y2={432} sw={3.5} seed={2} />
      {posts.slice(0, -1).map((x, i) => {
        const X = posts[i + 1];
        return (
          <g key={x}>
            <RLine x1={x} y1={deck(x)} x2={X} y2={deck(X)} sw={5} seed={i + 10} />
            <RLine x1={x} y1={deck(x) + 64} x2={X} y2={deck(X) + 64} sw={3} seed={i + 20} />
            <RLine x1={x} y1={deck(x)} x2={x} y2={deck(x) + 64} sw={2.5} seed={i + 30} />
            <RLine x1={i % 2 ? X : x} y1={deck(i % 2 ? X : x)} x2={i % 2 ? x : X} y2={deck(i % 2 ? x : X) + 64} sw={2.5} stroke={red} seed={i + 40} />
          </g>
        );
      })}
      <RLine x1={870} y1={330} x2={870} y2={430} sw={3} seed={50} />
      <RLine x1={330} y1={330} x2={330} y2={430} sw={3} seed={51} />

      <Person x={96} y={430} shirt="var(--blue-fill)" hair="var(--orange-fill)" seed={60} arms={[[[22, -124], [48, -104], [78, -112]], [[-22, -124], [6, -92], [60, -88]]]}>{eyes}</Person>
      <RPoly points={[[158, 372], [288, 246], [304, 260], [176, 386]]} fill="var(--yellow-fill)" fillStyle="solid" sw={3} seed={70} />
      <RPoly points={[[176, 334], [246, 266], [262, 280], [194, 348]]} fill="var(--paper)" fillStyle="solid" seed={71} />
      <path d="M200 326l34 -34M212 330l22 -22" stroke="var(--blue)" strokeWidth={2.5} strokeLinecap="round" />
      <RCurve points={[[228, 332], [236, 380], [212, 430]]} sw={4} seed={72} />
      <RCurve points={[[236, 380], [262, 430]]} sw={4} seed={73} />
      <RLine x1={176} y1={318} x2={190} y2={330} stroke={red} sw={5} seed={74} />

      <Person x={560} y={deck(560)} shirt="var(--green-fill)" hair="var(--hair)" seed={80} arms={[[[-22, -122], [8, -96], [38, -86]], [[22, -124], [34, -108], [42, -100]]]}>
        <RCurve points={[[-20, -160], [-13, -145], [2, -139], [16, -145], [21, -160], [10, -154], [-8, -154], [-20, -160]]} fill="var(--hair)" fillStyle="solid" seed={81} sw={1.5} />
        <RRect x={-14} y={-173} w={15} h={13} r={5} seed={82} />
        <RRect x={5} y={-173} w={15} h={13} r={5} seed={83} />
        <path d="M-6 -167v2M12 -167v2" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
      </Person>
      {Array.from({ length: 13 }, (_, i) => {
        const y = 174 - i * 13, x = 592 + Math.sin(i / 2.6) * 13;
        return <RRect key={i} x={x} y={y} w={92 - (i % 3) * 5} h={13} r={2} fill={["var(--paper)", "var(--blue-fill)", "var(--paper)", "var(--yellow-fill)"][i % 4]} fillStyle="solid" seed={i + 90} />;
      })}

      <RPoly points={[[956, 344], [1080, 344], [1080, 358], [956, 358]]} fill="var(--ws-shade)" gap={6} sw={3} seed={110} />
      <RLine x1={968} y1={358} x2={966} y2={430} sw={5} seed={111} />
      <RLine x1={1068} y1={358} x2={1070} y2={430} sw={5} seed={112} />
      <RPoly points={[[976, 306], [1034, 306], [1034, 343], [976, 343]]} fill={steel} gap={6} sw={2.5} seed={113} />
      <Person x={1120} y={430} shirt="var(--orange-fill)" hair="var(--gray-fill)" seed={120} arms={[[[-22, -124], [-44, -104], [-64, -116]], [[22, -124], [4, -94], [-46, -100]]]}>
        <RPoly points={[[-26, -186], [18, -186], [22, -146], [-4, -130], [-28, -146]]} fill="var(--ink)" fillStyle="solid" seed={121} />
        <RRect x={-22} y={-172} w={28} h={13} r={2} fill="var(--green-fill)" fillStyle="solid" seed={122} />
      </Person>
      <RLine x1={1058} y1={316} x2={1036} y2={310} sw={5} stroke={red} seed={123} />
      <g className="ws-sparks" stroke="var(--yellow)" strokeWidth={3.5} strokeLinecap="round">
        <path d="M1030 296l-10 -24M1040 292l2 -28M1020 304l-26 -10M1048 298l16 -20M1022 314l-20 8" />
      </g>

      <RArrow points={[[806, 96], [760, 82], [702, 98]]} stroke="var(--blue)" seed={130} />
      <text x={816} y={106} fontSize={34} style={{ fill: "var(--blue)", fontWeight: 600 }}>{drawings} drawings</text>
      <text x={64} y={466} fontSize={24} style={{ fontFamily: "var(--pen)" }}>engineering</text>
      <text x={1180} y={466} textAnchor="end" fontSize={24} style={{ fontFamily: "var(--pen)" }}>manufacturing</text>
    </svg>
  );
}

export default function Page() {
  return (
    <World name="wasserstrom">
      <main id="main" className="page page--detail ws">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <header className="ws-sheet">
          <i className="ws-tape" /><i className="ws-tape" /><i className="ws-tape" />
          <h1>{e.company}</h1>
          <div className="ws-intro">
            <p className="subhead">{e.summary}</p>
            <p className="small">
              {role.title}<br />{e.location}<br />{e.range}
            </p>
            <WorkLinks e={e} />
          </div>
          <TimeStudy parts={parts} axes={axes} hours={hours} />
        </header>

        <section className="ws-story" aria-labelledby="story">
          <h2 id="story" className="heading">What the stopwatch was for</h2>
          <div className="ws-columns">
            {e.writeup.slice(0, -1).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="ws-bridge">
            <Bridge />
            <p>{e.writeup.at(-1)}</p>
          </div>
        </section>

        <section className="ws-block boxed" aria-labelledby="role">
          <Frame w={1100} h={220} r={0} seed={5} sw={3} fill="var(--paper)" fillStyle="solid" />
          <div className="ws-block__name">
            <img className="logo" src={e.logo} alt="N. Wasserstrom & Sons logo" width={64} height={64} />
            <div>
              <h2 id="role" className="title">{role.title}</h2>
              <p className="small">{role.dates}</p>
              <p className="small">{e.location}</p>
              <p className="small">Drawn by {site.name}</p>
            </div>
          </div>
          <ul>
            {role.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <table>
            <thead>
              <tr><th>Rev.</th><th>Description</th><th>Date</th></tr>
            </thead>
            <tbody>
              <tr><td>A</td><td>Internship starts</td><td>{started}</td></tr>
              <tr><td>B</td><td>Internship ends</td><td>{finished}</td></tr>
            </tbody>
          </table>
        </section>
        <Chapters slug={e.slug} />
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
