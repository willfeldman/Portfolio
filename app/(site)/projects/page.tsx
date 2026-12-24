import { Underline } from "@/components/ink/Rough";
import { ProjectSearch } from "@/components/ProjectSearch";
import { World } from "@/components/World";
import { projects } from "@/content/site";
import { pageMeta } from "@/lib/pages";
import { JsonLd, projectsLd } from "@/lib/structured-data";

export const metadata = pageMeta("/projects");

// Only what the wall shows. A write-up goes on the card when the project has no page of its own.
const cards = projects.map(({ slug, title, made, preGpt, portrait, tags, description, image, alt, href, page, writeup }) => ({ slug, title, made, preGpt, portrait, tags, description, image, alt, href, page, writeup: page ? undefined : writeup }));

export default function Projects() {
  return (
    <World name="projects">
      <main id="main" className="page wall-page">
        <header className="page-head">
          <h1 className="display-xl">
            <span className="underlined">
              Projects
              <Underline color="var(--violet)" seed={9} />
            </span>
          </h1>
          <p className="subhead">Experiments, side projects, and things built to be useful.</p>
        </header>
        <ProjectSearch projects={cards} />
        <JsonLd data={projectsLd()} />
      </main>
    </World>
  );
}
