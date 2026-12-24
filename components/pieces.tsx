import Link from "next/link";
import { type Experience, experiences, type Project, projects, tagClass } from "@/content/site";
import { Frame, Underline } from "./ink/Rough";
import { Icon } from "./Icon";

// The facts every work and project page shows. Each page arranges and decorates them its own way.

export function Back({ to }: { to: "work" | "projects" }) {
  return (
    <Link className="gr-btn gr-btn--ghost back-link" href={`/${to}`}>
      <Icon name="arrowLeft" size={16} />
      <span>{to === "work" ? "All experience" : "All projects"}</span>
    </Link>
  );
}

export function WorkTitle({ e, underline }: { e: Experience; underline?: string }) {
  return (
    <div className="piece-title">
      <h1 className="display-lg">
        <span className="underlined">
          {e.company}
          <Underline color={underline} />
        </span>
      </h1>
      <p className="subhead">{e.summary}</p>
      <p className="caption">
        {e.positions[0].title} · {e.location} · {e.range}
      </p>
    </div>
  );
}

export function WorkLogo({ e }: { e: Experience }) {
  return <img className="work-logo" src={e.logo} alt={`${e.company} logo`} width={44} height={44} />;
}

// Pause Circle Play goes without the tile: its title already is the logo.
export function WorkLinks({ e }: { e: Experience }) {
  return (
    <div className="row-wrap">
      {e.slug !== "pausecircleplay" && <WorkLogo e={e} />}
      {e.url && (
        <a className="gr-btn gr-btn--primary" href={e.url}>
          <span>{e.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "")}</span>
          <Icon name="arrowUpRight" size={16} />
        </a>
      )}
      {e.linkedin && (
        <a className="gr-btn gr-btn--outline" href={e.linkedin}>
          <span>LinkedIn</span>
          <Icon name="arrowUpRight" size={16} />
        </a>
      )}
      {e.documents?.map((d) => (
        <a key={d.href} className="gr-btn gr-btn--outline" href={d.href}>
          <Icon name="file" size={16} />
          <span>{d.title}</span>
        </a>
      ))}
    </div>
  );
}

export function Stats({ e, fills = ["var(--yellow-fill)", "var(--blue-fill)", "var(--green-fill)", "var(--red-fill)"] }: { e: Experience; fills?: string[] }) {
  if (!e.stats) return null;
  return (
    <dl className="piece-stats" aria-label="Highlights">
      {e.stats.map((s, i) => (
        <div key={s.value} className="boxed">
          <Frame w={250} h={140} seed={i + 11} fill={fills[i % fills.length]} />
          <dt className="small">{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Story({ e, title = "What I worked on" }: { e: { writeup?: string[] }; title?: string }) {
  return (
    <article className="prose">
      <h2 className="heading">{title}</h2>
      {e.writeup?.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </article>
  );
}

export function Roles({ e }: { e: Experience }) {
  return (
    <section className="section" aria-labelledby="roles-title">
      <h2 id="roles-title" className="heading">
        {e.positions.length > 1 ? "Roles" : "The role"}
      </h2>
      <ol className="timeline">
        {e.positions.map((p) => (
          <li key={p.title}>
            <span aria-hidden="true" />
            <div>
              <h3 className="title">{p.title}</h3>
              <p className="caption">{[p.dates, p.location].filter(Boolean).join(" · ")}</p>
              {p.summary && <p className="small muted">{p.summary}</p>}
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
  );
}

function Pager({ items, at, label }: { items: { title: string; href: string }[]; at: number; label: string }) {
  const [newer, older] = [items[at - 1], items[at + 1]];
  return (
    <nav className="pager" aria-label={label}>
      {newer ? (
        <Link href={newer.href}>
          <span className="caption">← Newer</span>
          <span className="title">{newer.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {older && (
        <Link href={older.href}>
          <span className="caption">Older →</span>
          <span className="title">{older.title}</span>
        </Link>
      )}
    </nav>
  );
}

export function WorkPager({ slug }: { slug: string }) {
  return <Pager label="More work" at={experiences.findIndex((e) => e.slug === slug)} items={experiences.map((e) => ({ title: e.company, href: `/work/${e.slug}` }))} />;
}

export function ProjectPager({ slug }: { slug: string }) {
  const pages = projects.filter((p) => p.page);
  return <Pager label="More projects" at={pages.findIndex((p) => p.slug === slug)} items={pages.map((p) => ({ title: p.title, href: `/projects/${p.slug}` }))} />;
}

export function ProjectTitle({ p, underline }: { p: Project; underline?: string }) {
  return (
    <div className="piece-title">
      <div className="row-wrap" style={{ gap: 14 }}>
        {p.icon && <img className="piece-icon" src={p.icon} alt={`${p.title} app icon`} width={64} height={64} />}
        <h1 className="display-lg">
          <span className="underlined">
            {p.title}
            <Underline color={underline} />
          </span>
        </h1>
      </div>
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
  );
}

export function ProjectLinks({ p }: { p: Project }) {
  return (
    <div className="row-wrap">
      {p.links?.map((l, i) => (
        <a key={l.href} className={`gr-btn gr-btn--lg ${i ? "gr-btn--outline" : "gr-btn--primary"}`} href={l.href}>
          <span>{l.label}</span>
          <Icon name="arrowUpRight" size={16} />
        </a>
      ))}
    </div>
  );
}

export function ProjectFacts({ p, fill }: { p: Project; fill?: string }) {
  if (!p.facts) return null;
  return (
    <dl className="piece-facts boxed">
      <Frame w={320} h={280} seed={5} fill={fill} />
      {p.facts.map((f) => (
        <div key={f.label}>
          <dt className="caption">{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
