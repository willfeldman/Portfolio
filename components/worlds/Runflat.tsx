"use client";

import { useState, type ReactNode } from "react";

// Runflat’s bundled New York map. Sampled every 2% of the route, in feet.
// Climb and maximum grade come from the full profile, before downsampling.
const stops = "#s=40.758,-73.9855~Times%20Square%7C40.7794,-73.9631~The%20Met";
const routes = [
  {
    name: "Direct", miles: 2.07, climb: 114, grade: 9,
    feet: [48,48,49,50,52,55,56,58,59,65,69,71,74,78,79,80,80,76,69,59,55,53,51,62,63,63,73,73,72,70,69,70,73,75,71,70,73,55,52,52,58,66,68,61,68,72,75,78,83,87,88],
  },
  {
    name: "Balanced", miles: 2.07, climb: 91, grade: 8,
    feet: [48,48,49,50,52,55,56,58,59,65,69,71,74,78,79,80,80,76,69,59,55,53,51,62,63,63,71,71,72,69,72,74,75,77,78,78,76,74,70,62,61,60,62,68,70,72,75,78,83,87,88],
  },
  {
    name: "Flattest", miles: 2.22, climb: 79, grade: 4,
    feet: [48,48,49,50,52,54,56,57,58,60,62,63,63,64,63,59,58,57,57,55,53,52,50,50,50,50,49,49,50,50,52,58,61,64,71,79,86,80,74,68,62,61,62,67,71,71,75,78,82,87,88],
  },
];
const x = (i: number) => 20 + 10.4 * i;
const y = (feet: number) => 272 - 2.75 * (feet - 45);

export function Hills({ planner, children }: { planner: string; children: ReactNode }) {
  const [route, select] = useState(routes[2]);
  const [step, move] = useState(16);
  const elevation = route.feet[step];
  const distance = (route.miles * step / (route.feet.length - 1)).toFixed(2);
  const line = route.feet.map((v, i) => [x(i), y(v)].join(",")).join(" ");
  return (
    <section className="rf-hills" aria-labelledby="rf-title">
      <h2 className="title" id="rf-title">Times Square to The Met</h2>
      <div className="rf-choices" role="group" aria-label="Compare routes">
        {routes.map((r) => (
          <button key={r.name} type="button" aria-pressed={r === route} onClick={() => select(r)}>{r.name}</button>
        ))}
      </div>
      <div className="rf-terrain">
        <svg viewBox="0 0 560 290" aria-hidden="true" className="svg">
          {children}
          {[50, 70, 90].map((h) => (
            <line key={h} x1="20" x2="540" y1={y(h)} y2={y(h)} stroke="var(--border-strong)" strokeDasharray="3 6" />
          ))}
          <polygon points={`20,286 ${line} 540,286`} fill="var(--teal-fill)" />
          <polyline points={line} fill="none" stroke="var(--teal)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          <line x1={x(step)} y1={y(elevation)} x2={x(step)} y2="286" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 5" />
          <g transform={`translate(${x(step)} ${y(elevation)})`} stroke="var(--ink)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="0" cy="0" r="8" fill="var(--orange-fill)" strokeWidth="3" />
            <path d="M-16 -16l10 -1 11 -17 -11 -1 -6 6M-1 -22l10 3 4 7M5 -34l6 8 7 -4" fill="none" />
            <circle cx="9" cy="-44" r="5" fill="var(--orange-fill)" strokeWidth="3" />
          </g>
        </svg>
        <input type="range" min="0" max={route.feet.length - 1} value={step}
          aria-label="Move the runner along the elevation profile"
          aria-valuetext={`${distance} miles, elevation ${elevation} feet`}
          onChange={(event) => move(event.currentTarget.valueAsNumber)} />
      </div>
      <div className="rf-scrub">
        <span className="note">Drag the runner</span>
        <span>{distance} mi · {elevation} ft elevation</span>
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>Distance</dt><dd>{route.miles} mi</dd></div>
        <div><dt>Climbing</dt><dd>{route.climb} ft</dd></div>
        <div><dt>Steepest</dt><dd>{route.grade}%</dd></div>
      </dl>
      <a href={planner + stops}>Open this route on the map ↗</a>
    </section>
  );
}
