import { Chapters } from "@/components/Chapters";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { World } from "@/components/World";
import { DockDesk } from "@/components/worlds/DockFolders";
import { Back, ProjectLinks, ProjectPager, ProjectTitle, Story } from "@/components/pieces";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";
import type { Pt } from "@/lib/rough";

export const metadata = projectMeta("dock-folders");
const p = project("dock-folders");

const lights = (
  <svg viewBox="0 0 60 18" aria-hidden="true">
    {["var(--red)", "var(--yellow)", "var(--green)"].map((c, i) => (
      <REllipse key={c} cx={9 + i * 21} cy={9} w={14} h={14} fill={c} fillStyle="solid" seed={i + 3} sw={2} rough={0.7} />
    ))}
  </svg>
);

// The bay at sunset, after the wallpaper in the app's own screenshot.
const tower = (x: number, top: number, foot: number, w: number, seed: number) => (
  <g key={x}>
    {[-1, 1].map((s) => (
      <RPoly key={s} points={[[x + s * w - 9, top], [x + s * w + 9, top], [x + s * w + 12, foot], [x + s * w - 12, foot]]} fill="var(--red)" fillStyle="solid" seed={seed + s} sw={3} />
    ))}
    {[0.05, 0.24, 0.43, 0.76].map((t) => (
      <RRect key={t} x={x - w + 8} y={top + (foot - top) * t} w={w * 2 - 16} h={15} fill="var(--red)" fillStyle="solid" seed={seed + t * 100} sw={2.6} />
    ))}
  </g>
);
const cable = (from: Pt, low: Pt, to: Pt): Pt[] => [from, [(from[0] + low[0]) / 2 + 24, (from[1] + low[1] * 3) / 4 - 14], low, [(to[0] + low[0]) / 2 - 24, (to[1] + low[1] * 3) / 4 - 14], to];
const wave = (x: number, y: number, w: number, seed: number) => <RCurve key={`${x}${y}`} points={[[x, y], [x + w * 0.25, y - 6], [x + w * 0.5, y], [x + w * 0.75, y - 6], [x + w, y]]} stroke="var(--blue)" sw={3} seed={seed} />;
const wallpaper = (
  <svg className="df-wall" viewBox="0 0 1212 712" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <rect width="1212" height="712" fill="var(--orange-fill)" opacity="0.55" />
    <RPoly points={[[0, 40], [1212, 30], [1212, 210], [0, 180]]} fill="var(--orange)" stroke="none" gap={26} angle={-4} seed={2} sw={2.4} style={{ opacity: 0.45 }} />
    <REllipse cx={1000} cy={300} w={210} h={210} fill="var(--yellow-fill)" fillStyle="solid" stroke="var(--yellow)" seed={5} sw={3} />
    <RCurve points={[[-10, 392], [120, 330], [250, 356], [420, 290], [600, 372], [760, 338], [900, 384], [1060, 330], [1222, 300], [1222, 470], [-10, 470], [-10, 392]]} fill="var(--teal-fill)" fillStyle="solid" seed={6} sw={3} />
    <RCurve points={[[-10, 392], [120, 330], [250, 356], [420, 290], [600, 372], [760, 338], [900, 384], [1060, 330], [1222, 300], [1222, 470], [-10, 470], [-10, 392]]} fill="var(--teal)" stroke="none" gap={13} seed={7} sw={2} style={{ opacity: 0.5 }} />
    <rect y="452" width="1212" height="260" fill="var(--blue-fill)" />
    <RLine x1={-10} y1={452} x2={1222} y2={452} seed={8} sw={3} />
    {[[40, 500, 90], [560, 490, 70], [930, 500, 110], [1130, 560, 70], [430, 560, 100], [960, 610, 90], [700, 540, 60], [30, 620, 110], [240, 590, 80], [1090, 660, 90]].map(([x, y, w], i) => wave(x, y, w, i + 9))}
    <RCurve points={cable([150, 96], [640, 392], [1096, 60])} stroke="var(--red)" seed={20} sw={5} />
    <RCurve points={[[1096, 60], [1150, 190], [1222, 292]]} stroke="var(--red)" seed={21} sw={5} />
    {[560, 600, 640, 680, 720, 762, 804, 846, 888, 930, 972, 1012, 1050].map((x) => {
      const t = (x - 640) / 456, top = x < 640 ? 392 - ((640 - x) / 490) ** 2 * 296 : 392 - t ** 2 * 332;
      return <RLine key={x} x1={x} y1={top} x2={x} y2={414} stroke="var(--red)" seed={x} sw={2} />;
    })}
    <RPoly points={[[-10, 408], [1222, 412], [1222, 430], [-10, 428]]} fill="var(--red)" fillStyle="solid" seed={22} sw={3} />
    {tower(150, 90, 500, 34, 30)}
    {tower(1096, 52, 520, 46, 60)}
    <RCurve points={[[1010, 540], [1034, 512], [1084, 522], [1110, 504], [1160, 516], [1186, 540], [1010, 540]]} fill="var(--gray-fill)" fillStyle="solid" seed={23} sw={3} />
    <RCurve points={[[-10, 610], [50, 570], [120, 590], [170, 640], [250, 660], [290, 722], [-10, 722], [-10, 610]]} fill="var(--hair)" fillStyle="solid" seed={24} sw={3.4} />
    <RCurve points={[[960, 722], [1010, 664], [1080, 676], [1130, 630], [1222, 610], [1222, 722], [960, 722]]} fill="var(--hair)" fillStyle="solid" seed={25} sw={3.4} />
    <RCurve points={[[20, 606], [60, 592], [96, 604]]} seed={26} sw={2.4} /><RCurve points={[[1120, 664], [1160, 640], [1200, 646]]} seed={27} sw={2.4} />
    <g transform="translate(396 6)">
      <RPoly points={[[560, 474], [560, 420], [590, 470]]} fill="var(--paper)" fillStyle="solid" seed={28} sw={2.6} />
      <RPoly points={[[540, 478], [600, 478], [588, 492], [550, 492]]} fill="var(--orange)" fillStyle="solid" seed={29} sw={2.6} />
    </g>
  </svg>
);

const Face = ({ x, y, happy, s = 1 }: { x: number; y: number; happy?: boolean; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="-15" cy="0" r="4" fill="var(--ink)" /><circle cx="15" cy="0" r="4" fill="var(--ink)" />
    <RCurve points={happy ? [[-15, 12], [0, 24], [15, 12]] : [[-12, 20], [0, 13], [12, 20]]} seed={4} sw={3.4} rough={0.6} />
  </g>
);
const Imac = ({ x, y, s, seed, children }: { x: number; y: number; s: number; seed: number; children?: React.ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <RPoly points={[[76, 128], [124, 128], [132, 164], [68, 164]]} fill="var(--gray-fill)" fillStyle="solid" seed={seed + 1} sw={3} />
    <RLine x1={52} y1={165} x2={148} y2={165} seed={seed + 2} sw={5} />
    <RRect x={0} y={0} w={200} h={130} r={12} fill="var(--gray-fill)" fillStyle="solid" seed={seed} sw={3.4} />
    <RRect x={9} y={9} w={182} h={96} r={6} fill="var(--paper)" fillStyle="solid" seed={seed + 3} sw={2.4} />
    {children}
  </g>
);

export default function Page() {
  return (
    <World name="dock-folders">
      <main id="main" className="page page--detail df-page">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <DockDesk wallpaper={wallpaper}>
          <p className="df-bar" aria-hidden="true">
            <b>Dock Folders</b>
            <span>File</span>
            <span>Edit</span>
            <span className="df-opt">View</span>
            <span className="df-opt">Jiggle</span>
            <span>{p.made}</span>
          </p>
          <div className="df-win df-hello">
            <div className="df-win__bar">
              {lights}
              <span>Read me</span>
            </div>
            <div className="df-hello__body">
              <ProjectTitle p={p} underline="var(--blue)" />
              <ProjectLinks p={p} />
            </div>
          </div>
        </DockDesk>

        <section className="section" aria-labelledby="df-wait-title">
          <h2 id="df-wait-title" className="heading">Sixteen years, one feature</h2>
          <ol className="df-wait">
            <li>
              <svg className="svg" viewBox="0 0 170 260" aria-hidden="true">
                <rect x="22" y="8" width="126" height="244" rx="22" fill="var(--ink)" />
                <RRect x={22} y={8} w={126} h={244} r={22} seed={2} sw={3.4} />
                <RRect x={31} y={44} w={108} h={160} fill="var(--blue-fill)" fillStyle="solid" seed={3} sw={2.4} />
                <REllipse cx={85} cy={228} w={26} h={26} stroke="var(--paper)" seed={4} sw={2.6} />
                <RLine x1={70} y1={27} x2={100} y2={27} stroke="var(--paper)" seed={5} sw={4} />
                <RRect x={42} y={56} w={86} h={74} r={12} fill="var(--paper)" fillStyle="solid" seed={6} sw={2.6} />
                {["red", "orange", "yellow", "green", "blue", "violet"].map((c, i) => <RRect key={c} x={52 + (i % 3) * 24} y={67 + Math.floor(i / 3) * 27} w={17} h={17} r={4} fill={`var(--${c})`} fillStyle="solid" seed={i + 7} sw={1.8} />)}
                <Face x={85} y={156} happy s={1.1} />
              </svg>
              <p>
                <b>2010</b>
                The iPhone gets folders. It gets a bit smug.
              </p>
            </li>
            <li>
              <svg className="svg" viewBox="0 0 500 230" aria-hidden="true">
                <RCurve points={[[4, 196], [44, 176], [74, 198], [110, 190], [138, 196]]} seed={3} sw={3} dash="2 9" />
                <RArrow points={[[356, 190], [396, 204], [440, 176], [492, 192]]} seed={4} sw={3} />
                <Imac x={152} y={42} s={0.95} seed={11}>
                  <Face x={100} y={48} />
                  <RCurve points={[[191, 9], [170, 18], [160, 9]]} seed={5} sw={1.6} /><RCurve points={[[191, 34], [176, 26], [170, 9]]} seed={6} sw={1.6} /><RLine x1={191} y1={9} x2={168} y2={28} seed={7} sw={1.6} />
                </Imac>
                <g className="df-spider">
                  <RLine x1={372} y1={2} x2={372} y2={78} seed={8} sw={1.8} rough={0.4} />
                  <REllipse cx={372} cy={90} w={24} h={22} fill="var(--ink)" fillStyle="solid" seed={9} sw={2} />
                  {[-1, 1].map((s) => [0, 1, 2].map((k) => <RCurve key={`${s}${k}`} points={[[372 + s * 10, 88 + k * 3], [372 + s * 22, 78 + k * 9], [372 + s * 28, 88 + k * 10]]} seed={k + 3} sw={2} rough={0.5} />))}
                  <circle cx="368" cy="89" r="2.2" fill="var(--paper)" /><circle cx="376" cy="89" r="2.2" fill="var(--paper)" />
                </g>
                <text x="30" y="146" fontSize="18" transform="rotate(-6 30 146)">any day now</text>
                <text x="62" y="86" fontSize="18" transform="rotate(4 62 86)">hello?</text>
                <text x="398" y="152" fontSize="18" transform="rotate(5 398 152)">oh!</text>
              </svg>
              <p>The Mac waits. In moves a spider.</p>
            </li>
            <li>
              <svg className="svg" viewBox="0 0 330 270" aria-hidden="true">
                <Imac x={34} y={56} s={1.28} seed={21}>
                  <Face x={64} y={46} happy s={1.1} />
                  <RRect x={116} y={26} w={58} h={58} r={14} fill="var(--yellow-fill)" fillStyle="solid" seed={5} sw={3} />
                  {["red", "orange", "yellow", "green", "blue", "violet", "teal", "red", "blue"].map((c, i) => <RRect key={i} x={125 + (i % 3) * 15} y={35 + Math.floor(i / 3) * 15} w={10} h={10} r={3} fill={`var(--${c})`} fillStyle="solid" seed={i + 7} sw={1.4} rough={0.6} />)}
                </Imac>
                <RPoly points={[[74, 60], [102, 4], [132, 54]]} fill="var(--red)" gap={7} seed={6} sw={3.2} />
                <REllipse cx={102} cy={4} w={14} h={14} fill="var(--yellow)" fillStyle="solid" seed={7} sw={2.4} />
                {[[180, 34, "blue"], [214, 14, "red"], [252, 36, "green"], [300, 24, "orange"], [22, 40, "violet"], [44, 12, "teal"], [316, 92, "red"], [12, 104, "blue"]].map(([x, y, c], i) => <RLine key={i} x1={+x} y1={+y} x2={+x + (i % 2 ? 9 : -7)} y2={+y + 13} stroke={`var(--${c})`} seed={i + 30} sw={5} rough={0.6} />)}
              </svg>
              <p>
                <b>{p.made}</b>
                The Mac gets folders too. Everyone’s happy, even the spider.
              </p>
            </li>
          </ol>
        </section>

        <div className="df-more">
          <Story e={p} title="About the project" />
          <div className="df-real">
            <figure className="df-win" style={{ margin: 0 }}>
              <div className="df-win__bar">
                {lights}
                <span>The real one</span>
              </div>
              <img src={p.image} alt="The Everyday folder open over a photo of the Golden Gate Bridge, with nine apps in a glass 3 by 3 grid" width={1280} height={800} loading="lazy" />
            </figure>
            <div className="df-win df-info">
              <div className="df-win__bar">
                {lights}
                <span>Dock Folders Info</span>
              </div>
              <dl>
                {p.facts!.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
        <Chapters slug={p.slug} />
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
