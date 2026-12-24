import { World } from "@/components/World";
import { Frame, RArrow, RCurve, REllipse, RLine, RPoly, RRect, Underline } from "@/components/ink/Rough";
import { Chapters } from "@/components/Chapters";
import { Back, Roles, Story, WorkLinks, WorkPager } from "@/components/pieces";
import { Lookout, type Sign } from "@/components/worlds/Settle";
import { curve, hachure, type Pt, rng } from "@/lib/rough";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";

export const metadata = workMeta("settle");
const e = work("settle");
const [value, teams, won, capacity] = e.stats!;
const days = 22; // the median response window, from the writeup

// The city and its streetlights are an example, and the page says so. The order and timing follow
// the signals chapter in content/stories/settle.ts.
const signs: Sign[] = [
  {
    tick: "12 months",
    when: "12 months before the RFP",
    title: "The city puts money aside",
    means: "Goose Harbor approves a budget that covers new streetlights. Nobody’s written an RFP yet, but one’s coming.",
    next: "Add the city to your list and find out who takes care of the lights.",
  },
  {
    tick: "9 months",
    when: "9 months before the RFP",
    title: "The old contract is almost up",
    means: "The company running the lights is up for a contract renewal. Anyone can see when the contract ends.",
    next: "Say hello while there’s still time to help.",
  },
  {
    tick: "6 months",
    when: "6 months before the RFP",
    title: "The council talks about it",
    means: "Neighbors say Main Street is too dark. It’s in the meeting minutes, so you know what matters to them.",
    next: "Show them how you’d light up Main Street.",
  },
  {
    tick: "3 months",
    when: "3 months before the RFP",
    title: "A first draft goes around",
    means: "The city shares a draft of what it needs and asks what’s missing. A good reply can shape the deal.",
    next: "Send your reply and pull up your best past answers.",
  },
  {
    tick: "RFP day",
    when: "RFP day",
    title: "Here comes the RFP",
    means: `Now everyone knows. Most teams start here, with a median of ${days} days to respond.`,
    next: "You’re ready. Settle uses your own answers to draft a reply. Your team checks everything before it goes out.",
  },
];

const at = (x: number, y: number, s = 1, r = 0) => `translate(${x} ${y}) rotate(${r}) scale(${s} ${Math.abs(s)})`;

// A closed shape drawn by hand: flat color under a loose outline.
function Blob({ p, fill = "var(--paper)", hatch, seed = 1, sw = 2.6, stroke = "var(--ink)" }: { p: Pt[]; fill?: string; hatch?: string; seed?: number; sw?: number; stroke?: string }) {
  const pts = [...p, p[0]];
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={curve(pts, { rough: 0, passes: 1 })} fill={fill} />
      {hatch && <path d={hachure(p, { seed, gap: 6 })} stroke={hatch} strokeWidth={2.4} />}
      <path d={curve(pts, { seed, rough: 0.8 })} stroke={stroke} strokeWidth={sw} />
    </g>
  );
}

// Faces left. Feet at 0,0.
function Goose({ x, y, s = 1, seed = 1, children }: { x: number; y: number; s?: number; seed?: number; children?: React.ReactNode }) {
  return (
    <g transform={at(x, y, s)}>
      <RCurve points={[[-4, -20], [-6, -1], [-15, 0]]} stroke="var(--orange)" sw={3} seed={seed} />
      <RCurve points={[[9, -20], [12, -1], [3, 0]]} stroke="var(--orange)" sw={3} seed={seed + 1} />
      <Blob seed={seed + 2} p={[[-15, -52], [-22, -38], [-10, -19], [14, -18], [30, -32], [41, -47], [18, -46], [2, -50], [-6, -66], [-7, -84], [-15, -92], [-25, -87], [-24, -79], [-17, -72]]} />
      <RPoly points={[[-24, -88], [-39, -81], [-23, -79]]} fill="var(--orange)" fillStyle="solid" stroke="var(--ink)" sw={2} seed={seed + 3} rough={0.5} />
      <circle cx={-18} cy={-86} r={2} fill="var(--ink)" />
      <RCurve points={[[-4, -40], [6, -29], [18, -30], [29, -39]]} seed={seed + 4} sw={2.2} />
      {children}
    </g>
  );
}

function Face({ x, y, r = 13, hair = "var(--hair)", long, seed = 1 }: { x: number; y: number; r?: number; hair?: string; long?: boolean; seed?: number }) {
  return (
    <g>
      <REllipse cx={x} cy={y} w={r * 2} h={r * 2.15} fill="var(--skin)" fillStyle="solid" seed={seed} sw={2.4} rough={0.6} />
      <Blob seed={seed + 1} fill={hair} sw={2} p={long ? [[x - r - 2, y + 10], [x - r - 1, y - 8], [x - 4, y - r - 4], [x + r, y - 8], [x + r + 2, y + 10], [x + r - 3, y - 2], [x, y - 7], [x - r + 3, y - 2]] : [[x - r, y - 1], [x - r + 1, y - 11], [x, y - r - 5], [x + r, y - 9], [x + r, y - 1], [x + 5, y - 7], [x - 5, y - 6]]} />
      <circle cx={x - 5} cy={y + 1} r={1.6} fill="var(--ink)" />
      <circle cx={x + 5} cy={y + 1} r={1.6} fill="var(--ink)" />
      <RCurve points={[[x - 4, y + 6], [x, y + 8], [x + 5, y + 5]]} sw={1.8} seed={seed + 2} rough={0.4} />
    </g>
  );
}

function Lamp({ x, y, s = 1, seed = 1, lit, r = 0 }: { x: number; y: number; s?: number; seed?: number; lit?: boolean; r?: number }) {
  return (
    <g transform={at(x, y, s, r)}>
      {lit && <circle cx={0} cy={-96} r={26} fill="var(--yellow-fill)" opacity={0.8} />}
      <RLine x1={0} y1={0} x2={0} y2={-80} sw={4} seed={seed} />
      <RLine x1={-8} y1={0} x2={8} y2={0} sw={4} seed={seed + 1} />
      <Blob seed={seed + 2} fill={lit ? "var(--yellow-fill)" : "var(--gray-fill)"} p={[[-8, -82], [-12, -102], [12, -102], [8, -82]]} />
      <RPoly points={[[-15, -102], [0, -116], [15, -102]]} fill="var(--ink)" fillStyle="solid" seed={seed + 3} />
    </g>
  );
}

function House({ x, y, w = 46, h = 34, fill, seed }: { x: number; y: number; w?: number; h?: number; fill: string; seed: number }) {
  return (
    <g transform={at(x, y)}>
      <RRect x={0} y={-h} w={w} h={h} fill="var(--paper)" fillStyle="solid" seed={seed} />
      <RPoly points={[[-6, -h], [w / 2, -h - 24], [w + 6, -h]]} fill={fill} fillStyle="solid" seed={seed + 1} />
      <RRect x={w * 0.58} y={-20} w={11} h={20} fill="var(--blue-fill)" fillStyle="solid" seed={seed + 2} sw={1.8} />
      <RRect x={w * 0.18} y={-24} w={11} h={10} seed={seed + 3} sw={1.8} />
    </g>
  );
}

function Tree({ x, y, s = 1, seed }: { x: number; y: number; s?: number; seed: number }) {
  return (
    <g transform={at(x, y, s)}>
      <RLine x1={0} y1={0} x2={1} y2={-26} sw={4} seed={seed} stroke="var(--hair)" />
      <Blob seed={seed + 1} fill="var(--green-fill)" p={[[-17, -30], [-20, -46], [-8, -60], [8, -60], [20, -46], [16, -30], [0, -25]]} />
    </g>
  );
}

const ground = (x: number) => 268 + 5 * Math.sin(x / 130) + 2.5 * Math.sin(x / 47);
const ridge = (y: (x: number) => number, bottom: number): Pt[] => [...Array.from({ length: 83 }, (_, i): Pt => [i * 20 - 20, y(i * 20 - 20)]), [1640, bottom], [-20, bottom]];

// 1600 units is one year. Everything in #st-far is there to see early, if you're looking.
function Horizon() {
  const far = ridge((x) => 212 - 26 * Math.sin(x / 190 + 1) - 12 * Math.sin(x / 71), 300);
  const near = ridge(ground, 345);
  return (
    <svg className="st-horizon" viewBox="0 0 1600 340">
      <g className="st-haze">
        <g id="st-far">
          <RPoly points={far} fill="var(--teal-fill)" fillStyle="solid" stroke="none" />
          <RCurve points={far.slice(0, 83).filter((_, i) => i % 3 === 0)} stroke="var(--teal)" sw={2.4} seed={3} />
          <RPoly points={near} fill="var(--board)" fillStyle="solid" stroke="none" />
          <RPoly points={near} fill="var(--green-fill)" gap={9} stroke="none" sw={3} seed={4} />
          <RCurve points={near.slice(0, 83).filter((_, i) => i % 2 === 0)} stroke="var(--green)" sw={3} seed={5} />

          <Tree x={24} y={266} s={1.2} seed={31} />
          <Tree x={62} y={268} s={0.8} seed={35} />
          <House x={296} y={273} w={42} h={46} fill="var(--red-fill)" seed={24} />
          <Tree x={366} y={272} s={1.1} seed={33} />

          {/* 12 months: the budget */}
          <g transform={at(170, 268)}>
            <RCurve points={[[-26, -112], [-22, -140], [0, -152], [22, -140], [26, -112]]} fill="var(--teal-fill)" fillStyle="solid" seed={80} sw={3} />
            <RLine x1={0} y1={-152} x2={0} y2={-172} seed={81} sw={3} />
            <Goose x={2} y={-168} s={0.3} seed={82} />
            <RPoly points={[[-80, -84], [0, -118], [80, -84]]} fill="var(--orange-fill)" fillStyle="solid" seed={83} sw={3} />
            <text className="st-t" x={0} y={-90} textAnchor="middle" fontSize={13}>
              CITY HALL
            </text>
            <RRect x={-70} y={-84} w={140} h={72} fill="var(--paper)" fillStyle="solid" seed={84} sw={3} />
            {[-58, -26, 12, 44].map((x, i) => (
              <RRect key={x} x={x} y={-82} w={14} h={68} fill="var(--gray-fill)" fillStyle="solid" seed={85 + i} sw={2} />
            ))}
            <RRect x={-84} y={-12} w={168} h={14} fill="var(--gray-fill)" fillStyle="solid" seed={90} sw={3} />
            <g transform="rotate(-7)">
              <RRect x={-78} y={-62} w={156} h={34} r={4} fill="var(--green)" fillStyle="solid" seed={91} sw={3} />
              <text className="st-t st-t--inv" x={0} y={-38} textAnchor="middle" fontSize={21}>
                APPROVED!
              </text>
            </g>
          </g>

          {/* 9 months: the old contract, nailed up by an old lamp */}
          <Lamp x={430} y={272} s={1.2} r={-9} seed={40} />
          <g transform={at(505, 262, 1, 4)}>
            <RLine x1={0} y1={6} x2={0} y2={-30} sw={5} seed={41} stroke="var(--hair)" />
            <RRect x={-50} y={-146} w={100} h={118} fill="var(--paper)" fillStyle="solid" seed={42} sw={3} />
            <text className="st-t" x={0} y={-124} textAnchor="middle" fontSize={16}>
              CONTRACT
            </text>
            {[-110, -100, -90].map((y, i) => (
              <RLine key={y} x1={-36} y1={y} x2={36 - i * 10} y2={y} sw={1.8} seed={43 + i} stroke="var(--text-tertiary)" />
            ))}
            <text className="st-t" x={0} y={-54} textAnchor="middle" fontSize={15}>
              ends soon
            </text>
            <REllipse cx={0} cy={-59} w={94} h={34} stroke="var(--red)" sw={3.4} seed={47} />
          </g>
          <Goose x={452} y={274} s={0.6} seed={48} />

          {/* On the way: the harbor in Goose Harbor */}
          <g transform={at(640, 262)}>
            <Blob seed={70} fill="var(--blue-fill)" stroke="var(--blue)" p={[[-62, 10], [-40, 1], [0, -2], [46, 2], [64, 10], [30, 18], [-30, 18]]} />
            <RPoly points={[[-26, -8], [26, -8], [18, 6], [-18, 6]]} fill="var(--orange-fill)" fillStyle="solid" seed={71} />
            <RLine x1={0} y1={-8} x2={0} y2={-70} seed={72} sw={3} />
            <RPoly points={[[4, -68], [4, -16], [36, -16]]} fill="var(--paper)" fillStyle="solid" seed={73} />
          </g>

          {/* 6 months: the council meeting */}
          <g transform={at(800, 0)}>
            <Blob seed={60} p={[[-48, 134], [-52, 114], [-26, 106], [28, 106], [54, 114], [50, 134], [14, 142], [6, 156], [-6, 143], [-30, 142]]} />
            <text className="st-t" x={0} y={130} textAnchor="middle" fontSize={18}>
              Too dark!
            </text>
            <Blob seed={61} fill="var(--red-fill)" p={[[-70, 262], [-68, 222], [-52, 214], [-36, 222], [-34, 262]]} />
            <Face x={-52} y={197} seed={62} long />
            <Blob seed={63} fill="var(--yellow-fill)" p={[[-20, 262], [-18, 216], [0, 207], [18, 216], [20, 262]]} />
            <Face x={0} y={190} seed={64} />
            <RCurve points={[[17, 220], [28, 205], [24, 180]]} sw={3} seed={65} />
            <Goose x={58} y={272} s={0.95} seed={66} />
            <RPoly points={[[-88, 234], [88, 234], [82, 274], [-82, 274]]} fill="var(--blue-fill)" fillStyle="solid" seed={67} sw={3} />
            <text className="st-t" x={0} y={260} textAnchor="middle" fontSize={15}>
              CITY COUNCIL
            </text>
          </g>

          {/* On the way: a lighthouse */}
          <g transform={at(962, 266)}>
            <path d="M0 -92L-92 -112V-70ZM0 -92L92 -116V-72Z" fill="var(--yellow-fill)" opacity={0.75} />
            <RPoly points={[[-15, 0], [-9, -80], [9, -80], [15, 0]]} fill="var(--paper)" fillStyle="solid" seed={100} sw={3} />
            <RPoly points={[[-13, -22], [-11, -40], [11, -40], [13, -22]]} fill="var(--red)" fillStyle="solid" stroke="none" />
            <RPoly points={[[-10, -58], [-9, -74], [9, -74], [10, -58]]} fill="var(--red)" fillStyle="solid" stroke="none" />
            <RRect x={-10} y={-100} w={20} h={19} fill="var(--yellow-fill)" fillStyle="solid" seed={101} />
            <RPoly points={[[-14, -100], [0, -113], [14, -100]]} fill="var(--red)" fillStyle="solid" seed={102} />
          </g>

          {/* 3 months: the city asks around */}
          <g transform={at(1115, 266)}>
            <RRect x={2} y={-26} w={48} h={28} fill="var(--orange-fill)" fillStyle="solid" seed={110} sw={3} />
            <RCurve points={[[18, -62], [16, -28], [8, -27]]} sw={3} seed={111} />
            <RCurve points={[[32, -62], [35, -28], [44, -27]]} sw={3} seed={112} />
            <Blob seed={113} fill="var(--violet-fill)" p={[[12, -92], [26, -98], [40, -91], [41, -58], [11, -58]]} />
            <Face x={26} y={-112} seed={114} long />
            <RCurve points={[[14, -88], [0, -82], [-4, -96]]} sw={3} seed={115} />
            <RPoly points={[[2, -110], [4, -96], [-34, -86], [-40, -124]]} fill="var(--red)" fillStyle="solid" seed={116} sw={3} />
            <RCurve points={[[-48, -118], [-54, -106], [-50, -92]]} stroke="var(--red)" sw={3} seed={117} />
            <RCurve points={[[-58, -126], [-67, -106], [-61, -85]]} stroke="var(--red)" sw={3} seed={118} />
            <text className="st-t" x={-38} y={-142} textAnchor="middle" fontSize={24} transform="rotate(-6 -38 -142)">
              Any ideas?
            </text>
            <Goose x={-40} y={4} s={-0.66} seed={119} />
          </g>
          <Lamp x={1216} y={274} s={0.8} seed={125} />
          <House x={1236} y={272} fill="var(--blue-fill)" seed={126} />
        </g>
      </g>

      {/* RFP day, in plain sight of everyone */}
      <g id="st-parade">
        <RCurve points={[[1296, 276], [1340, 268], [1430, 262], [1520, 266], [1620, 272]]} stroke="var(--green)" sw={3} seed={130} />
        {Array.from({ length: 26 }, (_, i) => {
          const r = rng(i + 5);
          const [x, y] = [1318 + r() * 262, 70 + r() * 92];
          return <RLine key={i} x1={x} y1={y} x2={x + 7 * r() - 3} y2={y + 8} sw={4} seed={i} stroke={`var(--${["red", "yellow", "blue", "green", "orange"][i % 5]})`} />;
        })}
        <RLine x1={1362} y1={236} x2={1354} y2={98} sw={4} seed={131} stroke="var(--hair)" />
        <RLine x1={1498} y1={236} x2={1504} y2={94} sw={4} seed={132} stroke="var(--hair)" />
        <Blob seed={133} fill="var(--red-fill)" sw={3.4} p={[[1354, 102], [1392, 110], [1430, 102], [1470, 94], [1504, 98], [1502, 130], [1502, 164], [1466, 160], [1428, 168], [1390, 176], [1358, 170], [1356, 136]]} />
        <text className="st-t" x={1429} y={156} textAnchor="middle" fontSize={54} transform="rotate(-3 1429 140)">
          RFP
        </text>
        <Goose x={1372} y={266} s={0.95} seed={134} />
        <Goose x={1506} y={266} s={0.95} seed={136} />
        <Goose x={1440} y={266} s={0.95} seed={138}>
          <RRect x={-46} y={-54} w={36} h={34} fill="var(--red)" fillStyle="solid" seed={139} sw={3} />
          <RPoly points={[[-46, -46], [-37, -27], [-28, -46], [-19, -27], [-10, -46]]} open stroke="var(--yellow-fill)" sw={2.4} seed={140} />
          <REllipse cx={-28} cy={-54} w={38} h={11} fill="var(--paper)" fillStyle="solid" seed={141} sw={3} />
          <RLine x1={-12} y1={-66} x2={-30} y2={-56} seed={145} sw={3} />
        </Goose>
        <Goose x={1566} y={270} s={0.8} seed={142}>
          <RPoly points={[[-36, -84], [-58, -92], [-58, -72]]} fill="var(--yellow)" fillStyle="solid" seed={143} />
        </Goose>
        <Goose x={1312} y={274} s={0.6} seed={144} />
      </g>
    </svg>
  );
}

const fog = `${curve(Array.from({ length: 41 }, (_, i): Pt => [i * 31 - 20, 26 - 16 * Math.abs(Math.sin(i * 0.9)) + 10 * Math.sin(i / 4)]), { seed: 9, passes: 1 })}V140H-20Z`;

// Seen from behind, on a rock above the fog, after Caspar David Friedrich.
function Wanderer() {
  return (
    <div className="st-lookout" aria-hidden="true">
      <svg className="st-tube" viewBox="-20 -30 140 60">
        <RRect x={4} y={-8} w={34} h={16} fill="var(--yellow-fill)" fillStyle="solid" seed={150} sw={3} />
        <RRect x={34} y={-12} w={36} h={24} fill="var(--yellow)" fillStyle="solid" seed={151} sw={3} />
        <RRect x={66} y={-17} w={38} h={34} fill="var(--yellow-fill)" fillStyle="solid" seed={152} sw={3} />
        <RRect x={100} y={-20} w={9} h={40} r={3} fill="var(--ink)" fillStyle="solid" seed={153} sw={3} />
      </svg>
      <svg className="st-man" viewBox="0 0 420 330">
        <path className="st-rock" d="M0 340L30 300L78 284L104 246L150 224L176 196L250 192L274 214L306 226L330 262L372 282L420 340Z" />
        <RPoly points={[[0, 340], [30, 300], [78, 284], [104, 246], [150, 224], [176, 196], [250, 192], [274, 214], [306, 226], [330, 262], [372, 282], [420, 340]]} open sw={3.4} seed={160} />
        <g className="st-cracks">
          <RPoly points={[[176, 196], [190, 232], [170, 262], [196, 300], [180, 340]]} open seed={161} sw={2.6} />
          <RPoly points={[[190, 232], [232, 244], [250, 192]]} open seed={162} sw={2.6} />
          <RPoly points={[[232, 244], [262, 286], [306, 226]]} open seed={163} sw={2.6} />
          <RPoly points={[[262, 286], [250, 340]]} open seed={164} sw={2.6} />
          <RPoly points={[[104, 246], [122, 290], [98, 340]]} open seed={165} sw={2.6} />
          <RPoly points={[[330, 262], [322, 300], [340, 340]]} open seed={166} sw={2.6} />
          <path d={hachure([[190, 232], [232, 244], [262, 286], [250, 340], [180, 340], [196, 300], [170, 262]], { seed: 5, gap: 9 })} />
          <path d={hachure([[104, 246], [122, 290], [98, 340], [0, 340], [30, 300], [78, 284]], { seed: 6, gap: 9, angle: 60 })} />
        </g>
        <Goose x={126} y={238} s={0.62} seed={170} />

        <RPoly points={[[194, 146], [208, 146], [206, 194], [190, 194]]} fill="var(--hair)" fillStyle="solid" seed={171} sw={3} />
        <RPoly points={[[214, 146], [229, 146], [236, 190], [221, 192]]} fill="var(--hair)" fillStyle="solid" seed={172} sw={3} />
        <RCurve points={[[186, 196], [198, 188], [208, 196]]} sw={5} seed={173} />
        <RCurve points={[[220, 194], [230, 186], [242, 192]]} sw={5} seed={174} />
        <Blob seed={175} fill="var(--blue)" sw={3.2} p={[[182, 104], [198, 92], [224, 92], [238, 104], [243, 132], [258, 166], [234, 170], [217, 150], [214, 172], [190, 173], [164, 166], [178, 132]]} />
        <RCurve points={[[211, 96], [212, 130], [215, 158]]} seed={176} sw={2.4} />
        <Blob seed={177} fill="var(--blue)" sw={3.2} p={[[184, 102], [166, 112], [170, 92], [186, 78], [196, 82], [194, 96]]} />
        <Blob seed={178} fill="var(--blue)" sw={3.2} p={[[236, 104], [256, 118], [250, 138], [236, 134], [240, 122], [230, 114]]} />
        <g className="st-scarf">
          <Blob seed={179} fill="var(--red)" p={[[222, 88], [246, 82], [266, 92], [294, 84], [298, 95], [270, 105], [246, 95], [226, 100]]} />
        </g>
        <REllipse cx={187} cy={70} w={10} h={15} fill="var(--skin)" fillStyle="solid" seed={180} />
        <REllipse cx={235} cy={70} w={10} h={15} fill="var(--skin)" fillStyle="solid" seed={181} />
        <Blob seed={182} fill="var(--hair)" sw={3.2} p={[[189, 72], [186, 52], [196, 36], [214, 30], [230, 37], [236, 54], [233, 72], [226, 86], [211, 90], [196, 86]]} />
        <RCurve points={[[200, 42], [206, 56], [202, 70]]} seed={183} sw={2} />
        <RCurve points={[[214, 36], [218, 52], [215, 66]]} seed={184} sw={2} />
        <RCurve points={[[226, 44], [227, 58], [223, 70]]} seed={185} sw={2} />
        <Blob seed={186} fill="var(--red)" p={[[192, 88], [211, 94], [230, 87], [231, 97], [211, 104], [191, 98]]} />
      </svg>
      <svg className="st-fog" viewBox="0 0 1200 90" preserveAspectRatio="none">
        <path d={fog} />
      </svg>
    </div>
  );
}

function Notes() {
  return (
    <>
      <p className="note st-note st-note--here">
        With Settle, you’re looking here.
        <svg className="svg" viewBox="0 0 90 60" aria-hidden="true">
          <RArrow points={[[82, 8], [60, 34], [16, 42]]} stroke="var(--blue)" sw={3.4} seed={7} />
        </svg>
      </p>
      <p className="note st-note st-note--late">
        Most teams find out here.
        <svg className="svg" viewBox="0 0 60 60" aria-hidden="true">
          <RArrow points={[[40, 4], [48, 24], [30, 50]]} stroke="var(--red)" sw={3.4} seed={8} />
        </svg>
      </p>
    </>
  );
}

// The same year, drawn to scale: the last stretch really is this short.
function HeadStart() {
  return (
    <section className="st-race" aria-labelledby="race-title" style={{ "--window": `${(days / (365 + days)) * 100}%` } as React.CSSProperties}>
      <h2 id="race-title" className="display-lg">
        Same RFP. Quite a head start.
      </h2>
      <div className="st-lane st-lane--late">
        <p>
          <b>When you usually find out</b>
          <span>The RFP goes up. You get a median of {days} days.</span>
        </p>
        <div className="st-track st-track--empty boxed">
          <span className="st-quiet">nothing to see here</span>
          <span className="st-go boxed">
            <Frame w={60} h={44} r={5} seed={202} fill="var(--red)" gap={7} sw={3} />
          </span>
          <b className="st-days">{days} days</b>
          <svg className="st-runner" viewBox="0 0 130 120" aria-hidden="true">
            <RCurve points={[[60, 74], [38, 88], [16, 80]]} sw={3.4} seed={203} />
            <RCurve points={[[64, 74], [84, 90], [76, 114], [88, 114]]} sw={3.4} seed={204} />
            <Blob seed={205} fill="var(--red-fill)" p={[[56, 42], [72, 38], [80, 46], [72, 78], [54, 76]]} />
            <Face x={78} y={24} seed={206} r={14} />
            <RCurve points={[[74, 48], [94, 54], [106, 42]]} sw={3.4} seed={207} />
            <RCurve points={[[60, 48], [40, 52], [34, 66]]} sw={3.4} seed={208} />
            <RRect x={18} y={64} w={28} h={20} r={3} fill="var(--orange-fill)" fillStyle="solid" seed={209} />
            {[[6, 34, 12], [22, 16, -14], [36, 36, 30]].map(([x, y, r], i) => (
              <g key={x} transform={at(x, y, 1, r)}>
                <RRect x={0} y={0} w={13} h={16} fill="var(--paper)" fillStyle="solid" seed={210 + i} sw={2} />
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className="st-lane st-lane--early">
        <p>
          <b>When Settle shows you</b>
          <span>The first clue. In Goose Harbor, it comes a year earlier.</span>
        </p>
        <div className="st-track boxed">
          <Frame w={1100} h={44} r={8} seed={221} fill="var(--blue)" gap={13} sw={3} />
          {signs.slice(0, -1).map((s, i) => (
            <span key={s.tick} className="st-flag" style={{ "--i": i } as React.CSSProperties}>
              {s.tick}
            </span>
          ))}
          <svg className="st-stroller" viewBox="0 0 110 130" aria-hidden="true">
            <RCurve points={[[52, 84], [44, 104], [40, 124], [52, 124]]} sw={3.4} seed={223} />
            <RCurve points={[[60, 84], [68, 104], [70, 124], [82, 123]]} sw={3.4} seed={224} />
            <Blob seed={225} fill="var(--blue-fill)" p={[[42, 50], [56, 44], [70, 50], [72, 86], [40, 86]]} />
            <Face x={57} y={28} seed={226} r={15} />
            <RCurve points={[[70, 56], [84, 68], [92, 54]]} sw={3.4} seed={227} />
            <RPoly points={[[86, 40], [102, 40], [100, 58], [88, 58]]} fill="var(--orange-fill)" fillStyle="solid" seed={228} />
            <RCurve points={[[91, 34], [95, 26], [91, 18]]} sw={2.4} seed={229} stroke="var(--text-tertiary)" />
            <RCurve points={[[42, 56], [30, 72], [36, 84]]} sw={3.4} seed={230} />
          </svg>
        </div>
      </div>
      <p className="st-day">RFP day</p>
      <p className="note st-scale">Drawn to scale. Really.</p>
    </section>
  );
}

const crowd = Array.from({ length: 58 }, (_, i) => {
  const r = rng(i + 900);
  return {
    x: ((i * 53) % 1500) + r() * 22 + 30,
    y: 82 + (i % 3) * 26 + r() * 10,
    s: 1.15 + r() * 0.35,
    shirt: ["red", "blue", "yellow", "green", "orange", "teal", "violet"][i % 7],
    hair: ["--hair", "--ink", "--orange", "--hair", "--yellow", "--gray-fill", "--ink", "--hair"][Math.floor(r() * 8)],
    long: r() > 0.55,
    cheer: r() > 0.8,
  };
}).sort((a, b) => a.y - b.y);

function Proof() {
  return (
    <section className="st-proof" aria-labelledby="proof-title">
      <h2 id="proof-title" className="heading">
        How it’s going so far
      </h2>
      <div className="st-rally">
      <dl>
        <div className="st-sign">
          <dt>{value.label}</dt>
          <dd aria-label={value.value}>
            {[...value.value].map((c, i) => (
              <span key={i} data-c={c}>
                {c}
              </span>
            ))}
          </dd>
        </div>
        {[teams, won, capacity].map((s, i) => (
          <div key={s.value} className="st-placard boxed">
            <Frame w={300} h={200} r={6} seed={240 + i} sw={3} fill={`var(--${["yellow", "blue", "red"][i]}-fill)`} fillStyle="solid" />
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
      <svg className="st-hill" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 122C160 104 250 40 420 22C660 0 960 4 1180 20C1350 34 1440 92 1620 112V310H-20Z" />
      </svg>
      <svg className="st-crowd" viewBox="0 0 1600 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {crowd.map((p, i) => (
          <g key={i} transform={at(p.x, p.y, p.s)}>
            {p.cheer && <path d="M-16 30C-26 20 -29 0 -26 -16" fill="none" stroke="var(--ink)" strokeWidth={13} />}
            {p.cheer && <path d="M-16 30C-26 20 -29 0 -26 -16" fill="none" stroke={`var(--${p.shirt}-fill)`} strokeWidth={8} />}
            {p.cheer && <REllipse cx={-26} cy={-22} w={13} h={14} fill="var(--skin)" fillStyle="solid" seed={i + 250} sw={2.4} />}
            <Blob seed={i + 300} fill={`var(--${p.shirt}-fill)`} p={[[-24, 60], [-21, 24], [0, 14], [21, 24], [24, 60]]} />
            <REllipse cx={0} cy={0} w={27} h={29} fill={`var(${p.hair})`} fillStyle="solid" seed={i + 400} />
            {p.long && <Blob seed={i + 500} fill={`var(${p.hair})`} p={[[-14, 0], [-15, 24], [0, 27], [15, 24], [14, 0], [0, -14]]} />}
          </g>
        ))}
        <Goose x={1010} y={150} s={1.3} seed={600} />
      </svg>
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <World name="settle">
      <main id="main" className="page page--detail st">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <header className="st-head">
          <h1>
            <span className="underlined">
              {e.company}
              <Underline color="var(--blue)" />
            </span>{" "}
            helps you <br />
            see it coming.
          </h1>
          <div>
            <p className="subhead">{e.summary}</p>
            <p className="caption">
              {e.positions[0].title} · {e.location} · {e.range}
            </p>
            <WorkLinks e={e} />
          </div>
        </header>
        <section aria-labelledby="lookout-title">
          <h2 id="lookout-title" className="st-example">
            <span className="gr-badge">Example</span> Goose Harbor is a city I made up. It needs new streetlights. Slide the telescope along the year.
          </h2>
          <Lookout signs={signs} horizon={<Horizon />} lookout={<Wanderer />} notes={<Notes />} />
        </section>
        <HeadStart />
        <Proof />
        <div className="split">
          <Story e={e} title="How it started, and what I do" />
          <Roles e={e} />
        </div>
        <Chapters slug={e.slug} />
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
