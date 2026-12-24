import { Chapters } from "@/components/Chapters";
import { World } from "@/components/World";
import { Back, ProjectLinks, ProjectPager, Story } from "@/components/pieces";
import { Frame, RArrow, RCurve, REllipse } from "@/components/ink/Rough";
import { Trip } from "@/components/worlds/Atlas";
import { tagClass } from "@/content/site";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";

export const metadata = projectMeta("atlas");
const p = project("atlas");
const tagFills = ["var(--yellow-fill)", "var(--orange-fill)", "var(--teal-fill)", "var(--blue-fill)"];

export default function Page() {
  return (
    <World name="atlas">
      <main id="main" className="page page--detail at">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <header className="at-hero">
          <div className="at-title">
            <h1>{p.title}</h1>
            <svg className="svg at-loop" viewBox="0 0 700 110" aria-hidden="true">
              <path d="M6 62C130 96 300 104 400 84C468 70 462 22 424 22C386 22 384 78 452 88C520 98 580 84 632 66" pathLength={1} />
              <path className="at-loop__plane" d="M690 46L638 48L652 62L650 82L662 70L674 78Z" />
            </svg>
          </div>
          <div className="at-intro">
            <p className="subhead">{p.description}</p>
            <ProjectLinks p={p} />
            <div className="row-wrap" style={{ gap: 6 }}>
              <span className="gr-badge">{p.made}</span>
              {p.tags.map((t) => (
                <span key={t} className={`gr-badge ${tagClass(t)}`}>
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="at-host">
            <img src="/play/trunk/wave.webp" alt="Trunk, a smiling teal suitcase with an orange handle and travel stickers, waving" width={360} height={300} />
            <p className="note">
              <svg className="svg" viewBox="0 0 90 50" aria-hidden="true">
                <RArrow points={[[84, 44], [56, 40], [28, 30], [8, 8]]} stroke="var(--blue)" sw={2.6} seed={3} />
              </svg>
              That’s Trunk, already packed.
            </p>
          </div>
        </header>

        <section className="at-play" aria-labelledby="trip-title">
          <div className="at-play__head">
            <h2 id="trip-title" className="heading">
              Take a five-stop trip
            </h2>
            <p>Name the flag, then the capital, and you’re on board. Miss one and it’ll come back later, just like in the app.</p>
          </div>
          <Trip />
        </section>

        <section className="at-tags" aria-label="Facts">
          <svg className="at-rope" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true">
            <RCurve points={[[-10, 14], [220, 40], [600, 52], [980, 38], [1210, 10]]} stroke="var(--ink)" sw={4} seed={8} />
          </svg>
          <dl>
            {p.facts!.map((f, i) => (
              <div key={f.label} className="boxed">
                <svg className="at-string" viewBox="0 0 40 80" aria-hidden="true">
                  <RCurve points={[[20, 0], [15, 30], [22, 74]]} stroke="var(--red)" sw={2.5} seed={i + 4} />
                </svg>
                <Frame w={240} h={170} r={26} seed={i + 5} fill={tagFills[i]} />
                <svg className="at-hole" viewBox="0 0 30 30" aria-hidden="true">
                  <REllipse cx={15} cy={15} w={20} h={20} stroke="var(--ink)" fill="var(--board)" fillStyle="solid" sw={2.5} seed={i + 9} />
                </svg>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Story e={p} title="About the project" />
        <Chapters slug={p.slug} />
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
