import { World } from "@/components/World";
import { Back, ProjectLinks, ProjectPager, Story } from "@/components/pieces";
import { RCurve } from "@/components/ink/Rough";
import { Chapters } from "@/components/Chapters";
import { Lifter, SetLogger } from "@/components/worlds/InReserve";
import { tagClass } from "@/content/site";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";

export const metadata = projectMeta("in-reserve");
const p = project("in-reserve");
const [count, ...rest] = p.facts!.find((f) => f.label === "Exercises")!.value.split(", ");

// Rubber gym tiles lock together with a jigsaw edge; it divides the page.
const Seam = () => <div className="ir-seam" aria-hidden="true" />;

export default function Page() {
  return (
    <World name="in-reserve">
      <main id="main" className="page page--detail ir">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <header className="ir-hero">
          <div className="ir-title">
            <img className="piece-icon" src={p.icon} alt={`${p.title} app icon`} width={64} height={64} />
            <h1 className="ir-chalk">{p.title}</h1>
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
          <Lifter />
        </header>

        <Seam />
        <section className="ir-tank" aria-labelledby="tank-title">
          <div className="ir-tank__head">
            <h2 id="tank-title" className="ir-chalk">
              How much is still in the tank?
            </h2>
            <p className="lede">
              Reps in reserve are the reps you could still have done when you put the weight down. Two in reserve means you had two more in you. Give it a try. Load the bar, then watch the tank top.
            </p>
          </div>
          <SetLogger />
        </section>

        <Seam />
        <section className="ir-duo" aria-labelledby="duo-title">
          <img className="ir-held" src="/stories/in-reserve/duo.webp" alt="Two hands holding a folded iPhone Duo, scrolling a library of squats and leg presses shown as 3D figures" width={800} height={880} loading="lazy" />
          <div>
            <h2 id="duo-title" className="ir-chalk">
              It unfolds, too
            </h2>
            <p className="lede">I didn’t want to leave my log to check my form, so the app changes shape with the iPhone Duo.</p>
            <dl>
              <div>
                <dt>Folded</dt>
                <dd>Log your sets.</dd>
              </div>
              <div>
                <dt>Unfolded</dt>
                <dd>Your log on the left, a form demo on the right.</dd>
              </div>
              <div>
                <dt>Rotated</dt>
                <dd>A whole library of animated exercises.</dd>
              </div>
            </dl>
          </div>
        </section>

        <Seam />
        <div className="ir-about">
          <dl className="ir-facts">
            <div className="ir-count">
              <dt>Exercises</dt>
              <dd>
                <b className="ir-chalk">{count}</b> {rest.join(", ")}
              </dd>
              <svg className="svg" viewBox="0 0 300 40" aria-hidden="true">
                <RCurve points={[[4, 20], [70, 10], [180, 24], [296, 8]]} stroke="var(--orange)" sw={5} seed={4} />
              </svg>
            </div>
            {p.facts!.filter((f) => f.label !== "Exercises").map((f) => (
              <div key={f.label}>
                <dt className="caption">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <Story e={p} title="About the project" />
        </div>
        <Chapters slug={p.slug} />
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
