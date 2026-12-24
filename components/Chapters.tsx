import { stories } from "@/content/stories";

const tallest = 520;

// The longer story of a job or project, in the colors of the page it sits on.
export function Chapters({ slug, title = "The longer story" }: { slug: string; title?: string }) {
  const chapters = stories[slug] ?? [];
  if (!chapters.length) return null;
  return (
    <section className="chapters" aria-labelledby="chapters-title">
      <h2 id="chapters-title" className="display-lg">
        {title}
      </h2>
      {chapters.map((c) => (
        <article key={c.title} className="chapter">
          <div className="chapter__text">
            <h3 className="heading">{c.title}</h3>
            {c.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {c.points && (
              <ul className="bullets">
                {c.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </div>
          {c.figures && (
            <div className="chapter__figures">
              {c.figures.map((f) => (
                <figure key={f.src}>
                  <img src={f.src} alt={f.alt} width={f.width} height={f.height} style={{ width: Math.min(f.width, Math.round((tallest * f.width) / f.height)) }} loading="lazy" />
                  {f.caption && <figcaption className="note">{f.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
