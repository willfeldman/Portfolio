import { Chapters } from "@/components/Chapters";
import { Frame, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Back, Roles, Story, WorkLinks, WorkPager } from "@/components/pieces";
import { World } from "@/components/World";
import { Turntable } from "@/components/worlds/Turntable";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";

export const metadata = workMeta("freelance");
const e = work("freelance");

const barricade = (
  <svg className="svg" viewBox="0 0 240 120" aria-hidden="true">
    <RLine x1={52} y1={20} x2={36} y2={116} stroke="#f1eeff" sw={7} seed={2} />
    <RLine x1={188} y1={20} x2={204} y2={116} stroke="#f1eeff" sw={7} seed={3} />
    <RRect x={8} y={30} w={224} h={40} r={6} fill="#ffe14d" fillStyle="solid" stroke="#130f24" sw={3.5} seed={4} />
    {[24, 70, 116, 162].map((x) => (
      <RPoly key={x} points={[[x + 18, 32], [x + 42, 32], [x + 22, 68], [x - 2, 68]]} fill="#130f24" fillStyle="solid" stroke="none" seed={x} />
    ))}
    <circle cx={52} cy={18} r={13} fill="#ff9a4d" />
    <circle cx={188} cy={18} r={13} fill="#ff9a4d" />
  </svg>
);

const scroll = "Welcome to my home page!  ~  Best viewed with the sound on  ~  Sign the guestbook: grab a marker from the tray  ~  ";

export default function Page() {
  return (
    <World name="freelance">
      <main id="main" className="page page--detail">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <Turntable>
          <header className="tt-sign">
            <h1 className="tt-neon">{e.company}</h1>
            <p className="subhead">{e.summary}</p>
            <p className="caption">
              {e.positions[0].title} · {e.location} · {e.range}
            </p>
            <WorkLinks e={e} />
          </header>
        </Turntable>
        {/* A nod to the web these sites grew up on */}
        <div className="web boxed">
          <Frame w={1120} h={900} r={10} seed={8} sw={3.5} />
          <div className="web__bar" aria-hidden="true">
            <span>my_first_websites.html</span>
            <i>_</i>
            <i>□</i>
            <i>×</i>
          </div>
          <div className="web__marquee" aria-hidden="true">
            <p>
              {scroll}
              {scroll}
              {scroll}
              {scroll}
            </p>
          </div>
          <div className="web__page">
            <Story e={e} />
            <div className="web__side">
              <Roles e={e} />
            </div>
          </div>
          <div className="web__foot">
            <div className="web__sign">
              {barricade}
              <p className="note">under construction since middle school</p>
            </div>
            <ul className="web__badges" aria-label="What I built with">
              {["HTML", "CSS", "JavaScript", "PHP", "jQuery"].map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <p className="web__count note" aria-hidden="true">
              visitor number <b>y</b>
              <b>o</b>
              <b>u</b>
            </p>
          </div>
        </div>
        <Chapters slug={e.slug} title="Back to 2017" />
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
