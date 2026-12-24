import { World } from "@/components/World";
import { Chapters } from "@/components/Chapters";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Back, Story, WorkLinks, WorkPager } from "@/components/pieces";
import { Pass } from "@/components/worlds/Toast";
import { curve, hachure, type Pt } from "@/lib/rough";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";

export const metadata = workMeta("toast");
const e = work("toast");
const steps = [...e.positions].reverse();

// A closed shape drawn by hand: flat color, a little off its own outline.
function Blob({ p, fill = "var(--paper)", hatch, seed = 1, sw = 3, off = 2 }: { p: Pt[]; fill?: string; hatch?: string; seed?: number; sw?: number; off?: number }) {
  const pts = [...p, p[0]];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={curve(pts, { rough: 0, passes: 1 })} fill={fill} transform={`translate(${off} ${off})`} />
      {hatch && <path d={hachure(p, { seed, gap: 9 })} stroke={hatch} strokeWidth={3} />}
      <path d={curve(pts, { seed })} stroke="var(--ink)" strokeWidth={sw} />
    </g>
  );
}

// The company's name, one order ticket per letter.
function Tickets() {
  return (
    <h1 className="ts-title">
      {[...e.company].map((c, i) => (
        <span key={i} className="ts-ticket">
          <svg viewBox="0 0 124 176" aria-hidden="true">
            <path className="ts-slip" d="M3 4L121 3L120 168L109 158L98 170L86 159L74 171L62 160L50 171L38 159L27 170L15 160L4 169Z" />
            <RPoly points={[[3, 4], [121, 3], [120, 168], [109, 158], [98, 170], [86, 159], [74, 171], [62, 160], [50, 171], [38, 159], [27, 170], [15, 160], [4, 169]]} sw={2.8} seed={i + 1} rough={0.7} />
            <RLine x1={14} y1={33} x2={52 + ((i * 17) % 30)} y2={32} sw={2.2} seed={i + 10} stroke="var(--text-tertiary)" />
            <RLine x1={92} y1={33} x2={110} y2={32} sw={2.2} seed={i + 20} stroke="var(--text-tertiary)" />
            <RLine x1={12} y1={44} x2={112} y2={43} sw={2} seed={i + 30} dash="5 7" stroke="var(--text-tertiary)" />
          </svg>
          {c}
        </span>
      ))}
    </h1>
  );
}

const Limb = ({ d }: { d: string }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke="var(--ink)" strokeWidth={43} />
    <path d={d} stroke="var(--paper)" strokeWidth={36} />
  </g>
);

function Cook() {
  return (
    <svg className="svg" viewBox="0 0 280 330" aria-hidden="true">
      <Blob seed={40} p={[[42, 340], [44, 262], [76, 230], [118, 214], [162, 214], [204, 230], [236, 262], [238, 340], [240, 760], [40, 760]]} />
      <RCurve points={[[126, 222], [114, 262], [112, 330], [112, 740]]} sw={2.6} seed={41} />
      {[252, 280, 372, 412, 452].map((y) => [96, 132].map((x) => <REllipse key={`${x}${y}`} cx={x} cy={y} w={9} h={9} fill="var(--ink)" fillStyle="solid" seed={x + y} />))}
      <g className="ts-headshake">
        <Blob seed={46} fill="#e9a65b" sw={3.4} p={[[98, 224], [97, 172], [80, 152], [78, 120], [98, 98], [140, 90], [182, 98], [202, 120], [200, 152], [184, 172], [183, 224], [140, 229]]} />
        <Blob seed={47} fill="#ffe3bd" sw={0} off={0} p={[[107, 216], [106, 167], [90, 148], [89, 124], [105, 108], [140, 101], [175, 108], [191, 124], [190, 148], [175, 167], [174, 216], [140, 220]]} />
        <Blob seed={43} fill="var(--red)" p={[[108, 217], [140, 229], [172, 216], [178, 229], [152, 241], [160, 259], [140, 249], [122, 260], [128, 241], [102, 231]]} />
        <ellipse cx={104} cy={168} rx={10} ry={6} fill="var(--red)" opacity={0.35} />
        <ellipse cx={176} cy={168} rx={10} ry={6} fill="var(--red)" opacity={0.35} />
        <ellipse cx={118} cy={150} rx={5.4} ry={7.4} fill="var(--ink)" />
        <ellipse cx={162} cy={150} rx={5.4} ry={7.4} fill="var(--ink)" />
        <Blob seed={56} fill="#8d2b22" off={0} p={[[121, 169], [140, 174], [160, 168], [154, 185], [140, 191], [127, 185]]} />
        <g className="ts-hat">
          <Blob seed={57} sw={3.4} p={[[92, 84], [62, 66], [58, 34], [84, 16], [110, 22], [138, 4], [170, 18], [198, 14], [222, 36], [216, 66], [190, 84]]} />
          <RCurve points={[[112, 76], [106, 56], [110, 42]]} sw={2.4} seed={58} />
          <RCurve points={[[142, 74], [142, 52], [138, 38]]} sw={2.4} seed={59} />
          <RCurve points={[[170, 76], [177, 56], [174, 44]]} sw={2.4} seed={60} />
          <RPoly points={[[90, 80], [192, 80], [191, 110], [91, 110]]} fill="var(--paper)" fillStyle="solid" sw={3.4} seed={61} />
        </g>
      </g>
      <Limb d="M62 268C28 300 48 318 104 314" />
      <Limb d="M218 268C254 300 232 318 178 314" />
      <REllipse cx={125} cy={314} w={33} h={27} fill="#e9a65b" fillStyle="solid" seed={62} sw={3.2} />
      <REllipse cx={156} cy={313} w={33} h={27} fill="#e9a65b" fillStyle="solid" seed={63} sw={3.2} />
      <RCurve points={[[126, 304], [118, 312], [124, 322]]} sw={2.2} seed={64} />
      <RCurve points={[[156, 303], [165, 312], [158, 322]]} sw={2.2} seed={65} />
    </svg>
  );
}

function Bell() {
  return (
    <svg className="svg" viewBox="0 0 130 110" aria-hidden="true">
      <g className="ts-waves">
        <RCurve points={[[14, 48], [4, 34], [6, 16]]} stroke="var(--orange)" sw={4} seed={70} />
        <RCurve points={[[116, 48], [126, 34], [124, 16]]} stroke="var(--orange)" sw={4} seed={71} />
      </g>
      <g className="ts-plunger">
        <RRect x={58} y={14} w={14} h={18} fill="var(--gray-fill)" fillStyle="solid" seed={72} />
        <REllipse cx={65} cy={13} w={32} h={14} fill="var(--red)" fillStyle="solid" seed={73} sw={3} />
      </g>
      <Blob seed={74} fill="var(--yellow-fill)" hatch="var(--yellow)" sw={3.4} p={[[20, 88], [23, 58], [42, 35], [65, 28], [88, 35], [107, 58], [110, 88], [65, 90]]} />
      <RCurve points={[[35, 70], [39, 55], [50, 45]]} stroke="var(--paper)" sw={6} seed={75} />
      <RRect x={10} y={87} w={110} h={15} fill="var(--ts-steel)" fillStyle="solid" seed={76} sw={3} />
    </svg>
  );
}

function Lamp() {
  return (
    <svg className="ts-lamp" viewBox="0 0 220 420" aria-hidden="true">
      <path className="ts-glow" d="M52 118L-30 420H250L168 118Z" />
      <RLine x1={110} y1={-20} x2={110} y2={44} sw={4} seed={80} />
      <Blob seed={81} fill="var(--red)" sw={3.4} p={[[96, 46], [124, 46], [134, 74], [172, 112], [110, 120], [48, 112], [86, 74]]} />
      <RCurve points={[[70, 104], [90, 82], [100, 62]]} stroke="var(--red-fill)" sw={5} seed={82} />
    </svg>
  );
}

function Printer() {
  return (
    <svg className="svg ts-box" viewBox="0 0 400 150" aria-hidden="true">
      <path className="ts-body" d="M26 8H374Q394 8 394 28V120Q394 140 374 140H26Q6 140 6 120V28Q6 8 26 8Z" />
      <RRect x={6} y={8} w={388} h={132} r={20} sw={3.6} seed={83} />
      <RLine x1={8} y1={36} x2={392} y2={35} sw={3} seed={84} />
      <RRect x={22} y={14} w={356} h={12} r={6} fill="var(--ink)" fillStyle="solid" seed={85} />
      <REllipse cx={360} cy={62} w={15} h={15} fill="var(--green)" fillStyle="solid" seed={86} sw={2.6} />
      {[56, 68, 80, 92, 104, 116].map((y) => (
        <RLine key={y} x1={28} y1={y} x2={74} y2={y} sw={3} seed={y} />
      ))}
      <RPoly points={[[36, 140], [34, 149], [72, 149], [70, 140]]} fill="var(--ink)" fillStyle="solid" seed={87} />
      <RPoly points={[[330, 140], [328, 149], [366, 149], [364, 140]]} fill="var(--ink)" fillStyle="solid" seed={88} />
    </svg>
  );
}

function Counter() {
  return (
    <svg className="ts-counter" aria-hidden="true">
      <defs>
        <pattern id="ts-tiles" y="26" width="192" height="96" patternUnits="userSpaceOnUse">
          {[0, 1, 2, 3].map((i) => (
            <RRect key={i} x={i * 48} y={(i % 2) * 48} w={48} h={48} fill="var(--ts-tile)" fillStyle="solid" stroke="none" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={hachure([[i * 48, (i % 2) * 48], [i * 48 + 48, (i % 2) * 48], [i * 48 + 48, (i % 2) * 48 + 48], [i * 48, (i % 2) * 48 + 48]], { seed: i + 3, gap: 8 })} stroke="var(--ts-grout)" strokeWidth={2} fill="none" />
          ))}
          <path d="M0 48H192M48 0V96M96 0V96M144 0V96M0 0V96" stroke="var(--ink)" strokeWidth={2} />
        </pattern>
      </defs>
      <rect y="26" width="100%" height="96" fill="url(#ts-tiles)" />
      <rect className="ts-top" width="100%" height="26" />
      <path className="ts-edge" d="M0 1.5H4000M0 26H4000M0 121H4000" />
    </svg>
  );
}

function TabHead() {
  return (
    <header>
      <h2 id="tab-title">What I shipped at {e.company}</h2>
      <p>Your server: Will Feldman</p>
      <p>{e.range}</p>
    </header>
  );
}

function TabTotal() {
  return (
    <footer>
      <p>
        <span>Things shipped</span>
        <span>{e.receipt!.length}</span>
      </p>
      <p>
        <span>Spreadsheets</span>
        <span>86’d</span>
      </p>
      <p className="ts-sum">
        <span>Total</span>
        <span>{steps.length - 1} promotions</span>
      </p>
      <p className="ts-thanks">Thank you, come again</p>
      <svg viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">
        <path d={Array.from({ length: 58 }, (_, i) => `M${4 + i * 5.1} 0V44`).join("")} strokeDasharray="none" />
        <path className="ts-bars" d={Array.from({ length: 19 }, (_, i) => `M${8 + ((i * 47) % 290)} 0V44`).join("")} />
      </svg>
    </footer>
  );
}

function Slice({ i }: { i: number }) {
  return (
    <svg className="svg" viewBox="0 0 170 200" aria-hidden="true" style={{ "--crumb": `var(--ts-done-${i + 1})`, "--crust": `var(--ts-crust-${i + 1})` } as React.CSSProperties}>
      <RCurve points={[[66, 146], [62, 176], [48, 180]]} sw={4} seed={i + 90} />
      <RCurve points={[[104, 146], [108, 178], [122, 180]]} sw={4} seed={i + 94} />
      {i === 3 ? (
        <>
          <RCurve points={[[30, 96], [8, 74], [14, 44]]} sw={4} seed={98} />
          <RCurve points={[[140, 96], [162, 74], [156, 44]]} sw={4} seed={99} />
        </>
      ) : (
        <>
          <RCurve points={[[30, 100], [12, 116], [18, 134]]} sw={4} seed={i + 100} />
          <RCurve points={[[140, 100], [160, 92 - i * 14], [162, 72 - i * 16]]} sw={4} seed={i + 104} />
        </>
      )}
      <Blob seed={i + 110} fill="var(--crust)" sw={3.6} p={[[36, 70], [22, 48], [28, 24], [56, 12], [85, 9], [114, 12], [142, 24], [148, 48], [134, 70], [136, 140], [126, 151], [85, 153], [44, 151], [34, 140]]} />
      <path d={curve([[46, 70], [33, 48], [38, 32], [60, 22], [85, 19], [110, 22], [132, 32], [137, 48], [124, 70], [126, 136], [118, 142], [85, 143], [52, 142], [44, 136], [46, 70]], { rough: 0, passes: 1 })} fill="var(--crumb)" />
      <g stroke="var(--crust)" strokeWidth={3} strokeLinecap="round" fill="none">
        <path d={hachure([[46, 70], [38, 34], [85, 19], [132, 34], [124, 70], [126, 140], [44, 140]], { seed: i + 7, gap: 26 - i * 5 })} opacity={0.28 + i * 0.08} />
      </g>
      {i === 3 ? (
        <>
          <RPoly points={[[50, 66], [80, 66], [77, 84], [55, 84]]} fill="var(--ts-face)" fillStyle="solid" stroke="var(--ts-face)" sw={3} seed={120} />
          <RPoly points={[[90, 66], [120, 66], [115, 84], [93, 84]]} fill="var(--ts-face)" fillStyle="solid" stroke="var(--ts-face)" sw={3} seed={121} />
          <RLine x1={48} y1={66} x2={122} y2={66} stroke="var(--ts-face)" sw={4} seed={122} />
          <RCurve points={[[70, 104], [88, 114], [106, 102]]} stroke="var(--ts-face)" sw={4} seed={123} />
        </>
      ) : (
        <>
          <circle cx={66} cy={76} r={4.5} fill="var(--ts-face)" />
          <circle cx={104} cy={76} r={4.5} fill="var(--ts-face)" />
          {i === 0 && <RCurve points={[[78, 98], [85, 97], [93, 99]]} stroke="var(--ts-face)" sw={4} seed={124} />}
          {i === 1 && <RCurve points={[[70, 94], [85, 104], [100, 94]]} stroke="var(--ts-face)" sw={4} seed={125} />}
          {i === 2 && <Blob seed={126} fill="var(--red)" p={[[66, 92], [85, 96], [104, 92], [98, 110], [85, 115], [72, 110]]} />}
        </>
      )}
    </svg>
  );
}

function Toaster() {
  return (
    <svg className="svg ts-toaster" viewBox="0 0 320 340" aria-hidden="true">
      <g className="ts-pop">
        <Blob seed={140} fill="var(--ts-crust-2)" p={[[78, 78], [66, 52], [76, 26], [114, 14], [152, 26], [162, 52], [150, 78], [150, 200], [78, 200]]} />
        <path d="M88 82Q76 54 84 38Q112 20 144 38Q152 54 140 82V196H88Z" fill="var(--ts-done-2)" />
        <Blob seed={141} fill="var(--ts-crust-3)" p={[[172, 94], [160, 68], [170, 42], [208, 30], [246, 42], [256, 68], [244, 94], [244, 200], [172, 200]]} />
        <path d="M182 98Q170 70 178 54Q206 36 238 54Q246 70 234 98V196H182Z" fill="var(--ts-done-3)" />
      </g>
      <Blob seed={142} fill="var(--red)" sw={3.6} p={[[26, 316], [24, 200], [38, 168], [70, 158], [250, 158], [282, 168], [296, 200], [294, 316]]} />
      <RCurve points={[[44, 292], [42, 212], [54, 184], [78, 176]]} stroke="var(--red-fill)" sw={6} seed={143} />
      <RRect x={58} y={150} w={204} h={13} r={6} fill="var(--ts-steel)" fillStyle="solid" seed={144} sw={3} />
      <RRect x={292} y={206} w={22} h={18} fill="var(--ts-steel)" fillStyle="solid" seed={145} sw={3} />
      <REllipse cx={232} cy={262} w={46} h={46} fill="var(--ts-steel)" fillStyle="solid" seed={146} sw={3} />
      <RLine x1={232} y1={262} x2={244} y2={246} sw={4} seed={147} />
      <RRect x={52} y={316} w={34} h={14} fill="var(--ink)" fillStyle="solid" seed={148} />
      <RRect x={234} y={316} w={34} h={14} fill="var(--ink)" fillStyle="solid" seed={149} />
    </svg>
  );
}

export default function Page() {
  return (
    <World name="toast">
      <main id="main" className="page page--detail ts">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <div className="ts-pass">
          <div className="ts-rail" aria-hidden="true" />
          <Pass lines={e.receipt!} head={<TabHead />} total={<TabTotal />} cook={<Cook />} bell={<Bell />} lamp={<Lamp />} printer={<Printer />}>
            <Tickets />
            <p className="subhead">{e.summary}</p>
            <p className="caption">
              {e.positions[0].title} · {e.location} · {e.range}
            </p>
            <WorkLinks e={e} />
          </Pass>
          <Counter />
        </div>

        <section className="ts-climb" aria-labelledby="climb-title">
          <div>
            <h2 id="climb-title" className="display-lg">
              A bit toastier each time
            </h2>
            <p className="note">
              {steps.length} jobs, one loaf.
              <svg className="svg" viewBox="0 0 90 60" aria-hidden="true">
                <RArrow points={[[8, 8], [22, 38], [66, 46]]} stroke="var(--blue)" sw={3.4} seed={130} />
              </svg>
            </p>
          </div>
          <ol>
            {steps.map((p, i) => (
              <li key={p.title} style={{ "--i": i } as React.CSSProperties}>
                <Slice i={i} />
                <div>
                  <h3 className="title">{p.title}</h3>
                  <p className="caption">{[p.dates, p.location].filter(Boolean).join(" · ")}</p>
                  {p.summary && <p className="small">{p.summary}</p>}
                  {p.bullets.length > 0 && (
                    <ul className="bullets">
                      {p.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="ts-board" aria-labelledby="specials-title">
          <h2 id="specials-title" className="display-lg">
            The specials
          </h2>
          <dl>
            {e.stats!.map((s) => (
              <div key={s.value}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="ts-story">
          <Story e={e} />
          <Toaster />
        </div>
        <Chapters slug={e.slug} />
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
