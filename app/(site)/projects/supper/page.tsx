import { Chapters } from "@/components/Chapters";
import { RCurve, RLine, RPoly } from "@/components/ink/Rough";
import { World } from "@/components/World";
import { SupperToy } from "@/components/worlds/Supper";
import { Back, ProjectLinks, ProjectPager, ProjectTitle, Story } from "@/components/pieces";
import { project, projectMeta } from "@/lib/pages";
import { ProjectLd } from "@/lib/structured-data";
import type { Pt } from "@/lib/rough";

export const metadata = projectMeta("supper");
const p = project("supper");
const zigzag = Array.from({ length: 35 }, (_, i): Pt => [i * 10, i % 2 ? 2 : 12]);

export default function Page() {
  return (
    <World name="supper">
      <main id="main" className="page page--detail sp-page">
        <ProjectLd slug={p.slug} />
        <Back to="projects" />
        <div className="sp-kitchen">
          <header className="sp-title">
            <ProjectTitle p={p} underline="var(--green)" />
            <ProjectLinks p={p} />
          </header>
          <SupperToy>
            <div className="sp-stub">
              <dl>
                {p.facts!.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <svg className="sp-bars" viewBox="0 0 280 54" preserveAspectRatio="none" aria-hidden="true">
                {[4, 12, 17, 29, 34, 46, 55, 60, 72, 80, 86, 99, 104, 116, 122, 133, 143, 148, 160, 168, 174, 187, 192, 204, 212, 217, 230, 236, 247, 256, 262, 274].map((x, i) => (
                  <RLine key={x} x1={x} y1={3} x2={x} y2={51} seed={i} sw={[2, 4, 2, 6, 3][i % 5]} rough={0.4} />
                ))}
              </svg>
              <p>Thank you. Eat something.</p>
              <svg className="sp-tear sp-tear--end" viewBox="0 0 340 14" preserveAspectRatio="none" aria-hidden="true">
                <RPoly points={[...zigzag, [340, 16], [0, 16]]} fill="var(--paper)" fillStyle="solid" stroke="none" />
                <RPoly open points={zigzag} seed={8} sw={2.4} rough={0.7} />
              </svg>
            </div>
          </SupperToy>
          <svg className="svg sp-bag" viewBox="0 0 300 330" aria-hidden="true">
            <RCurve points={[[196, 150], [226, 40], [240, 10], [262, 6], [272, 24], [262, 60], [236, 160]]} fill="var(--orange-fill)" fillStyle="solid" seed={2} sw={3} />
            {[[232, 58], [226, 86], [220, 114]].map(([x, y]) => <RCurve key={x} points={[[x, y], [x + 14, y - 6], [x + 26, y + 2]]} seed={x} sw={2.4} stroke="var(--orange)" />)}
            {[[92, 150, 58, 34], [112, 150, 104, 16], [130, 150, 146, 38]].map(([a, b, c, d]) => <RLine key={a} x1={a} y1={b} x2={c} y2={d} stroke="var(--ink)" seed={a} sw={17} rough={0.4} />)}
            {[[92, 150, 58, 34], [112, 150, 104, 16], [130, 150, 146, 38]].map(([a, b, c, d]) => <RLine key={a} x1={a} y1={b} x2={c} y2={d} stroke="var(--green-fill)" seed={a} sw={11} rough={0.4} />)}
            {[[58, 36, 5], [104, 18, 6], [146, 40, 7]].map(([x, y, seed]) => <RCurve key={x} points={[[x, y], [x - 26, y - 4], [x - 22, y - 26], [x - 2, y - 34], [x + 20, y - 24], [x + 22, y - 2], [x, y]]} fill="var(--green)" gap={5} seed={seed} sw={2.6} />)}
            <RPoly points={[[172, 150], [168, 88], [192, 92], [196, 150]]} fill="var(--red-fill)" fillStyle="solid" seed={9} sw={2.8} />
            <RPoly points={[[238, 118], [268, 136], [274, 306], [240, 322]]} fill="var(--orange)" gap={9} angle={70} seed={3} sw={3} />
            <RPoly points={[[36, 128], [50, 120], [64, 130], [80, 120], [96, 130], [112, 119], [128, 129], [144, 119], [160, 128], [176, 118], [192, 127], [208, 117], [224, 126], [238, 118], [240, 322], [40, 324]]} fill="var(--orange-fill)" fillStyle="solid" seed={4} sw={3.4} />
            <text x="138" y="232" textAnchor="middle" fontSize="30" transform="rotate(-3 138 232)" style={{ fontWeight: 700 }}>groceries</text>
            <RCurve points={[[70, 246], [120, 241], [206, 238]]} stroke="var(--red)" seed={6} sw={3.4} />
          </svg>
          <div className="sp-about">
            <Story e={p} title="About the project" />
          </div>
        </div>
        <Chapters slug={p.slug} />
        <ProjectPager slug={p.slug} />
      </main>
    </World>
  );
}
