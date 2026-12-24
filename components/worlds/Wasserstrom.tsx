"use client";

import { useEffect, useRef, useState } from "react";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import { Frame, REllipse, RLine, RPoly, RRect } from "../ink/Rough";
import "./wasserstrom.css";

// `from` is how far the part floats from its place, and `aside` where it waits once the clock is
// running, if the half-built table would cover it. `needs` are the parts it is built on.
// Parts are listed back to front, the order they are drawn in.
export type Part = { name: string; from: [number, number]; aside?: [number, number]; needs: number[]; why?: string; art: React.ReactNode; balloon: React.ReactNode };

const clock = (t: number) => (t < 60 ? `${t.toFixed(1)} s` : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`);
const order = [0, 2, 1, 4, 3, 5, 6]; // the numbers on the balloons, as positions in `parts`

function Piece({ part, at: [fx, fy], placed, onPlace }: { part: Part; at: [number, number]; placed: boolean; onPlace: () => boolean }) {
  const g = useRef<SVGGElement>(null);
  const shift = (x: number, y: number) => g.current?.style.setProperty("transform", `translate(${x}px, ${y}px)`);
  const scale = () => 790 / g.current!.ownerSVGElement!.getBoundingClientRect().width; // drawing units per pixel
  const drag = useDrag({
    onStart: (e) => e.currentTarget.setPointerCapture(e.pointerId),
    onMove: ({ dx, dy }) => {
      if (placed) return;
      const k = scale();
      g.current!.classList.add("is-held");
      shift(fx + dx * k, fy + dy * k);
    },
    onEnd: ({ dx, dy, moved }) => {
      g.current!.classList.remove("is-held");
      if (placed) return;
      const k = scale();
      const home = !moved || Math.hypot(fx + dx * k, fy + dy * k) < 80;
      if (!(home && onPlace())) shift(fx, fy);
    },
  });
  return (
    <g ref={g} className={`ws-part ${placed ? "is-placed" : ""}`} style={{ transform: placed ? "translate(0px, 0px)" : `translate(${fx}px, ${fy}px)` }} {...drag}>
      {part.art}
      {part.balloon}
    </g>
  );
}

function Stopwatch({ hand }: { hand: React.Ref<SVGGElement> }) {
  return (
    <svg className="svg ws-watch" viewBox="0 0 160 190" aria-hidden="true">
      <RRect x={68} y={4} w={24} h={18} r={4} fill="var(--red-fill)" fillStyle="solid" seed={1} sw={3} />
      <RLine x1={80} y1={22} x2={80} y2={34} sw={8} seed={2} />
      <RLine x1={128} y1={44} x2={138} y2={34} sw={8} seed={3} />
      <REllipse cx={80} cy={106} w={146} h={146} fill="var(--ws-steel)" fillStyle="solid" seed={4} sw={3.5} />
      <REllipse cx={80} cy={106} w={118} h={118} fill="#ffffff" fillStyle="solid" seed={5} sw={2.5} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M80 ${i % 3 ? 54 : 52}V${i % 3 ? 60 : 66}`} transform={`rotate(${i * 30} 80 106)`} stroke="#1e1e1e" strokeWidth={i % 3 ? 2 : 4} strokeLinecap="round" />
      ))}
      <g ref={hand} style={{ transformOrigin: "80px 106px" }}>
        <RPoly points={[[80, 58], [84, 108], [82, 122], [78, 122], [76, 108]]} stroke="#e03131" fill="#e03131" fillStyle="solid" seed={6} />
      </g>
      <circle cx={80} cy={106} r={6} fill="#1e1e1e" />
    </svg>
  );
}

export function TimeStudy({ parts, axes, hours }: { parts: Part[]; axes: React.ReactNode; hours: number }) {
  const [splits, setSplits] = useState<(number | null)[]>(() => parts.map(() => null));
  const [phase, setPhase] = useState<"still" | "running" | "done">("still");
  const [total, setTotal] = useState(0);
  const [best, setBest] = useState(0);
  const [said, setSaid] = useState("Start the watch, then drag or press each part into place.");
  const start = useRef(0);
  const hand = useRef<SVGGElement>(null);
  const digits = useRef<HTMLElement>(null);

  useEffect(() => setBest(Number(localStorage.getItem("ws-best"))), []);
  useEffect(() => {
    if (phase !== "running") return;
    let id = 0;
    const tick = () => {
      const t = (performance.now() - start.current) / 1000;
      if (digits.current) digits.current.textContent = clock(t);
      hand.current?.style.setProperty("transform", `rotate(${t * 6}deg)`);
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [phase]);

  const begin = () => {
    start.current = performance.now();
    setSplits(parts.map(() => null));
    setPhase("running");
    setSaid("Legs first. That gives everything else a place to stand.");
    noise({ length: 0.03, gain: 0.15 });
  };

  const place = (i: number) => {
    if (splits[i] !== null) return false;
    if (phase !== "running") begin();
    const part = parts[i], done = phase === "running" ? splits : parts.map(() => null);
    if (part.needs.some((n) => done[n] === null)) {
      setSaid(part.why!);
      tone([140], { length: 0.12, type: "triangle" });
      return false;
    }
    const t = (performance.now() - start.current) / 1000;
    const next = done.map((s, k) => (k === i ? t : s));
    const left = next.filter((s) => s === null).length;
    setSplits(next);
    tone([1130, 1870, 2790], { length: 0.14, gain: 0.03, type: "triangle" });
    noise({ length: 0.05, gain: 0.12, from: 2500 });
    if (left) {
      setSaid(`${part.name}, on. ${left} to go.`);
      return true;
    }
    setPhase("done");
    setTotal(t);
    const record = !best || t < best;
    if (record) {
      setBest(t);
      localStorage.setItem("ws-best", String(t));
    }
    if (digits.current) digits.current.textContent = clock(t);
    setSaid(`One table in ${clock(t)}. ${hours} hours at that pace is ${Math.floor((hours * 3600) / t).toLocaleString("en-US")} tables.`);
    return true;
  };

  const apart = () => {
    setSplits(parts.map(() => null));
    setPhase("still");
    setSaid("Back in pieces. Ready when you are.");
    if (digits.current) digits.current.textContent = clock(0);
    hand.current?.style.setProperty("transform", "rotate(0deg)");
  };

  const taken = splits.filter((s) => s !== null).sort((a, b) => a - b);
  const lap = (s: number) => s - (taken[taken.indexOf(s) - 1] ?? 0);

  return (
    <div className={`ws-study is-${phase}`}>
      <div className="ws-drawing">
        <svg className="svg" viewBox="60 40 790 800" aria-hidden="true">
          <RPoly points={[[238, 650], [390, 566], [676, 738], [530, 812]]} stroke="none" fill="var(--ws-floor)" seed={7} gap={11} angle={8} sw={3} />
          {phase === "still" && axes}
          {parts.map((p, i) => splits[i] === null && phase === "running" && p.needs.every((n) => splits[n] !== null) && <g key={p.name} className="ws-ghost">{p.art}</g>)}
          {parts.map((p, i) => (
            <Piece key={p.name} part={p} at={(phase !== "still" && p.aside) || p.from} placed={splits[i] !== null} onPlace={() => place(i)} />
          ))}
        </svg>
        <p className="caption">A sample table, not one of the real drawings.</p>
      </div>

      <div className="ws-clip boxed">
        <Frame w={360} h={640} r={16} seed={8} sw={3.5} fill="var(--ws-board)" fillStyle="solid" />
        <svg className="ws-clamp" viewBox="0 0 150 46" aria-hidden="true">
          <RRect x={35} y={2} w={80} h={26} r={12} fill="var(--ws-steel)" fillStyle="solid" seed={9} sw={3} />
          <RRect x={4} y={18} w={142} h={24} r={5} fill="var(--ws-steel)" fillStyle="solid" seed={10} sw={3} />
        </svg>
        <div className="ws-form">
          <h2 className="title">Time study</h2>
          <div className="ws-top">
            <Stopwatch hand={hand} />
            <div>
              <output aria-hidden="true"><b ref={digits}>0.0 s</b></output>
              <button type="button" className="gr-btn gr-btn--primary" onClick={phase === "still" ? begin : apart}>
                {{ still: "Start", running: "Start over", done: "Take it apart" }[phase]}
              </button>
            </div>
          </div>
          <p className="note" role="status">{said}</p>
          <ol>
            {order.map((i, n) => {
              const s = splits[i];
              return (
                <li key={i}>
                  <button type="button" aria-disabled={s !== null} onClick={() => place(i)}>
                    <i>{n + 1}</i>
                    <span>{parts[i].name}</span>
                    <b>{s === null ? "" : clock(lap(s))}</b>
                  </button>
                </li>
              );
            })}
          </ol>
          <dl>
            <div>
              <dt>You, this table</dt>
              <dd>{total ? clock(total) : "not yet"}</dd>
            </div>
            <div>
              <dt>Your best</dt>
              <dd>{best ? clock(best) : "not yet"}</dd>
            </div>
            <div className="ws-mine">
              <dt>Me, one summer</dt>
              <dd>{hours}+ hours</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
