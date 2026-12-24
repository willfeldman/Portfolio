import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Frame } from "@/components/ink/Rough";
import type { Experience, Stat } from "@/content/site";
import { Doodle } from "./ClientDoodle";
import { Scene, StartLine } from "./scenes";
import "./road.css";

export type Side = "left" | "right";
export const lane = { left: 27.5, right: 72.5 };

// One stretch of road, drawn in a 100 x 100 box that stretches to fill its parent. Every stretch
// starts and ends pointing straight down, so they join whatever their heights. The driver reads
// the paths marked data-road.
export function Stretch({ wide, thin }: { wide: string; thin: string }) {
  return (
    <>
      {[["wide", wide], ["thin", thin]].map(([kind, d]) => (
        <svg key={kind} className={`road road--${kind}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="road__edge" d={d} />
          <path className="road__top" d={d} />
          <path className="road__line" d={d} data-road="" />
        </svg>
      ))}
    </>
  );
}

export function Crossing({ side, first, from }: { side: Side; first?: boolean; from?: number }) {
  const start = first ? 50 : (from ?? lane[side === "left" ? "right" : "left"]), to = lane[side];
  return <Stretch wide={first ? `M${start} -1V0C${start} 44 ${to} 26 ${to} 80V101` : `M${start} -1V0C${start} 62 ${to} 34 ${to} 100V101`} thin="M50 -1V0C50 30 64 32 64 52S50 74 50 100V101" />;
}

export function Along({ side }: { side: Side }) {
  const x = lane[side], k = side === "left" ? -1 : 1;
  return <Stretch wide={`M${x} -1V0C${x} 14 ${x + k * 2.4} 18 ${x + k * 2.4} 34S${x - k * 0.8} 58 ${x - k * 0.8} 72S${x} 90 ${x} 100V101`} thin="M50 -1V0C50 16 38 18 38 36S60 58 60 74S50 90 50 100V101" />;
}

// Short lines the car tells when it honks, from each job's own story.
export const tales = (e: Experience) =>
  e.writeup
    .join(" ")
    .split(/(?<=[.!?”]) (?=[A-Z0-9])/)
    .filter((s) => s.length < 190);

// The numbers, on signs by the road.
export const Signs = ({ stats, className = "" }: { stats: Stat[]; className?: string }) => (
  <dl className={`signs ${className}`}>
    {stats.map((s, i) => (
      <div key={s.value} className="boxed">
        <Frame w={210} h={130} r={8} seed={i + 21} />
        <dt>{s.label}</dt>
        <dd>{s.value}</dd>
      </div>
    ))}
  </dl>
);

export function RoadEnd() {
  return (
    <div className="road-end">
      <Stretch wide={`M${lane.right} -1V0C${lane.right} 50 50 30 50 100`} thin="M50 -1V100" />
      <StartLine />
    </div>
  );
}

export function Stop({ e, side, first }: { e: Experience; side: Side; first: boolean }) {
  return (
    <section id={e.slug} data-stop="" tabIndex={-1} className={`stop stop--${side} ${first ? "stop--first" : ""} ${e.positions.length > 1 ? "stop--long" : ""}`} aria-labelledby={`${e.slug}-title`}>
      <div className="stop__cross">
        <div className="stop__scene">
          <Scene name={e.slug} />
        </div>
        <Crossing side={side} first={first} />
      </div>
      <div className="stop__body">
        <Along side={side} />
        <div className="stop__text">
          <p className="city-sign">
            <b>{e.location}</b>
            <span>{e.range}</span>
          </p>
          <h2 id={`${e.slug}-title`} className="display-md">
            {e.company}
          </h2>
          <ol className="stop__roles">
            {e.positions.map((p) => (
              <li key={p.title}>
                <h3 className="title">{p.title}</h3>
                <p className="caption">{[p.dates, p.location].filter(Boolean).join(" · ")}</p>
                {p.summary && <p className="stop__summary">{p.summary}</p>}
                {p.bullets.length > 0 && (
                  <ul className="bullets">
                    {p.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
          <Link className="gr-btn gr-btn--outline" href={`/work/${e.slug}`} aria-label={`More about ${e.company}`}>
            <span>The full story</span>
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        <Doodle name={e.slug} size={230} className="stop__doodle" />
        {e.stats && <Signs stats={e.stats} className="stop__stats" />}
      </div>
    </section>
  );
}
