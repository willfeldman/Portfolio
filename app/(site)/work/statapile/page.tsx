import { Chapters } from "@/components/Chapters";
import { Back, Roles, Story, WorkLinks, WorkPager } from "@/components/pieces";
import { World } from "@/components/World";
import { Calls } from "@/components/worlds/Calls";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";

export const metadata = workMeta("statapile");
const e = work("statapile");
const [name, field] = e.company.split(": ");

export default function Page() {
  return (
    <World name="statapile">
      <main id="main" className="page page--detail">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <header className="ct-hero">
          <h1>
            {name}
            <span>
              <span className="sr-only">: </span>
              {field}
            </span>
          </h1>
          <p className="subhead">{e.summary}</p>
          <p className="caption">
            {e.positions[0].title} · {e.location} · {e.range}
          </p>
          <WorkLinks e={e} />
        </header>
        <Calls />
        <div className="ct-rest">
          <Story e={e} />
          <div className="ct-memo">
            <p className="ct-memo__top" aria-hidden="true">
              While you were out
            </p>
            <Roles e={e} />
          </div>
        </div>
        <Chapters slug={e.slug} title="Before ChatGPT" />
        <WorkPager slug={e.slug} />
      </main>
      <noscript>
        <style>{".ct-heard > span { opacity: 1 }"}</style>
      </noscript>
    </World>
  );
}
