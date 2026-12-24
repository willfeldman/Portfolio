import { Chapters } from "@/components/Chapters";
import { World } from "@/components/World";
import { Back, ProjectLinks, ProjectPager, Story } from "@/components/pieces";
import { Frame, RArrow } from "@/components/ink/Rough";
import { Week } from "@/components/worlds/Classmate";
import { tagClass } from "@/content/site";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";

export const metadata = projectMeta("classmate");
const p = project("classmate");

const screens = [
  { src: "/img/projects/classmate-phone-1.png", name: "Home", text: "A quick look at your next class and what’s due soon." },
  { src: "/img/projects/classmate-phone-2.png", name: "Assignments", text: "Each assignment, its due date and its status." },
  { src: "/img/projects/classmate-phone-3.png", name: "Classes", text: "The week’s classes, sorted by day." },
];

export default function Page() {
  return (
    <World name="classmate">
      <main id="main" className="page page--detail cm">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <Week>
          <img className="cm-icon" src={p.icon} alt="" width={64} height={64} />
          <div className="cm-title">
            <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M22 66C160 48 330 72 578 50" pathLength={1} />
              <path d="M44 92C220 78 380 96 540 84" pathLength={1} />
            </svg>
            <h1>{p.title}</h1>
          </div>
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
        </Week>

        <div className="cm-notebook">
          <div className="cm-sheet">
            <Story e={p} title="About the project" />
          </div>
          <dl className="cm-card boxed">
            <Frame w={300} h={240} r={8} seed={6} fill="var(--paper)" fillStyle="solid" />
            {p.facts!.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section aria-labelledby="screens-title">
          <div className="cm-inside">
            <h2 id="screens-title" className="display-lg">
              Inside the app
            </h2>
            <p className="note">
              <svg className="svg" viewBox="0 0 90 60" aria-hidden="true">
                <RArrow points={[[84, 8], [50, 10], [26, 26], [18, 54]]} stroke="var(--blue)" sw={2.6} seed={7} />
              </svg>
              the app comes without tape
            </p>
          </div>
          <div className="cm-phones">
            {screens.map((s) => (
              <figure key={s.name}>
                <img src={s.src} alt={`Classmate’s ${s.name} screen`} width={374} height={808} loading="lazy" />
                <figcaption>
                  <b>{s.name}</b>
                  {s.text}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <Chapters slug={p.slug} />
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
