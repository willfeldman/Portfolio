import { PrivacyDrawing } from "@/components/people/PrivacyDrawings";
import { World } from "@/components/World";
import { privacyCopy } from "@/content/pages";
import { pageMeta } from "@/lib/pages";
import { PrivacyLd } from "@/lib/structured-data";
import "@/components/people/privacy.css";

export const metadata = pageMeta("/privacy");

export default function Privacy() {
  return (
    <World>
      <main id="main" className="page page--tight pv">
        <PrivacyLd />
        <header className="page-head">
          <h1 className="display-lg">Privacy</h1>
          <p className="lede">{privacyCopy.lede}</p>
          <p className="caption">Updated {privacyCopy.updated}</p>
        </header>
        <article>
          {privacyCopy.sections.map((s) => (
            <section key={s.title}>
              <PrivacyDrawing of={s.title} />
              <div className="prose pv-text">
                <h2>{s.title}</h2>
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </article>
      </main>
    </World>
  );
}
