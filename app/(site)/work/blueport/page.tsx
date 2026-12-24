import { World } from "@/components/World";
import { Icon } from "@/components/Icon";
import { Chapters } from "@/components/Chapters";
import { Back, WorkLogo, WorkPager } from "@/components/pieces";
import { Frame, type Pen, RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Dim, Race } from "@/components/worlds/Blueport";
import { site } from "@/content/site";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";
import type { Pt } from "@/lib/rough";

export const metadata = workMeta("blueport");
const e = work("blueport");
const role = e.positions[0];

// Numbers from this job in content/site.ts.
const [results, drop, before, after] = [95, 54, 7.118, 3.256];
const [team, price] = ["4-person", "$60,000"];

const white = "#ffffff30", faint = "#ffffff1c", yellow = "var(--yellow)";
const at = (x: number, y: number) => `translate(${x} ${y})`;

// A box you can't see through, then its pencil shading, kept inside the rounded corners.
function Block({ tone = white, ...p }: Pen & { tone?: string; x: number; y: number; w: number; h: number; r?: number }) {
  const { x, y, w, h, r = 0 } = p;
  const inside: Pt[] = [[x + r * 0.3, y + r * 0.3], [x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r], [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3], [x, y + h - r], [x, y + r]];
  return (
    <>
      <RPoly {...p} points={inside} stroke="none" fill="var(--board)" fillStyle="solid" />
      <RPoly {...p} points={inside} stroke="none" fill={tone} />
      <RRect {...p} />
    </>
  );
}

type Sitter = { x: number; seed: number; hair: React.ReactNode; face?: React.ReactNode; prop: React.ReactNode; arms: Pt[][]; tone?: string };

// One seated person, drawn from the front. The seat edge is y 0 and the floor is y 104.
function Sitter({ x, seed, hair, face, prop, arms, tone }: Sitter) {
  return (
    <g transform={at(x, 0)}>
      {[-20, 20].map((leg, i) => (
        <g key={leg}>
          <Block x={leg - 10} y={10} w={20} h={82} r={6} seed={seed + i} tone={faint} />
          <Block x={leg - 16} y={-20} w={32} h={42} r={13} seed={seed + 3 + i} tone={faint} />
          <Block x={leg - 15 + (i ? 3 : -3)} y={88} w={30} h={15} r={8} seed={seed + 5 + i} tone="#ffffff66" />
        </g>
      ))}
      <Block x={-34} y={-122} w={68} h={114} r={22} seed={seed + 8} tone={tone} />
      <Block x={-7} y={-136} w={14} h={18} seed={seed + 9} tone="none" />
      <REllipse cx={0} cy={-158} w={48} h={52} stroke="none" fill="var(--board)" fillStyle="solid" />
      <REllipse cx={0} cy={-158} w={48} h={52} seed={seed + 10} sw={2.5} />
      <path d="M-8 -160v3M8 -160v3" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
      <RCurve points={[[-8, -147], [0, -143], [9, -148]]} seed={seed} />
      {hair}
      {face}
      {prop}
      {arms.map((a, i) => (
        <RCurve key={i} points={a} seed={seed + 20 + i} sw={3} />
      ))}
    </g>
  );
}

function Sofa() {
  return (
    <svg className="svg" viewBox="0 0 700 440" aria-hidden="true">
      <RCurve points={[[96, 330], [90, 160], [128, 132], [350, 126], [574, 132], [610, 160], [604, 330]]} fill={faint} gap={12} seed={2} sw={3} />
      <Block x={52} y={196} w={72} h={150} r={30} seed={3} sw={3} gap={9} />
      <Block x={576} y={196} w={72} h={150} r={30} seed={4} sw={3} gap={9} />
      <REllipse cx={88} cy={226} w={34} h={34} seed={5} />
      <REllipse cx={612} cy={226} w={34} h={34} seed={6} />
      {[0, 1, 2, 3].map((i) => (
        <Block key={i} x={125 + i * 112.5} y={284} w={112} h={42} r={14} seed={i + 10} sw={2.5} gap={9} />
      ))}
      <Block x={64} y={326} w={572} h={32} r={8} seed={16} sw={3} tone={faint} />
      {[84, 340, 604].map((x, i) => (
        <RPoly key={x} points={[[x, 359], [x + 18, 359], [x + 14, 388], [x + 5, 388]]} fill="#ffffff66" gap={5} seed={i + 20} sw={2.5} />
      ))}
      <RLine x1={8} y1={389} x2={692} y2={388} seed={24} sw={2.5} />
      <g transform={at(0, 286)}>
        <Sitter
          x={181} seed={31} tone="#ffffff44"
          hair={<RCurve points={[[-25, -162], [-24, -182], [-6, -192], [18, -188], [26, -172], [24, -160], [14, -174], [-8, -172], [-25, -162]]} fill="#ffffffa6" gap={4} seed={1} />}
          face={
            <>
              <RCurve points={[[-22, -152], [-14, -134], [0, -128], [14, -134], [22, -152], [12, -148], [0, -151], [-12, -148], [-22, -152]]} fill="#ffffff8c" gap={4} seed={4} sw={1.5} />
              <RRect x={-18} y={-168} w={15} h={14} r={5} seed={2} />
              <RRect x={3} y={-168} w={15} h={14} r={5} seed={3} />
            </>
          }
          arms={[[[-30, -98], [-44, -66], [-16, -50]], [[30, -98], [58, -116], [52, -158]]]}
          prop={
            <g>
              <REllipse cx={52} cy={-182} w={40} h={40} stroke="none" fill="var(--board)" fillStyle="solid" />
              <REllipse cx={52} cy={-182} w={40} h={40} stroke={yellow} seed={5} sw={3} />
              <RLine x1={52} y1={-203} x2={52} y2={-211} stroke={yellow} sw={5} />
              <path d="M52 -182V-195M52 -182L60 -177" stroke={yellow} strokeWidth={3} strokeLinecap="round" />
            </g>
          }
        />
        <Sitter
          x={294} seed={51}
          hair={<RCurve points={[[-26, -126], [-30, -160], [-16, -188], [8, -192], [28, -174], [30, -128], [18, -128], [21, -160], [4, -176], [-16, -168], [-18, -128], [-26, -126]]} fill="#ffffff80" gap={5} seed={6} />}
          arms={[[[-30, -96], [-44, -60], [-24, -36]], [[30, -96], [44, -60], [24, -36]]]}
          prop={
            <>
              <Block x={-29} y={-70} w={58} h={38} r={5} seed={7} tone="#ffd43b8c" stroke={yellow} sw={2.5} gap={5} />
              <RLine x1={-36} y1={-30} x2={36} y2={-31} stroke={yellow} sw={4} seed={8} />
            </>
          }
        />
        <Sitter
          x={406} seed={71} tone="#ffffff4d"
          hair={
            <>
              <REllipse cx={0} cy={-194} w={22} h={20} fill="#ffffffa6" gap={4} seed={9} />
              <RCurve points={[[-25, -156], [-22, -178], [0, -187], [22, -178], [25, -156], [12, -172], [-10, -172], [-25, -156]]} fill="#ffffffa6" gap={4} seed={10} />
            </>
          }
          arms={[[[-30, -98], [-48, -70], [-30, -46]], [[30, -98], [46, -80], [32, -64]]]}
          prop={
            <>
              <RRect x={14} y={-84} w={20} h={22} r={4} stroke={yellow} fill="#ffd43b8c" gap={4} seed={11} />
              <RCurve points={[[20, -92], [16, -100], [23, -106], [19, -114]]} stroke={yellow} seed={12} sw={1.5} />
            </>
          }
        />
        <Sitter
          x={519} seed={91}
          hair={
            <>
              <RCurve points={[[-26, -166], [-20, -190], [0, -197], [20, -190], [26, -166]]} fill="#ffffff80" gap={5} seed={13} />
              <RRect x={-28} y={-174} w={56} h={11} r={5} fill="#ffffffa6" gap={4} seed={14} />
            </>
          }
          arms={[[[-30, -96], [-46, -64], [-20, -44]], [[30, -96], [46, -64], [22, -44]]]}
          prop={
            <>
              <Block x={-24} y={-78} w={48} h={56} r={3} seed={15} tone="none" stroke={yellow} sw={2.5} />
              <RLine x1={-15} y1={-62} x2={14} y2={-63} stroke={yellow} seed={16} />
              <RLine x1={-15} y1={-50} x2={8} y2={-50} stroke={yellow} seed={17} />
              <RLine x1={-15} y1={-38} x2={12} y2={-39} stroke={yellow} seed={18} />
            </>
          }
        />
      </g>
      <RCurve points={[[640, 262], [660, 268], [664, 282]]} stroke={yellow} seed={25} />
      <g transform="rotate(7 664 282)">
        <RPoly points={[[664, 276], [698, 302], [698, 362], [574, 362], [574, 302], [630, 302]]} stroke="none" fill="var(--board)" fillStyle="solid" />
        <RPoly points={[[664, 276], [698, 302], [698, 362], [574, 362], [574, 302], [630, 302]]} stroke={yellow} fill="#ffe06633" gap={7} seed={26} sw={3} />
        <text x={636} y={341} textAnchor="middle" fontSize={25} style={{ fill: "var(--yellow)", fontWeight: 700 }}>
          {price}
        </text>
      </g>
      <RLine x1={126} y1={398} x2={126} y2={424} stroke={yellow} seed={27} sw={1.5} />
      <RLine x1={574} y1={398} x2={574} y2={424} stroke={yellow} seed={28} sw={1.5} />
      <RArrow points={[[256, 413], [200, 412], [128, 413]]} stroke={yellow} seed={29} />
      <RArrow points={[[444, 413], [500, 412], [572, 413]]} stroke={yellow} seed={30} />
      <text x={350} y={421} textAnchor="middle" fontSize={24} style={{ fill: "var(--yellow)", fontWeight: 600 }}>
        {team} sofa
      </text>
    </svg>
  );
}

// The furniture on the two search pages.
const goods: [string, React.ReactNode][] = [
  ["sofa", <><Block x={24} y={20} w={72} h={34} r={8} seed={1} /><Block x={14} y={32} w={16} h={34} r={7} seed={2} /><Block x={90} y={32} w={16} h={34} r={7} seed={3} /><Block x={30} y={46} w={60} h={16} r={5} seed={4} /><path d="M24 66v7M96 66v7" stroke="var(--ink)" strokeWidth={4} /></>],
  ["floor lamp", <><RPoly points={[[46, 10], [74, 10], [86, 36], [34, 36]]} stroke="var(--yellow)" fill="#ffd43b8c" gap={5} seed={5} /><RLine x1={60} y1={36} x2={60} y2={72} seed={6} sw={3} /><REllipse cx={60} cy={73} w={36} h={7} seed={7} /></>],
  ["armchair", <><Block x={36} y={12} w={48} h={48} r={14} seed={8} /><Block x={24} y={34} w={18} h={32} r={8} seed={9} /><Block x={78} y={34} w={18} h={32} r={8} seed={10} /><Block x={40} y={46} w={40} h={17} r={5} seed={11} /><path d="M34 66v7M86 66v7" stroke="var(--ink)" strokeWidth={4} /></>],
  ["round table", <><REllipse cx={60} cy={30} w={88} h={22} fill={white} seed={12} /><RCurve points={[[56, 41], [57, 58], [40, 72]]} seed={13} sw={3} /><RCurve points={[[64, 41], [63, 58], [80, 72]]} seed={14} sw={3} /><RLine x1={60} y1={42} x2={60} y2={74} seed={15} sw={3} /></>],
  ["bookshelf", <><Block x={34} y={6} w={52} h={68} seed={16} tone="none" /><path d="M35 28h50M35 51h50" stroke="var(--ink)" strokeWidth={2.5} /><path d="M41 27V13M46 27V11M51 27V14M58 26l5-13M44 50V37M49 50V34M72 50V36M77 50V38M52 73V58M57 73V60M62 73V57" stroke="var(--ink)" strokeWidth={3.5} strokeLinecap="round" /></>],
  ["bed", <><Block x={10} y={12} w={15} h={56} r={5} seed={18} /><Block x={24} y={40} w={84} h={20} r={6} seed={19} /><Block x={26} y={30} w={26} h={13} r={6} seed={20} tone="#ffffff66" /><RCurve points={[[54, 40], [60, 32], [104, 32], [108, 42]]} seed={21} /><path d="M104 60v10" stroke="var(--ink)" strokeWidth={5} /></>],
];

export default function Page() {
  return (
    <World name="blueport">
      <main id="main" className="page page--detail bp">
        <WorkLd slug={e.slug} />
        <Frame w={1300} h={3300} r={0} rough={0.6} seed={40} sw={3} />
        <div className="bp-zones" aria-hidden="true">
          <Frame w={1300} h={3300} r={0} rough={0.4} seed={42} sw={1.5} />
          {[..."12345678"].map((z) => <i key={z}>{z}</i>)}
          {[..."ABCDEFGHJK"].map((z, i) => <b key={z} style={{ top: `${i * 10 + 5}%` }}>{z}</b>)}
        </div>
        <Back to="work" />

        <header className="bp-hero">
          <div className="bp-title">
            <div className="bp-name">
              <h1>{e.company}</h1>
              <Dim>{e.range}</Dim>
            </div>
            <p className="subhead">{e.summary}</p>
            <div className="row-wrap">
              <WorkLogo e={e} />
              <a className="gr-btn gr-btn--primary" href={e.url}>
                <span>blueport.com</span>
                <Icon name="arrowUpRight" size={16} />
              </a>
              <a className="gr-btn gr-btn--outline" href={e.linkedin}>
                <span>LinkedIn</span>
                <Icon name="arrowUpRight" size={16} />
              </a>
            </div>
          </div>
          <div className="bp-sofa">
            <Sofa />
            <ul>
              {role.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </header>

        <section className="bp-race" aria-labelledby="race">
          <div className="bp-race__head">
            <h2 id="race" className="heading">
              How long is {Math.round(before)} seconds?
            </h2>
            <p className="lede">Total Blocking Time is how long a page looks ready but ignores you. This is a search page with {results} results, before and after my team worked on it.</p>
          </div>
          <Race before={before} after={after} results={results} drop={drop} goods={goods.map(([name, art]) => ({ name, art: <svg className="svg" viewBox="0 0 120 80" aria-hidden="true">{art}</svg> }))} />
        </section>

        <section className="bp-fix" aria-labelledby="fix">
          <h2 id="fix" className="heading">
            The fix, in section
          </h2>
          <div className="bp-cuts">
            <figure>
              <b className="bp-detail">A</b>
              <div className="bp-track">
                <div className="boxed bp-call">
                  <Frame w={700} h={92} r={4} seed={50} fill={white} gap={10} sw={2.5} />
                  <span>One search call</span>
                </div>
                <svg className="bp-snip" viewBox="0 0 90 210" aria-hidden="true">
                  <RLine x1={45} y1={84} x2={45} y2={206} stroke={yellow} dash="9 8" seed={52} sw={2.5} />
                  <RPoly points={[[32, 32], [52, 88], [38, 72]]} stroke={yellow} fill={yellow} gap={4} seed={53} sw={2.5} />
                  <RPoly points={[[58, 32], [38, 88], [52, 72]]} stroke={yellow} fill={yellow} gap={4} seed={54} sw={2.5} />
                  <REllipse cx={26} cy={17} w={25} h={31} stroke={yellow} seed={57} sw={4} />
                  <REllipse cx={64} cy={17} w={25} h={31} stroke={yellow} seed={58} sw={4} />
                </svg>
              </div>
              <figcaption>Before, one call did the whole search. The page couldn’t reply until it finished.</figcaption>
            </figure>
            <figure>
              <b className="bp-detail">B</b>
              <div className="bp-track">
                <div className="boxed bp-call bp-call--one">
                  <Frame w={300} h={92} r={4} seed={55} fill={white} gap={10} sw={2.5} />
                  <span>First call</span>
                </div>
                <Dim>delay</Dim>
                <div className="boxed bp-call bp-call--two">
                  <Frame w={300} h={92} r={4} seed={56} sw={2.5} dash="10 7" />
                  <svg className="bp-waiter" viewBox="0 0 80 110" aria-hidden="true">
                    <RCurve points={[[38, 36], [36, 56], [40, 72], [58, 74], [62, 104]]} stroke={yellow} sw={4} seed={5} />
                    <RCurve points={[[40, 72], [48, 78], [48, 106]]} stroke={yellow} sw={4} seed={6} />
                    <RCurve points={[[38, 42], [22, 52], [28, 71]]} stroke={yellow} sw={3} seed={7} />
                    <RCurve points={[[38, 42], [54, 54], [66, 42]]} stroke={yellow} sw={3} seed={8} />
                    <REllipse cx={38} cy={20} w={26} h={27} stroke={yellow} fill="var(--board)" fillStyle="solid" sw={3} seed={9} />
                    <path d="M40 18v2M47 18v2M40 26h6" stroke={yellow} strokeWidth={2.5} strokeLinecap="round" />
                  </svg>
                  <span>Second call</span>
                </div>
              </div>
              <figcaption>After, two calls share the work. The second waits its turn so the page can reply sooner.</figcaption>
            </figure>
          </div>
        </section>

        <div className="bp-end">
          <section className="bp-notes" aria-labelledby="notes">
            <h2 id="notes" className="heading">
              General notes
            </h2>
            <ol>
              {e.writeup.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
          </section>

          <section className="bp-block boxed" aria-labelledby="role">
            <Frame w={440} h={520} r={0} seed={41} sw={3} fill="#0f3466" fillStyle="solid" />
            <div className="bp-block__top">
              <img className="logo" src={e.logo} alt="Blueport Commerce logo" width={56} height={56} />
              <h2 id="role" className="title">
                {role.title}
              </h2>
            </div>
            <dl>
              {[["Drawn by", site.name], ["Dates", role.dates], ["Location", e.location], ["Drawing", `Search page, ${results} results`], ["Scale", "1 second = 1 second"], ["Sheet", "1 of 1"]].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <h3 className="small">Attached sheets</h3>
            <div className="bp-sheets">
              {e.documents?.map((d) => (
                <a key={d.href} href={d.href}>
                  <Icon name="file" size={18} /> {d.title}
                </a>
              ))}
            </div>
          </section>
        </div>

        <Chapters slug={e.slug} />
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
