import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Doodle } from "@/components/indexes/ClientDoodle";
import { Driver } from "@/components/indexes/Driver";
import { RoadEnd, Stop, tales } from "@/components/indexes/Road";
import { CarArt, OnRamp, UsMap } from "@/components/indexes/scenes";
import { Underline } from "@/components/ink/Rough";
import { World } from "@/components/World";
import { experiences, site } from "@/content/site";
import { pageMeta, work } from "@/lib/pages";
import { WorkIndexLd } from "@/lib/structured-data";
import "@/components/indexes/work.css";

export const metadata = pageMeta("/work");

const pins = [
  { city: "San Francisco", at: "sf", stops: ["settle"] },
  { city: "Boston", at: "boston", stops: ["toast", "blueport", "northeastern-its"] },
  { city: "Columbus", at: "columbus", stops: ["wasserstrom", "pausecircleplay", "freelance"] },
  { city: "Chicago", at: "chicago", stops: ["statapile"] },
];

const stories = experiences.map(tales);

export default function Work() {
  return (
    <World name="work">
      <main id="main" className="trip">
        <header className="trip-head">
          <div className="trip-head__copy">
            <h1 className="display-xl">
              <span className="underlined">
                Experience
                <Underline seed={5} />
              </span>
            </h1>
            <p className="subhead">Product, technology, and the people who bring them together.</p>
            <div className="row-wrap">
              <a className="gr-btn gr-btn--primary gr-btn--lg" href={site.resume}>
                <span>Download resume</span>
                <Icon name="arrowUpRight" size={16} />
              </a>
            </div>
          </div>
          <nav className="trip-map" aria-label="Jump to a stop">
            <UsMap />
            {pins.map((p) => (
              <div key={p.at} className={`pin pin--${p.at}`}>
                <b>{p.city}</b>
                {p.stops.map((slug) => (
                  <a key={slug} href={`#${slug}`} aria-label={work(slug).company} title={work(slug).company}>
                    <Doodle name={slug} size={46} />
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </header>

        <div className="road-trip">
          <Driver stories={stories}>
            <CarArt />
          </Driver>
          <OnRamp />
          {experiences.map((e, i) => (
            <Stop key={e.slug} e={e} side={i % 2 ? "right" : "left"} first={i === 0} />
          ))}
          <RoadEnd />
        </div>

        <p className="trip-end">
          <span className="note">That’s where it started.</span>
          <Link className="gr-btn gr-btn--outline gr-btn--lg" href="/projects">
            <span>See the projects</span>
            <Icon name="arrowRight" />
          </Link>
        </p>
        <WorkIndexLd />
      </main>
    </World>
  );
}
