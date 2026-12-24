"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Pt } from "@/lib/rough";
import { useDrag } from "@/lib/use-drag";
import { trail } from "./trail";

export type Stop = { slug: string; company: string; range: string; year: string; titles: string[]; summary: string; doodle: React.ReactNode };

const last = trail.length - 1;

// The point at t stops along the trail, on the same Catmull–Rom line that rough.curve draws.
function at(t: number): Pt {
  const i = Math.min(last - 1, Math.max(0, Math.floor(t))), f = t - i;
  const a = trail[i - 1] ?? trail[i], b = trail[i], c = trail[i + 1], e = trail[i + 2] ?? c;
  return [0, 1].map((k) => {
    const c1 = b[k] + (c[k] - a[k]) / 6, c2 = c[k] - (e[k] - b[k]) / 6, g = 1 - f;
    return g * g * g * b[k] + 3 * g * g * f * c1 + 3 * g * f * f * c2 + f * f * f * c[k];
  }) as Pt;
}

const walked = (t: number) => {
  const steps = Math.max(1, Math.round(t * 14));
  return Array.from({ length: steps + 1 }, (_, i) => at((t * i) / steps).map((v) => v.toFixed(2)).join(" ")).join("L");
};

export function Climb({ stops, children }: { stops: Stop[]; children: React.ReactNode }) {
  const [t, setT] = useState(last);
  const [goal, setGoal] = useState<number | null>(null);
  const [left, setLeft] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const now = useRef(t);
  const here = Math.round(goal ?? t);
  const [x, y] = at(t);

  useEffect(() => {
    if (goal === null) return;
    const from = now.current, start = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const time = still ? 1 : 260 + 420 * Math.sqrt(Math.abs(goal - from));
    let raf = requestAnimationFrame(function step(ms) {
      const k = Math.min(1, Math.max(0, (ms - start) / time)), ease = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      now.current = from + (goal - from) * ease;
      setT(now.current);
      if (k < 1) raf = requestAnimationFrame(step);
      else setGoal(null);
    });
    return () => cancelAnimationFrame(raf);
  }, [goal]);

  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, to));
    setLeft(next < now.current);
    setGoal(next);
  };

  const drag = useDrag({
    threshold: 2,
    onStart: (e) => e.currentTarget.setPointerCapture(e.pointerId),
    onMove: ({ x: px, y: py }) => {
      const r = box.current!.getBoundingClientRect();
      let best = 0, near = Infinity;
      for (let s = 0; s <= last; s += 0.05) {
        const [a, b] = at(s), d = Math.hypot(a * r.width * 0.01 + r.left - px, b * r.height * 0.01 + r.top - 30 - py);
        if (d < near) [near, best] = [d, s];
      }
      setGoal(null);
      if (Math.abs(best - now.current) > 0.02) setLeft(best < now.current);
      now.current = best;
      setT(best);
    },
    onEnd: ({ moved }) => moved && go(Math.round(now.current)),
  });

  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: here + 1, ArrowUp: here + 1, ArrowLeft: here - 1, ArrowDown: here - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };

  return (
    <div className="ab-climb">
      <div className="ab-climb__scene" ref={box}>
        {children}
        <svg className="ab-climb__walked" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M${walked(t)}`} />
        </svg>
        <ol>
          {stops.map((s, i) => (
            <li key={s.slug} className={`${i % 2 || i === last ? "is-up" : "is-down"} ${i === here ? "is-here" : ""} ${i <= t + 0.02 ? "is-past" : ""}`} style={{ "--x": `${trail[i][0]}%`, "--y": `${trail[i][1]}%` } as React.CSSProperties}>
              <button className="ab-stop" type="button" aria-label={`${s.company}, ${s.range}`} aria-current={i === here ? "step" : undefined} onClick={() => go(i)}>
                {s.doodle}
                <span className="ab-stop__label">
                  <b>{s.company.replace(/:.*| University|N\. | & Sons/g, "")}</b>
                  {s.year}
                </span>
              </button>
              <div className="ab-card">
                <p className="ab-when">{s.range}</p>
                <h3>{s.company}</h3>
                <p className="ab-card__titles">{s.titles.join(" → ")}</p>
                <p>{s.summary}</p>
                <div className="row-wrap">
                  <button className="gr-btn gr-btn--outline" type="button" disabled={i === 0} onClick={() => go(i - 1)}>
                    <span>← Earlier</span>
                  </button>
                  <button className="gr-btn gr-btn--outline" type="button" disabled={i === last} onClick={() => go(i + 1)}>
                    <span>Later →</span>
                  </button>
                  <Link className="gr-btn gr-btn--ghost" href={`/work/${s.slug}`} aria-label={`More about ${s.company}`}>
                    <span>Whole story</span>
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div
          className={`ab-walker ${goal !== null ? "is-walking" : ""} ${left ? "is-left" : ""}`}
          style={{ left: `${x}%`, top: `${y}%` }}
          role="slider"
          tabIndex={0}
          aria-label="Walk along my career"
          aria-valuemin={1}
          aria-valuemax={stops.length}
          aria-valuenow={here + 1}
          aria-valuetext={`${stops[here].company}, ${stops[here].range}`}
          onKeyDown={onKeyDown}
          {...drag}
        >
          <svg viewBox="0 -50 60 106" aria-hidden="true" fill="none" stroke="#1e1e1e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path className="ab-walker__leg" d="M26 30L22 52L31 53" />
            <path className="ab-walker__leg" d="M35 30L38 52L47 53" />
            <path d="M9 -34Q8 -46 20 -46L41 -45Q52 -45 51 -34Q50 -26 41 -26L18 -25Q9 -25 9 -34Z" fill="#ffd43b" />
            <path d="M19 -46L18 -25M41 -45L42 -26" />
            <path d="M12 -12Q13 -27 30 -27Q47 -27 49 -12L51 24Q51 34 41 34L19 35Q9 35 9 25Z" fill="#1f8a9b" />
            <path d="M11 -8Q30 8 49 -9L48 -14Q45 -27 30 -27Q14 -27 12 -13Z" fill="#e03131" />
            <path d="M18 13Q30 9 42 12L43 26Q30 30 18 27Z" fill="#5bc0cc" />
            <path d="M30 -3L30 5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
