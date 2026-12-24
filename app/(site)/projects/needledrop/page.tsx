import { World } from "@/components/World";
import { Back, ProjectFacts, ProjectPager, Story } from "@/components/pieces";
import { Deck } from "@/components/worlds/Needledrop";
import { tagClass } from "@/content/site";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";

export const metadata = projectMeta("needledrop");
const p = project("needledrop");

const folds = [
  [
    { file: "closed-crate", w: 618, h: 900, name: "Closed", text: "Flip through the crate.", alt: "The crate: album sleeves tipped forward in a stack, with Harbor Lights playing in a bar below" },
    { file: "fully-open", w: 1300, h: 915, name: "Fully open", text: "The sleeve on one page, the deck on the other.", alt: "The open phone: the Low Tide track list on the left, the turntable and controls on the right" },
  ],
  [
    { file: "propped", w: 1100, h: 755, name: "Propped on its side", text: "A big record for across the room.", alt: "A large record and tonearm on the left, with Harbor Lights, a progress bar and controls on the right" },
    { file: "tabletop", w: 800, h: 1137, name: "Half open on a table", text: "The deck lies flat, like the real thing.", alt: "The half-open phone: the sleeve and track list on the upper half, the turntable on the lower half" },
  ],
];

export default function Page() {
  return (
    <World name="needledrop">
      <main id="main" className="page page--detail nd">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <header className="nd-hero">
          <h1>{p.title}</h1>
          <div className="nd-intro">
            <p className="subhead">{p.description}</p>
          <div className="row-wrap" style={{ gap: 6 }}>
            <span className="gr-badge">{p.made}</span>
            {p.tags.map((t) => (
              <span key={t} className={`gr-badge ${tagClass(t)}`}>
                {t}
              </span>
            ))}
            </div>
          </div>
          <figure className="nd-photo">
            <img src="/stories/needledrop/on-duo.webp" alt="Needledrop on a closed iPhone Duo propped on its side: a record with its tonearm down, a song title and playback controls" width={1100} height={812} />
            <figcaption className="note">Playing on my Duo</figcaption>
          </figure>
        </header>

        <section aria-labelledby="deck-title">
          <div className="nd-head">
            <h2 id="deck-title" className="heading">
              Drop the needle
            </h2>
            <p>Drag the arm onto the record, or spin the record to skip around. The band and its songs are made up.</p>
          </div>
          <Deck />
        </section>

        <section className="nd-folds" aria-labelledby="folds-title">
          <h2 id="folds-title" className="display-lg">
            It changes with the fold
          </h2>
          {folds.map((row) => (
            <div key={row[0].file} className="nd-row">
              {row.map((f) => (
                <figure key={f.file} style={{ flex: `${f.w / f.h} 1 0` }}>
                  <img src={`/stories/needledrop/${f.file}.webp`} alt={f.alt} width={f.w} height={f.h} loading="lazy" />
                  <figcaption>
                    <b>{f.name}</b> {f.text}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </section>

        <div className="split">
          <Story e={p} title="About the project" />
          <ProjectFacts p={p} />
        </div>
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
