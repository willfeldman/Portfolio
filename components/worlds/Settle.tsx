"use client";

import { useRef, useState } from "react";
import { useDrag } from "@/lib/use-drag";
import "./settle.css";

export type Sign = { tick: string; when: string; title: string; means: string; next: string };

// The horizon is one drawing shown twice: pale to the naked eye, and in full color through the
// telescope. `--st-t` runs from 0 (a year out) to 1 (RFP day), and settle.css places the lens,
// the tube and the beam from it.
export function Lookout({ signs, horizon, lookout, notes }: { signs: Sign[]; horizon: React.ReactNode; lookout: React.ReactNode; notes: React.ReactNode }) {
  const last = signs.length - 1;
  const [t, setT] = useState(0);
  const [state, setState] = useState<"intro" | "still" | "held">("intro");
  const from = useRef(0);
  const now = Math.round(t * last);

  const go = (v: number) => {
    setT(Math.min(1, Math.max(0, Math.round(v * last) / last)));
    setState("still");
  };
  const reach = (e: React.PointerEvent) => Math.max(360, (e.currentTarget as HTMLElement).clientWidth * 0.79);
  const drag = useDrag({
    onStart: () => (from.current = t),
    onMove: ({ dx, event }) => {
      setT(Math.min(1, Math.max(0, from.current + dx / reach(event))));
      setState("held");
    },
    onEnd: ({ moved, vx, event }) => moved && go(t + (vx * 120) / reach(event)),
  });
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -last, End: last }[e.key];
    if (!step) return;
    e.preventDefault();
    go((now + step) / last);
  };

  return (
    <div className="st-stage">
      <div className={`st-scene is-${state}`} style={{ "--st-t": t } as React.CSSProperties}>
        <div className="st-reach" {...drag}>
          <div className="st-world" aria-hidden="true">
            {horizon}
          </div>
          <div className="st-beam" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path className="st-beam__light" d="M0 47L100 0V100L0 53Z" />
              <path className="st-beam__edge" d="M0 47L100 0M0 53L100 100" />
            </svg>
          </div>
          {notes}
          <div className="st-lens" role="slider" tabIndex={0} aria-label="Telescope" aria-valuemin={0} aria-valuemax={last} aria-valuenow={now} aria-valuetext={`${signs[now].when}. ${signs[now].title}`} onKeyDown={onKeyDown}>
            <div className="st-glass">
              <svg viewBox="0 0 1600 340" aria-hidden="true">
                <use href="#st-far" />
                <use href="#st-parade" />
              </svg>
            </div>
            <svg className="st-rim" viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r="95" />
              <circle cx="100" cy="100" r="100" />
              <circle cx="99.5" cy="100.5" r="90" />
              <path d="M34 66C42 48 54 37 70 31M80 27l5-1.5" />
            </svg>
          </div>
        </div>
        <div className="st-ticks">
          {signs.map((s, i) => (
            <button key={s.tick} type="button" style={{ "--i": i } as React.CSSProperties} aria-pressed={i === now} onClick={() => go(i / last)}>
              {s.tick}
            </button>
          ))}
        </div>
        {lookout}
      </div>
      <ol className="st-signs">
        {signs.map((s, i) => (
          <li key={s.when} className={i === now ? "is-now" : undefined}>
            <div>
              <p className="st-when">{s.when}</p>
              <h3 className="title">{s.title}</h3>
              <p>{s.means}</p>
            </div>
            <div>
              <p className="st-when">What to do next</p>
              <p>{s.next}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="st-steps">
        <button className="gr-btn gr-btn--outline" type="button" disabled={now === 0} onClick={() => go((now - 1) / last)}>
          Look earlier
        </button>
        <button className="gr-btn gr-btn--outline" type="button" disabled={now === last} onClick={() => go((now + 1) / last)}>
          Look later
        </button>
      </div>
    </div>
  );
}
