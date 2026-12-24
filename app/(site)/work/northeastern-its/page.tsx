import { World } from "@/components/World";
import { Chapters } from "@/components/Chapters";
import { Back, WorkLinks, WorkPager } from "@/components/pieces";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Desk, Wall } from "@/components/worlds/Phones";
import { site } from "@/content/site";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";
import type { Pt } from "@/lib/rough";

export const metadata = workMeta("northeastern-its");
const e = work("northeastern-its");
const role = e.positions[0];
const [many, videos] = ["hundreds", 10]; // from this job in content/site.ts

const VideoPhone = () => (
  <svg className="svg" viewBox="0 0 420 350" aria-hidden="true">
    <RLine x1={-60} y1={349} x2={480} y2={350} seed={1} sw={4} className="ph-shelf" />
    <RPoly points={[[118, 304], [306, 304], [346, 346], [78, 346]]} fill="var(--gray-fill)" fillStyle="solid" seed={2} sw={3} />
    <RRect x={18} y={52} w={384} h={262} r={24} fill="#33363b" fillStyle="solid" seed={3} sw={3.5} />
    <RRect x={236} y={22} w={36} h={34} r={12} fill="#33363b" fillStyle="solid" seed={4} sw={3} />
    <circle cx={254} cy={38} r={7} fill="#74c0fc" stroke="#1e1e1e" strokeWidth={2} />
    <RRect x={34} y={68} w={66} h={230} r={26} fill="#5c6068" fillStyle="solid" seed={5} sw={3} />
    <path d="M50 92h34M50 101h34M50 266h34M50 275h34" stroke="#1e1e1e" strokeWidth={3.5} strokeLinecap="round" />
    <RRect x={114} y={74} w={274} h={196} r={10} fill="#1e1e1e" fillStyle="solid" seed={6} sw={2.5} />
    <path d="M132 291h26M182 291h26M232 291h26M282 291h26M344 291h26" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
    <path d="M344 291h26" stroke="#ff8787" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const Portrait = () => (
  <svg viewBox="0 0 262 150" aria-hidden="true">
    <RCurve points={[[52, 152], [62, 120], [100, 104], [140, 104], [178, 120], [188, 152]]} fill="#b2f2bb" fillStyle="solid" stroke="#1e1e1e" seed={1} sw={3} />
    <REllipse cx={120} cy={62} w={74} h={82} fill="#ffe0c7" fillStyle="solid" stroke="#1e1e1e" seed={2} sw={3} />
    <RCurve points={[[84, 66], [90, 92], [108, 105], [132, 105], [150, 92], [157, 66], [142, 76], [120, 73], [98, 76], [84, 66]]} fill="#5b3b2a" fillStyle="solid" stroke="#1e1e1e" seed={3} />
    <path d="M108 86q12 9 25 0" fill="#ffffff" stroke="#1e1e1e" strokeWidth={2.5} strokeLinejoin="round" />
    <RCurve points={[[82, 56], [80, 28], [102, 12], [138, 14], [160, 30], [158, 56], [146, 36], [112, 38], [94, 36], [82, 56]]} fill="#5b3b2a" fillStyle="solid" stroke="#1e1e1e" seed={4} />
    <RRect x={91} y={48} w={25} h={21} r={8} stroke="#1e1e1e" seed={5} sw={2.5} />
    <RRect x={125} y={48} w={25} h={21} r={8} stroke="#1e1e1e" seed={6} sw={2.5} />
    <path d="M116 57h9M104 57v3M137 57v3" stroke="#1e1e1e" strokeWidth={4} strokeLinecap="round" />
    <g className="ph-wave">
      <RCurve points={[[186, 150], [206, 122], [208, 90]]} stroke="#1e1e1e" sw={17} rough={0.3} />
      <RCurve points={[[186, 150], [206, 122], [208, 90]]} stroke="#b2f2bb" sw={11} rough={0.3} />
      <path d="M208 84v-34M200 80l-9 -26M216 80l8 -27M197 84l-14 -12" stroke="#1e1e1e" strokeWidth={12} strokeLinecap="round" />
      <path d="M208 84v-34M200 80l-9 -26M216 80l8 -27M197 84l-14 -12" stroke="#ffe0c7" strokeWidth={7} strokeLinecap="round" />
      <circle cx={208} cy={82} r={14} fill="#ffe0c7" stroke="#1e1e1e" strokeWidth={2.5} />
    </g>
  </svg>
);

// The landlines and wiring that came out, in a box under the desk.
const Retired = () => (
  <svg className="svg" viewBox="0 0 420 330" aria-hidden="true">
    <RCurve points={[[120, 150], [92, 96], [120, 52], [168, 60], [176, 104], [150, 150]]} stroke="var(--red)" sw={4} seed={1} />
    <RCurve points={[[156, 150], [176, 84], [226, 62], [252, 98], [230, 150]]} stroke="var(--green)" sw={4} seed={2} />
    <RCurve points={[[212, 150], [240, 40], [300, 34], [312, 84], [290, 150]]} stroke="var(--yellow)" sw={4} seed={3} />
    <g transform="translate(196 104) rotate(-28)">
      <RCurve points={[[-92, 4], [-84, -20], [-56, -28], [0, -31], [56, -28], [84, -20], [92, 4], [84, 26], [52, 24], [44, 0], [0, -8], [-44, 0], [-52, 24], [-84, 26], [-92, 4]]} fill="#f3e2b8" fillStyle="solid" seed={4} sw={3} />
    </g>
    <g transform="translate(292 118) rotate(52)">
      <RCurve points={[[-92, 4], [-84, -20], [-56, -28], [0, -31], [56, -28], [84, -20], [92, 4], [84, 26], [52, 24], [44, 0], [0, -8], [-44, 0], [-52, 24], [-84, 26], [-92, 4]]} fill="#8a9a5b" fillStyle="solid" seed={5} sw={3} />
    </g>
    <RPoly points={[[70, 148], [22, 186], [40, 196], [84, 164]]} fill="#d9a56c" fillStyle="solid" seed={6} sw={3} />
    <RPoly points={[[350, 148], [398, 182], [382, 194], [336, 164]]} fill="#d9a56c" fillStyle="solid" seed={7} sw={3} />
    <RPoly points={[[70, 148], [350, 148], [340, 316], [80, 316]]} fill="#d9a56c" fillStyle="solid" seed={8} sw={3.5} />
    <RPoly points={[[70, 148], [350, 148], [340, 316], [80, 316]]} fill="#00000017" gap={14} seed={9} />
    <text x={210} y={246} textAnchor="middle" fontSize={40} transform="rotate(-3 210 240)" style={{ fill: "#1e1e1e", fontWeight: 700 }}>landlines</text>
    <RLine x1={-1600} y1={318} x2={900} y2={319} seed={10} sw={3} rough={0.3} />
  </svg>
);

const Poles = () => {
  const poles: Pt[] = [[90, 34], [430, 48], [780, 26], [1120, 52]];
  return (
    <svg className="ph-poles" viewBox="0 0 1440 300" aria-hidden="true">
      {poles.map(([x, y], i) => {
        const next = poles[i + 1];
        return (
          <g key={x}>
            <RLine x1={x} y1={y - 22} x2={x + 5} y2={296} sw={8} seed={i + 1} />
            <RLine x1={x - 46} y1={y} x2={x + 46} y2={y + 2} sw={7} seed={i + 9} />
            {[-38, 0, 38].map((k, n) => (
              <g key={k}>
                <RLine x1={x + k} y1={y - 3} x2={x + k} y2={y - 14} sw={6} stroke="var(--teal)" seed={n} />
                {next && <RCurve points={[[x + k, y - 14], [(x + next[0]) / 2 + k, Math.max(y, next[1]) + 62 + n * 9], [next[0] + k, next[1] - 14]]} seed={i * 3 + n} sw={2} />}
              </g>
            ))}
          </g>
        );
      })}
      {[0, 1, 2].map((i) => <RCurve key={i} points={[[-120, 40 + i * 6], [-30, 84 + i * 9], [52 + i * 38, 20]]} seed={i + 40} sw={2} />)}
      {[[232, 126], [262, 132], [610, 122]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y - 16})`}>
          <RCurve points={[[-14, 4], [-4, -8], [10, -8], [18, 0], [10, 10], [-4, 10], [-22, 14], [-14, 4]]} fill="var(--ink)" fillStyle="solid" seed={i} />
          <path d="M16 -3l9 3l-9 3" fill="var(--yellow)" stroke="var(--ink)" strokeWidth={1.5} />
        </g>
      ))}
      <RCurve points={[[1158, 38], [1220, 130], [1272, 224]]} sw={2.5} seed={50} />
      <RRect x={1228} y={228} w={132} h={42} r={10} fill="var(--red-fill)" fillStyle="solid" sw={3} seed={51} />
      <path d="M1250 250v.1M1268 250v.1M1286 250v.1" stroke="var(--red)" strokeWidth={8} strokeLinecap="round" />
      <RLine x1={1332} y1={228} x2={1340} y2={178} sw={5} seed={52} />
      {[24, 46, 68].map((r, i) => <RCurve key={r} points={[[1340 - r * 0.7, 170 - r * 0.6], [1340, 170 - r], [1340 + r * 0.7, 170 - r * 0.6]]} stroke="var(--red)" sw={4} seed={53 + i} />)}
      <RLine x1={1130} y1={294} x2={1480} y2={292} sw={3} seed={60} />
      <RLine x1={-80} y1={292} x2={1130} y2={295} sw={3} seed={61} />
      <path d="M1250 270v20M1338 270v20" stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

// The wiring that came out of the wall, mid-snip.
const Snips = () => (
  <svg viewBox="0 0 600 420" aria-hidden="true">
    <RRect x={440} y={20} w={110} h={140} r={12} fill="var(--paper)" fillStyle="solid" seed={1} sw={3.5} />
    <RRect x={474} y={62} w={42} h={52} r={5} fill="var(--ink)" fillStyle="solid" seed={2} />
    <path d="M495 34v.1M495 146v.1" stroke="var(--ink)" strokeWidth={8} strokeLinecap="round" />
    {["var(--red)", "var(--green)", "var(--yellow)", "var(--blue)"].map((c, i) => (
      <g key={c}>
        <RCurve points={[[483 + i * 8, 100], [470 + i * 14, 190], [400 + i * 10, 214 + i * 10], [342, 196 + i * 13]]} stroke={c} sw={6} seed={i + 3} />
        <RCurve points={[[296, 200 + i * 13], [220 + i * 6, 236 + i * 16], [120 + i * 10, 200 + i * 20], [-40, 262 + i * 22]]} stroke={c} sw={6} seed={i + 8} />
        <path d={`M342 ${196 + i * 13}l-13 ${i * 3 - 4}M296 ${200 + i * 13}l12 ${4 - i * 3}`} stroke="#c77b30" strokeWidth={3.5} strokeLinecap="round" />
      </g>
    ))}
    <RCurve points={[[312, 268], [286, 320], [214, 356], [176, 410]]} stroke="var(--ink)" sw={27} rough={0.3} seed={13} />
    <RCurve points={[[312, 268], [286, 320], [214, 356], [176, 410]]} stroke="var(--red)" sw={20} rough={0.3} seed={13} />
    <RCurve points={[[326, 268], [350, 320], [424, 352], [466, 404]]} stroke="var(--ink)" sw={27} rough={0.3} seed={14} />
    <RCurve points={[[326, 268], [350, 320], [424, 352], [466, 404]]} stroke="var(--red)" sw={20} rough={0.3} seed={14} />
    <RPoly points={[[298, 282], [272, 238], [286, 168], [312, 150], [313, 236], [342, 262], [330, 288]]} fill="var(--gray-fill)" fillStyle="solid" seed={15} sw={3.5} />
    <RPoly points={[[340, 282], [366, 238], [352, 168], [326, 150], [325, 236], [296, 262], [308, 288]]} fill="var(--gray-fill)" fillStyle="solid" seed={16} sw={3.5} />
    <REllipse cx={319} cy={262} w={22} h={22} fill="var(--ink)" fillStyle="solid" seed={17} />
    <path d="M388 146l-14 24M414 160l-24 16M250 140l14 24M226 158l24 14" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
  </svg>
);

export default function Page() {
  return (
    <World name="northeastern-its">
      <main id="main" className="page page--detail ph">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <header className="ph-hero">
          <h1>
            Northeastern <br />University <br />ITS
          </h1>
          <div className="ph-intro">
            <p className="subhead">{e.summary}</p>
            <p className="small">
              <b>{role.title}</b><br />{e.location} · {role.dates}
            </p>
            <WorkLinks e={e} />
            <p className="note ph-hint">
              The red one works. Dial it or pick up the handset.
              <svg viewBox="0 0 130 70" aria-hidden="true">
                <RArrow points={[[6, 58], [60, 54], [118, 10]]} stroke="var(--blue)" seed={3} sw={3} />
              </svg>
            </p>
          </div>
          <Desk name={site.name.split(" ")[0]} installed={role.bullets[0]} video={<VideoPhone />} portrait={<Portrait />} />
          <div className="ph-retired"><Retired /></div>
        </header>

        <section className="ph-swap" aria-labelledby="wall">
          <div className="ph-swap__head">
            <h2 id="wall" className="heading">Pull one off the wall</h2>
            <p>{role.bullets[0]}</p>
          </div>
          <Wall many={many} />
        </section>

        <section className="ph-films" aria-labelledby="films">
          <h2 id="films" className="heading">And {videos} videos to go with them</h2>
          <div className="ph-reel" aria-hidden="true">
            {Array.from({ length: videos }, (_, i) => (
              <svg key={i} viewBox="0 0 140 130">
                <RLine x1={0} y1={65} x2={140} y2={65} stroke="#1e1e1e" seed={i} sw={1.5} />
                <RLine x1={70} y1={0} x2={70} y2={130} stroke="#1e1e1e" seed={i + 20} sw={1.5} />
                <RPoly points={[[70, 65], [70, -10], [150, -10], [150, 65 + i * 6]]} stroke="none" fill="#1e1e1e24" gap={7} seed={i + 30} />
                <REllipse cx={70} cy={65} w={100} h={100} stroke="#1e1e1e" seed={i + 40} sw={2.5} />
                <REllipse cx={70} cy={65} w={84} h={84} stroke="#1e1e1e" seed={i + 50} sw={1.5} />
                <text x={70} y={86} textAnchor="middle" fontSize={60} style={{ fill: "#1e1e1e", fontWeight: 700 }}>{videos - i}</text>
              </svg>
            ))}
          </div>
          <p>{role.bullets[1]}</p>
        </section>
        <section className="ph-story" aria-labelledby="story">
          <h2 id="story" className="heading">What I worked on</h2>
          {e.writeup.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
        <Poles />
        <div className="ph-wires">
          <Chapters slug={e.slug} />
          <Snips />
        </div>
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
