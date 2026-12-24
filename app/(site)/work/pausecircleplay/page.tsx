import { Chapters } from "@/components/Chapters";
import { Icon } from "@/components/Icon";
import { REllipse, RArrow, RCurve, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Back, Roles, Story, WorkLinks, WorkPager } from "@/components/pieces";
import { World } from "@/components/World";
import { Mantra, Press } from "@/components/worlds/Press";
import { work, workMeta } from "@/lib/pages";
import { WorkLd } from "@/lib/structured-data";

export const metadata = workMeta("pausecircleplay");
const e = work("pausecircleplay");
const news = e.press!;

const ink = (fill: string) => ({ fill, fillStyle: "solid", sw: 3.5 }) as const;
const logo = (x: number, y: number, k: number, color: string) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill={color}>
    <path d="M0 0H17V54H0ZM26 0H43V54H26ZM129 0L172 27L129 54Z" />
    <circle cx={86} cy={27} r={27} />
  </g>
);

const stops = [
  {
    text: "friends helped out on the first photo shoots",
    art: (
      <>
        <RRect x={18} y={44} w={150} h={92} r={14} {...ink("#ff4b3e")} seed={2} />
        <RPoly points={[[62, 44], [72, 22], [114, 22], [124, 44]]} {...ink("#ff4b3e")} seed={3} />
        <REllipse cx={93} cy={90} w={66} h={66} {...ink("#ffffff")} seed={4} />
        <REllipse cx={93} cy={90} w={36} h={36} {...ink("#121212")} seed={5} />
        <RRect x={136} y={56} w={20} h={12} {...ink("#ffffff")} seed={6} />
        <RLine x1={172} y1={26} x2={190} y2={8} sw={4} seed={2} />
        <RLine x1={182} y1={46} x2={206} y2={42} sw={4} seed={3} />
        <RLine x1={156} y1={18} x2={160} y2={0} sw={4} seed={4} />
      </>
    ),
  },
  {
    text: "word spread around my high school",
    art: (
      <>
        <RPoly points={[[14, 18], [120, 12], [124, 74], [62, 78], [40, 102], [42, 78], [16, 76]]} {...ink("#ffffff")} seed={2} />
        {logo(32, 32, 0.42, "#121212")}
        <RPoly points={[[100, 62], [202, 56], [206, 116], [176, 120], [182, 142], [154, 120], [102, 122]]} {...ink("#ffd43b")} seed={5} />
        {logo(118, 76, 0.42, "#121212")}
      </>
    ),
  },
  {
    text: "a vinyl cutter so I could add sweatshirts and crewnecks",
    art: (
      <>
        <RPoly points={[[50, 70], [170, 70], [184, 142], [36, 142]]} {...ink("#2f7bff")} seed={4} />
        {logo(66, 86, 0.52, "#ffffff")}
        <RRect x={10} y={34} w={200} h={40} r={12} {...ink("#d9dcdf")} seed={3} />
        <RRect x={118} y={22} w={34} h={60} r={5} {...ink("#ffffff")} seed={7} />
        <RLine x1={135} y1={82} x2={135} y2={96} sw={4} seed={8} />
        <REllipse cx={32} cy={54} w={13} h={13} {...ink("#69db7c")} seed={6} />
        <RLine x1={52} y1={54} x2={104} y2={54} stroke="#121212" sw={3} seed={9} />
      </>
    ),
  },
  {
    text: "a spot on the local news in Columbus",
    art: (
      <>
        <RCurve points={[[70, 4], [88, 24], [100, 40]]} sw={4} seed={2} />
        <RCurve points={[[146, 0], [122, 22], [108, 40]]} sw={4} seed={3} />
        <RRect x={18} y={38} w={176} h={108} r={16} {...ink("#efe3cc")} seed={4} />
        <RRect x={32} y={50} w={122} h={82} r={12} {...ink("#121212")} seed={5} />
        {logo(52, 64, 0.48, "#ffffff")}
        <RRect x={38} y={106} w={110} h={18} fill="#ff4b3e" fillStyle="solid" stroke="none" />
        <REllipse cx={174} cy={66} w={16} h={16} {...ink("#ffffff")} seed={7} />
        <REllipse cx={174} cy={92} w={16} h={16} {...ink("#ffffff")} seed={8} />
      </>
    ),
  },
];

export default function Page() {
  return (
    <World name="pausecircleplay">
      <main id="main" className="page page--detail pcp">
        <WorkLd slug={e.slug} />
        <Back to="work" />
        <Mantra>
          <h1 className="pcp-name">
            <span>pause</span>
            <span>circle</span>
            <span>play</span>
          </h1>
          <ul className="pcp-notes">
            <li className="note">to take a deep breath</li>
            <li className="note">to reflect</li>
            <li className="note">to live your best life</li>
          </ul>
        </Mantra>
        <div className="pcp-intro">
          <div>
            <p className="subhead">{e.summary}</p>
            <p className="caption">
              {e.positions[0].title} · {e.location} · {e.range}
            </p>
          </div>
          <WorkLinks e={e} />
        </div>
        <Press />
        <section className="pcp-money" aria-labelledby="money-title">
          <svg className="pcp-climb" viewBox="0 0 1120 600" preserveAspectRatio="none" aria-hidden="true">
            <RArrow points={[[70, 440], [130, 372], [330, 356], [560, 342], [800, 322], [980, 300], [1062, 226]]} sw={5} head={30} seed={7} rough={1.6} />
          </svg>
          <h2 id="money-title">
            <span>$30</span> <span>to</span> <span>$7,000</span>
          </h2>
          <ol className="pcp-stops">
            {stops.map((s) => (
              <li key={s.text}>
                <svg className="svg" viewBox="0 0 220 150" aria-hidden="true">
                  {s.art}
                </svg>
                <p className="note">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="note pcp-tenth">
            <svg className="svg" viewBox="0 0 110 110" aria-hidden="true">
              <path d="M52 58L52 8A50 50 0 1 0 81.4 17.5Z" fill="#ffffff" />
              <path d="M62 48L62 -2A50 50 0 0 1 91.4 7.5Z" fill="#ff4b3e" />
            </svg>
            charities got 10% of it
          </p>
        </section>
        <section className="pcp-news" aria-labelledby="news-title">
          <div className="pcp-tv">
            <svg className="svg" viewBox="0 0 640 470" aria-hidden="true">
              <RCurve points={[[210, 8], [262, 60], [300, 98]]} sw={5} seed={2} />
              <RCurve points={[[440, 0], [380, 54], [336, 98]]} sw={5} seed={3} />
              <RRect x={96} y={420} w={40} h={40} {...ink("#8a6f4d")} seed={8} />
              <RRect x={504} y={420} w={40} h={40} {...ink("#8a6f4d")} seed={9} />
              <RRect x={16} y={96} w={608} h={336} r={34} {...ink("#efe3cc")} seed={4} />
              <RRect x={44} y={122} w={458} h={284} r={24} {...ink("#121212")} seed={5} />
              <REllipse cx={562} cy={178} w={58} h={58} {...ink("#ffffff")} stroke="#121212" seed={6} />
              <REllipse cx={562} cy={258} w={58} h={58} {...ink("#ffffff")} stroke="#121212" seed={7} />
              <RLine x1={562} y1={178} x2={576} y2={160} stroke="#121212" sw={5} seed={2} />
              <RLine x1={562} y1={258} x2={544} y2={246} stroke="#121212" sw={5} seed={3} />
              {[326, 344, 362].map((y) => (
                <RLine key={y} x1={536} y1={y} x2={590} y2={y} stroke="#121212" sw={4} seed={y} />
              ))}
            </svg>
            <blockquote cite={news.href}>
              <p>“{news.quote}”</p>
              <footer>
                Me, on {news.outlet}, {news.date}
              </footer>
            </blockquote>
          </div>
          <div className="pcp-news__text">
            <h2 id="news-title" className="display-lg">
              On the local news
            </h2>
            <p className="subhead">{news.outlet} in Columbus ran a story about the clothing business in my basement.</p>
            <a className="gr-btn gr-btn--primary gr-btn--lg" href={news.href}>
              <span>See the {news.outlet} story</span>
              <Icon name="arrowUpRight" size={16} />
            </a>
          </div>
        </section>
        <div className="split">
          <Story e={e} />
          <Roles e={e} />
        </div>
        <Chapters slug={e.slug} title="One screen, by hand" />
        <WorkPager slug={e.slug} />
      </main>
    </World>
  );
}
