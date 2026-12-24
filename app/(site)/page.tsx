import Link from "next/link";
import { HeroStage } from "@/components/HeroStage";
import { BigPicture } from "@/components/home/BigPicture";
import { Lettering } from "@/components/home/Lettering";
import { Made } from "@/components/home/Made";
import { Polaroids } from "@/components/home/Polaroids";
import { Drive } from "@/components/home/Drive";
import { Icon } from "@/components/Icon";
import { RLine } from "@/components/ink/Rough";
import { World } from "@/components/World";
import { photo, photoCount, site } from "@/content/site";
import { askStatus } from "@/lib/ask-budget";
import { pageMeta } from "@/lib/pages";
import { HomeLd } from "@/lib/structured-data";
import "@/components/home/hero.css";
import "@/components/home/home.css";

export const metadata = pageMeta("/");

// Will's speech bubble holds Ask about Will or the short facts, depending on the gateway's
// credit, checked at most every five minutes.
export const revalidate = 300;

const shots = [
  { src: photo(93), alt: "A golden retriever looking up at the camera" },
  { src: photo(120), alt: "A statue of Neptune in pink light" },
  { src: photo(87), alt: "A city skyline behind an overpass" },
];

export default async function Home() {
  const { available } = await askStatus();
  return (
    <World name="board">
      <main id="main">
        <HomeLd />
        <section className="hi" aria-labelledby="hero-title">
          <div className="hi__copy">
            <h1 id="hero-title">
              <span className="sr-only">Hi, I’m Will.</span>
              <Lettering />
            </h1>
            <p className="subhead">{site.tagline}</p>
            <p className="lede">{site.intro}</p>
            <div className="hi__actions">
              <Link className="gr-btn gr-btn--primary gr-btn--lg" href="/work">
                <span>Explore my work</span>
                <Icon name="arrowRight" />
              </Link>
              <a className="gr-btn gr-btn--secondary gr-btn--lg" href={site.resume}>
                <span>Resume</span>
                <Icon name="arrowUpRight" />
              </a>
            </div>
          </div>
          <HeroStage askAvailable={available} />
          <svg className="hi__ledge" viewBox="0 0 1440 12" preserveAspectRatio="none" aria-hidden="true">
            <RLine x1={-10} y1={6} x2={1450} y2={6} sw={3} seed={4} />
          </svg>
        </section>
        <div className="home">
          <Drive />
          <Made />
          <BigPicture />
          <section className="home__part off-hours" aria-labelledby="photos-title">
            <div>
              <h2 id="photos-title" className="heading">
                I take photos, too
              </h2>
              <p className="note">
                Go on, move them around.<span className="sr-only"> On a keyboard, press Shift and an arrow key.</span>
              </p>
              <Link className="gr-btn gr-btn--ghost" href="/photos">
                <span>All {photoCount} photos</span>
                <Icon name="chevronRight" size={16} />
              </Link>
            </div>
            <Polaroids shots={shots} />
          </section>
        </div>
      </main>
    </World>
  );
}
