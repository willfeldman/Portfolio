"use client";

import { useEffect, useRef, useState } from "react";
import { Frame, RCurve, REllipse, RLine, RRect } from "../ink/Rough";
import "./blueport.css";

const yellow = "var(--yellow)";

// A dimension line around some words, drawn in yellow pencil.
export function Dim({ children }: { children?: React.ReactNode }) {
  const arm = (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <RLine x1={0} y1={10} x2={100} y2={10} seed={3} stroke={yellow} />
    </svg>
  );
  const head = (
    <svg className="bp-dim__head" viewBox="0 0 14 20" aria-hidden="true">
      <path d="M1 0.5V19.5M13 3.5L2 10L13 16.5" fill="none" stroke={yellow} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
  return (
    <div className="bp-dim">
      {head}
      {arm}
      {children && <span>{children}</span>}
      {children && arm}
      {head}
    </div>
  );
}

const Couch = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <RRect x={10} y={28} w={80} h={34} r={9} fill="var(--board)" fillStyle="solid" seed={1} />
    <RRect x={10} y={28} w={80} h={34} r={9} fill="#ffffff30" gap={6} seed={1} />
    <RRect x={0} y={42} w={18} h={36} r={8} fill="var(--board)" fillStyle="solid" seed={2} />
    <RRect x={82} y={42} w={18} h={36} r={8} fill="var(--board)" fillStyle="solid" seed={3} />
    <RRect x={18} y={56} w={64} h={18} r={6} fill="var(--board)" fillStyle="solid" seed={4} />
    <path d="M9 79v9M91 79v9" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
  </g>
);

// Someone pushes a sofa along the seconds. When their page finally answers, they sit down on it.
function Mover({ sitting }: { sitting: boolean }) {
  return (
    <svg className="bp-mover" viewBox="0 0 170 96" aria-hidden="true">
      <Couch x={68} />
      {sitting ? (
        <g>
          <RCurve points={[[118, 38], [116, 52], [118, 62], [104, 64], [100, 88]]} stroke={yellow} sw={4} seed={5} />
          <RCurve points={[[118, 62], [132, 64], [138, 88]]} stroke={yellow} sw={4} seed={6} />
          <RCurve points={[[117, 42], [102, 36], [94, 24]]} stroke={yellow} sw={3} seed={7} />
          <RCurve points={[[117, 42], [134, 36], [142, 24]]} stroke={yellow} sw={3} seed={8} />
          <REllipse cx={118} cy={23} w={23} h={24} stroke={yellow} fill="var(--board)" fillStyle="solid" sw={3} seed={9} />
          <path d="M113 21v2M122 21v2M112 28q6 5 11 0" stroke={yellow} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        </g>
      ) : (
        <g>
          <g className="bp-leg"><RCurve points={[[26, 58], [22, 74], [8, 88]]} stroke={yellow} sw={4} seed={5} /></g>
          <g className="bp-leg bp-leg--b"><RCurve points={[[26, 58], [36, 72], [32, 89]]} stroke={yellow} sw={4} seed={6} /></g>
          <RCurve points={[[26, 58], [34, 46], [44, 36]]} stroke={yellow} sw={4} seed={7} />
          <RCurve points={[[42, 38], [54, 46], [68, 50]]} stroke={yellow} sw={3} seed={8} />
          <RCurve points={[[42, 40], [52, 54], [68, 58]]} stroke={yellow} sw={3} seed={10} />
          <REllipse cx={52} cy={24} w={23} h={24} stroke={yellow} fill="var(--board)" fillStyle="solid" sw={3} seed={9} />
          <path d="M53 21v2M60 21v2M54 30h5" stroke={yellow} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

type Mark = { x: number; y: number };
type Props = { before: number; after: number; results: number; drop: number; goods: { name: string; art: React.ReactNode }[] };

// Two copies of the same search page, blocked for as long as the real ones were. Clicks on a
// blocked page do what they do in a browser: nothing at first, then all of them at once.
export function Race({ before, after, results, drop, goods }: Props) {
  const lanes = [{ name: "Before", end: before }, { name: "After", end: after }];
  const [phase, setPhase] = useState<"still" | "running" | "done">("still");
  const [ready, setReady] = useState([true, true]);
  const [marks, setMarks] = useState<Mark[][]>([[], []]);
  const [saved, setSaved] = useState<string[]>([]);
  const waiting = useRef<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const clocks = useRef<(HTMLElement | null)[]>([]);
  const clicks = marks[0].length + marks[1].length;

  useEffect(() => {
    if (phase !== "running") return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const answered = [false, false];
    let id = 0;
    const tick = () => {
      const t = Math.min((performance.now() - start) / 1000, before);
      root.current?.style.setProperty("--t", String(calm && t < before ? Math.floor(t) : t));
      [before, after].forEach((end, i) => {
        const clock = clocks.current[i];
        if (clock) clock.textContent = t < end ? t.toFixed(1) : String(end);
        if (t < end || answered[i]) return;
        answered[i] = true;
        setReady((r) => r.map((v, k) => v || k === i));
        setSaved((s) => [...s, ...waiting.current.filter((w) => w.startsWith(`${i}-`))]);
      });
      if (t < before) id = requestAnimationFrame(tick);
      else setPhase("done");
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [phase, before, after]);

  const go = () => {
    waiting.current = [];
    setSaved([]);
    setMarks([[], []]);
    setReady([false, false]);
    setPhase("running");
  };

  const press = (lane: number) => (ev: React.MouseEvent<HTMLElement>) => {
    const item = (ev.target as Element).closest<HTMLElement>("[data-item]");
    const id = item && `${lane}-${item.dataset.item}`;
    if (ready[lane]) return id && setSaved((s) => (s.includes(id) ? s.filter((v) => v !== id) : [...s, id]));
    if (id) waiting.current.push(id);
    const page = ev.currentTarget.getBoundingClientRect();
    const from = (ev.detail ? ev.currentTarget : (item ?? ev.currentTarget)).getBoundingClientRect();
    const mark = ev.detail ? { x: ev.clientX - page.x, y: ev.clientY - page.y } : { x: from.x - page.x + from.width / 2, y: from.y - page.y + from.height / 2 };
    setMarks((m) => m.map((list, i) => (i === lane ? [...list, mark] : list)));
  };

  const said =
    phase === "running" ? (ready[1] ? "The after page responds. The before page is still stuck." : "They look ready. Try clicking something.")
    : phase === "still" ? "Press go, then see if you can save the lamp."
    : clicks ? `You clicked ${clicks} ${clicks === 1 ? "time" : "times"} while a page ignored you. Then every click landed at once.`
    : "Go again. Try clicking a page while it’s stuck.";

  return (
    <div ref={root} className={`bp-toy is-${phase}`} style={{ "--t": before, "--longest": before } as React.CSSProperties}>
      <div className="bp-pages">
        {lanes.map((lane, i) => (
          <div key={lane.name} className={`bp-page boxed ${ready[i] ? "is-ready" : "is-stuck"}`} onClick={press(i)}>
            <Frame w={600} h={440} r={12} seed={60 + i} sw={3} fill="#0f3466" fillStyle="solid" />
            <div className="bp-bar">
              <i /><i /><i />
              <h3>{lane.name}</h3>
              <output aria-hidden="true">
                <b ref={(el) => { clocks.current[i] = el; }}>{lane.end}</b> s
              </output>
            </div>
            <p className="bp-query">
              <span>furniture</span>
              {results} results
            </p>
            <ul>
              {goods.map((g, k) => {
                const on = saved.includes(`${i}-${k}`);
                return (
                  <li key={g.name}>
                    <button type="button" data-item={k} aria-pressed={on} aria-label={`Save the ${g.name} on the ${lane.name.toLowerCase()} page`}>
                      {g.art}
                      <svg className="bp-heart" viewBox="0 0 24 22" aria-hidden="true">
                        <path d="M12 20C5 15 2 11 2 7a5 5 0 0 1 10-1.5a5 5 0 0 1 10 1.5c0 4-3 8-10 13z" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>
            {marks[i].map((m, k) => (
              <svg key={k} className="bp-mark" style={{ left: m.x, top: m.y }} viewBox="-20 -20 40 40" aria-hidden="true">
                <path d="M-6 -6L6 6M6 -6L-6 6M0 -11v-7M0 11v7M-11 0h-7M11 0h7" />
              </svg>
            ))}
          </div>
        ))}
      </div>

      <div className="bp-go">
        <button type="button" className="bp-go__btn boxed" onClick={go}>
          <Frame w={200} h={84} r={16} seed={70} stroke={yellow} sw={3.5} fill="#ffd43b66" gap={7} />
          {phase === "still" ? "Go" : phase === "running" ? "Start over" : "Go again"}
        </button>
        <p className="note" role="status">{said}</p>
      </div>

      <div className="bp-strip">
        <div className="bp-lanes">
          {lanes.map((lane, i) => (
            <div key={lane.name} className={`bp-lane ${ready[i] ? "is-ready" : ""}`} style={{ "--end": lane.end } as React.CSSProperties}>
              <span className="bp-lane__name">{lane.name}</span>
              <div className="bp-road">
                <Mover sitting={ready[i]} />
                <div className="bp-measure">
                  <Dim>{lane.end} s</Dim>
                </div>
              </div>
            </div>
          ))}
          <ol className="bp-seconds" aria-hidden="true">
            {Array.from({ length: Math.ceil(before) }, (_, s) => (
              <li key={s} style={{ left: `${(s / before) * 100}%` }}>{s}</li>
            ))}
          </ol>
        </div>
        <p className="bp-drop">
          <b>{drop}%</b> less time stuck, on a page with {results} results
        </p>
      </div>
      <p className="caption">Both times are real. You wait the full time for each. I made up the store and furniture.</p>
    </div>
  );
}
