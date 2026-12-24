import Link from "next/link";
import { Icon } from "@/components/Icon";
import { CarArt, Scene } from "@/components/indexes/ClientScene";
import { Driver } from "@/components/indexes/Driver";
import { Along, Crossing, lane, type Side, Signs, Stretch, tales } from "@/components/indexes/Road";
import { Frame, Underline } from "@/components/ink/Rough";
import { type Experience, experiences, type Stat } from "@/content/site";
import { Crowd, Slices } from "./drawings";
import "./drive.css";

const stops = ["settle", "toast", "blueport"].map((slug) => experiences.find((e) => e.slug === slug)!);
const [settle, toast, blueport] = stops;
const [pursued, teams, ...settleSigns] = settle.stats!;
const [quotes, growth, ...toastSigns] = toast.stats!;

// A figure drawn in outline and shaded with a marker.
const Figure = ({ stat, kind = "", children }: { stat: Stat; kind?: string; children?: React.ReactNode }) => (
  <p className={`fig ${kind}`}>
    {children}
    <b className="digits" data-n={stat.value}>
      {stat.value}
    </b>
    <span className="fig__label">{stat.label}</span>
  </p>
);

function Leg({ job, line, side, from, intro, children }: { job: Experience; line?: string; side: Side; from?: number; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <article className={`leg leg--${side} leg--${job.slug}`} data-stop="" aria-labelledby={`leg-${job.slug}`}>
      <div className="leg__cross">
        {intro}
        <div className="leg__scene">
          <Scene name={job.slug} />
        </div>
        <Crossing side={side} from={from} />
      </div>
      <div className="leg__body">
        <Along side={side} />
        <div className="leg__text">
          <p className="city-sign">
            <b>{job.location}</b>
            <span>{job.range}</span>
          </p>
          <h3 id={`leg-${job.slug}`} className="display-lg">
            <Link className="underlined leg__name" href={`/work/${job.slug}`}>
              {job.company}
              <Underline color="var(--c)" seed={job.slug.length} />
            </Link>
          </h3>
          <p className="leg__role">{job.positions[0].title}</p>
          <p className="lede">{line ?? job.summary}</p>
          {children}
          <Link className="gr-btn gr-btn--outline" href={`/work/${job.slug}`} aria-label={`The full story of ${job.company}`}>
            <span>The full story</span>
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

// The Work page's road trip, cut to three stops. The road starts under Will's photo.
export function Drive() {
  return (
    <section className="drive road-trip" aria-labelledby="drive-title">
      <Driver stories={stops.map(tales)}>
        <CarArt />
      </Driver>

      <Leg
        job={settle}
        side="left"
        from={lane.right}
        intro={
          <h2 id="drive-title" className="display-md">
            Where I’ve been building
          </h2>
        }
      >
        <Figure stat={pursued} kind="fig--giant" />
        <Figure stat={teams} kind="fig--beside">
          <Crowd />
        </Figure>
        <Signs stats={settleSigns} />
      </Leg>

      <Leg job={toast} side="right">
        <ol className="stairs">
          {[...toast.positions].reverse().map((p, i) => (
            <li key={p.title} className="step boxed" style={{ "--i": i } as React.CSSProperties}>
              <Frame w={170} h={96 + i * 44} r={8} seed={i + 5} sw={2.8} />
              <b>{p.title}</b>
              <span>{p.dates}</span>
            </li>
          ))}
        </ol>
        <Figure stat={quotes} kind="fig--giant" />
        <Figure stat={growth} kind="fig--beside">
          <Slices times={parseFloat(growth.value)} />
        </Figure>
        <Signs stats={toastSigns} />
      </Leg>

      <Leg job={blueport} line={blueport.positions[0].bullets[0]} side="left" />

      <div className="drive__end">
        <Stretch wide={`M${lane.left} -1V0C${lane.left} 55 50 30 50 100V101`} thin="M50 -1V101" />
        <Link className="keep-driving" href="/work">
          <b>Keep driving</b>
          <span>
            {experiences.length - stops.length} more stops
            <Icon name="arrowRight" size={20} />
          </span>
        </Link>
      </div>
    </section>
  );
}
