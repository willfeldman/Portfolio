import Link from "next/link";
import { Doodle } from "@/components/ink/doodles";
import { Icon } from "@/components/Icon";
import { type Project, projects } from "@/content/site";
import { Callout, Duo, Laptop, Phone } from "./drawings";
import "./made.css";

const pick = (slug: string) => projects.find((p) => p.slug === slug)!;
const apps = [pick("in-reserve"), pick("atlas"), pick("supper")];
const colors = ["red", "teal", "green"];
const runflat = pick("runflat");
const dock = pick("dock-folders");
const record = pick("needledrop");
const page = (p: Project) => `/projects/${p.slug}`;

export function Made() {
  return (
    <section className="home__part" aria-labelledby="made-title">
      <div className="home__head">
        <h2 id="made-title" className="display-md">
          Things I’ve made
        </h2>
        <Link className="gr-btn gr-btn--ghost" href="/projects">
          <span>All projects</span>
          <Icon name="chevronRight" size={16} />
        </Link>
      </div>
      <div className="made">
        <div className="apps">
          <Phone />
          <ul>
            {apps.map((p, i) => (
              <li key={p.slug}>
                <Link className="app" href={page(p)}>
                  <img className="app__icon" src={p.icon} alt="" width={104} height={104} loading="lazy" />
                  <Callout n={i} color={`var(--${colors[i]})`} />
                  <span>
                    <h3 className="heading">{p.title}</h3>
                    <span className="app__text">{p.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="note apps__note">Available on the App Store.</p>
        </div>
        <div className="made__side">
          <div className="made__map">
            <Doodle name={runflat.slug} />
            <span>
              <h3 className="heading"><Link href={page(runflat)}>{runflat.title}</Link></h3>
              <span className="app__text">Find a flatter run or walk with the app and its open source route planner.</span>
              <a className="note" href={runflat.links![0].href} aria-label="Runflat on the App Store">App Store ↗</a>
            </span>
          </div>
          <Link className="mac" href={page(dock)}>
            <span className="mac__art">
              <Laptop />
              <img src={dock.icon} alt="" width={60} height={60} loading="lazy" />
            </span>
            <span>
              <h3 className="heading">{dock.title}</h3>
              <span className="app__text">{dock.description}</span>
            </span>
          </Link>
          <Link className="mac duo" href={page(record)}>
            <span className="mac__art">
              <Duo />
            </span>
            <span>
              <h3 className="heading">{record.title}</h3>
              <span className="app__text">{record.description}</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
