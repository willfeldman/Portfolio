import Link from "next/link";
import { World } from "@/components/World";
import { Doodle } from "@/components/ink/doodles";
import { CampaignButton, Classmate, Cup, Flag, Globe, GradCap, Hill, Lanyard, NoteArrow, Pennant, RedCircle, Rosette, RoundTrophy, TagString, Thought, ThoughtTrail } from "@/components/people/AboutDrawings";
import { Climb } from "@/components/people/Climb";
import { FaqNotes } from "@/components/people/FaqNotes";
import { Portrait } from "@/components/people/Portrait";
import { faq } from "@/content/faq";
import { awards, education, experiences, organizations, site } from "@/content/site";
import { pageMeta } from "@/lib/pages";
import { AboutLd } from "@/lib/structured-data";
import "@/components/people/about.css";

export const metadata = pageMeta("/about");

const [now, before] = experiences;
const year = (range: string) => range.match(/\d{4}/)![0];
const stops = [...experiences]
  .sort((a, b) => Number(year(a.range)) - Number(year(b.range)))
  .map((e) => ({
    slug: e.slug,
    company: e.company,
    range: e.range,
    year: year(e.range),
    titles: e.positions.map((p) => p.title).reverse(),
    summary: e.summary,
    doodle: <Doodle name={e.slug} size={96} />,
  }));

const felts = [
  { felt: "#cf2233", band: "#1e1e1e" },
  { felt: "#2f62a8", band: "#ffffff" },
];
const trophies: Record<string, React.ReactNode> = {
  "National AP Scholar": <Rosette color="#4c8fe0" light="#e7f5ff" seed={4} />,
  "AP Scholar with Distinction": <Rosette color="#43a95a" light="#ebfbee" seed={14} stars={3} />,
  "Faculty Award": <RoundTrophy />,
  "Sara Pfaff Photojournalism Cup": <Cup />,
};

type Org = (typeof organizations)[number];

function Roles({ o }: { o: Org }) {
  return (
    <ul className="ab-roles">
      {o.roles.map((r) => (
        <li key={r.title}>
          <b>{r.title}</b>
          <span>{r.years}</span>
        </li>
      ))}
    </ul>
  );
}

function OrgText({ o }: { o: Org }) {
  return (
    <>
      <h3>{o.name}</h3>
      <Roles o={o} />
      <p>{o.summary}</p>
      <p className="ab-when">{o.years}</p>
    </>
  );
}

// Each organization as the thing you would have worn or made there.
const orgs: Record<string, (o: Org) => React.ReactNode> = {
  "Entrepreneurs Club": (o) => (
    <article className="ab-badge">
      <Lanyard />
      <div className="ab-badge__card">
        <OrgText o={o} />
      </div>
    </article>
  ),
  "Bexleo Student Yearbook": (o) => (
    <article className="ab-book">
      <div className="ab-page ab-page--left">
        <OrgText o={o} />
      </div>
      <div className="ab-page ab-page--right" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) =>
          i === 6 ? (
            <span key={i} className="ab-me">
              <img src={site.portrait} alt="" loading="lazy" />
              <RedCircle />
            </span>
          ) : (
            <Classmate key={i} n={i} />
          ),
        )}
      </div>
    </article>
  ),
  "Key Club": (o) => (
    <article className="ab-hello">
      <OrgText o={o} />
    </article>
  ),
  "CISV Columbus": (o) => (
    <article className="ab-tag">
      <TagString />
      <Globe />
      <OrgText o={o} />
    </article>
  ),
  "Student Council": (o) => (
    <article className="ab-button">
      <CampaignButton />
      <OrgText o={o} />
    </article>
  ),
};

export default function About() {
  return (
    <World name="about">
      <main id="main" className="page ab">
        <AboutLd />
        <section className="ab-hero" aria-labelledby="about-title">
          <h1 id="about-title">
            <span>Will</span> <span>Feldman</span>
          </h1>
          <Portrait src={site.portrait} />
          <div className="ab-hero__side">
            <ThoughtTrail />
            <dl className="ab-thoughts">
              <div>
                <Thought seed={3} />
                <dt>Building</dt>
                <dd>
                  <Link href={`/work/${now.slug}`}>{now.company}</Link>
                </dd>
              </div>
              <div>
                <Thought seed={4} />
                <dt>Background</dt>
                <dd>Computer science &amp; business</dd>
              </div>
              <div>
                <Thought seed={5} />
                <dt>Also into</dt>
                <dd>
                  <Link href="/photos">Photography</Link> &amp; making things
                </dd>
              </div>
            </dl>
            <p className="ab-role">
              {now.positions[0].title} of {now.company}. Before that, {before.positions[0].title} at {before.company}.
            </p>
            <p className="lede">{site.intro}</p>
          </div>
        </section>

        <section className="section" aria-labelledby="path-title">
          <div className="ab-head">
            <h2 id="path-title">The path here</h2>
            <p className="note">
              <span>Walk me back to {stops[0].year}.</span>
              <NoteArrow box="0 0 110 60" points={[[6, 8], [60, 6], [100, 46]]} />
            </p>
          </div>
          <Climb stops={stops}>
            <Hill />
            <Flag />
          </Climb>
        </section>

        <section className="section" aria-labelledby="edu-title">
          <h2 id="edu-title">Education</h2>
          <div className="ab-schools">
            {education.map((e, i) => {
              const [first, ...rest] = e.school.split(" ");
              return (
                <article key={e.school} className="ab-school">
                  <div className="ab-pennant">
                    <Pennant {...felts[i]} seed={i * 20 + 3} />
                    <h3>
                      <span>{first}</span> <span>{rest.join(" ")}</span>
                    </h3>
                    {i === 0 && <GradCap />}
                  </div>
                  <p className="ab-degree">{e.degree}</p>
                  <p className="ab-when">{e.years}</p>
                  <ul className="ab-honors" aria-label="Honors">
                    {e.honors.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section" aria-labelledby="org-title">
          <h2 id="org-title">Organizations</h2>
          <ul className="ab-orgs">
            {organizations.map((o) => (
              <li key={o.name}>{orgs[o.name](o)}</li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="award-title">
          <h2 id="award-title">Awards &amp; recognition</h2>
          <ul className="ab-shelf">
            {awards.map((a) => (
              <li key={a.name}>
                <div className="ab-shelf__thing">{trophies[a.name]}</div>
                <div className="ab-shelf__label">
                  <h3>{a.name}</h3>
                  <p className="ab-when">
                    {a.issuer}, {a.date}
                  </p>
                  <p>{a.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="faq-title">
          <div className="ab-head">
            <h2 id="faq-title">Questions people ask</h2>
            <p className="note">
              <span>Flip one over to see the answer.</span>
              <NoteArrow box="0 0 110 60" points={[[6, 8], [60, 6], [100, 46]]} />
            </p>
          </div>
          <FaqNotes faq={faq} />
        </section>
      </main>
    </World>
  );
}
