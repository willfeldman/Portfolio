import { Chapters } from "@/components/Chapters";
import { RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { Back, ProjectFacts, ProjectLinks, ProjectPager, ProjectTitle, Story } from "@/components/pieces";
import { World } from "@/components/World";
import { Hills } from "@/components/worlds/Runflat";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";
import "@/components/worlds/runflat.css";

export const metadata = projectMeta("runflat");
const p = project("runflat");

// Two landmarks in marker, behind the elevation profile.
function Manhattan() {
  return (
    <g>
      <REllipse cx={392} cy={48} w={68} h={68} fill="var(--yellow-fill)" fillStyle="solid" stroke="var(--orange)" sw={2.5} seed={3} />
      <g stroke="var(--ink)" strokeWidth={2.5} fill="none" strokeLinecap="round">
        <path d="M217 50q9 -3 14 6q5 -10 15 -9M252 34q8 -3 12 5q5 -9 13 -8" />
      </g>
      <g opacity={0.62}>
        {[38, 71, 29, 59, 35, 21, 48, 28, 52, 21, 33, 24, 61, 25].map((height, i) => (
          <RRect key={i} x={20 + 37 * i} y={113 - height} w={36} h={height} fill="var(--blue-fill)" fillStyle="solid" stroke="var(--blue)" seed={i + 1} sw={1.4} />
        ))}
      </g>
      <RPoly points={[[113, 114], [112, 60], [120, 59], [120, 41], [131, 40], [136, 19], [142, 40], [152, 40], [152, 62], [161, 63], [160, 113]]} fill="var(--paper)" fillStyle="solid" seed={4} sw={2.6} />
      <RLine x1={136} y1={18} x2={136} y2={3} sw={3} />
      {[126, 136, 146].map((x) => <RLine key={x} x1={x} y1={63} x2={x} y2={104} stroke="var(--blue)" sw={3} seed={x} />)}
      <g transform="rotate(-5 70 85)">
        <RRect x={28} y={56} w={72} h={46} r={4} fill="var(--yellow-fill)" fillStyle="solid" sw={3} />
        <text x="64" y="86" fontSize="22" textAnchor="middle">NYC</text>
      </g>
      {[439, 462, 485, 508].map((x) => <RRect key={x} x={x} y={68} w={10} h={37} stroke="var(--ink)" fill="var(--paper)" fillStyle="solid" sw={2.6} seed={x} />)}
      <RRect x={429} y={104} w={98} h={9} fill="var(--paper)" fillStyle="solid" sw={3} />
      <RPoly points={[[425, 68], [478, 38], [530, 68]]} fill="var(--orange-fill)" fillStyle="solid" sw={3} />
      <RCurve points={[[10, 113], [187, 115], [347, 112], [547, 114]]} seed={11} sw={2.8} />
    </g>
  );
}

export default function Page() {
  return (
    <World name="runflat">
      <main id="main" className="page page--detail rf">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <div className="rf-hero">
          <header>
            <ProjectTitle p={p} underline="var(--teal)" />
            <ProjectLinks p={p} />
          </header>
          <Hills planner={p.links![1].href}>
            <Manhattan />
          </Hills>
        </div>
        <div className="rf-about">
          <Story e={p} title="How much farther is the flat way?" />
          <ProjectFacts p={p} fill="var(--teal-fill)" />
        </div>
        <Chapters slug={p.slug} title="From a loop to a library" />
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
