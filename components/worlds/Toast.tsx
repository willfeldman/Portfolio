"use client";

import { useEffect, useRef, useState } from "react";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import "./toast.css";

type Line = { item: string; price: string; note: string };
type Pos = { x: number; y: number };

const home: Pos = { x: 0, y: 0 };
const zip = () => Array.from({ length: 6 }, (_, i) => noise({ at: i * 0.05, length: 0.035, gain: 0.05, from: 2600 }));
const rip = () => noise({ length: 0.4, gain: 0.22, from: 1500 });

// A strip of torn paper edge.
const Jag = ({ className }: { className: string }) => (
  <svg className={`ts-jag ${className}`} viewBox="0 0 360 14" preserveAspectRatio="none" aria-hidden="true">
    <path d={`M0 15V8${Array.from({ length: 30 }, (_, i) => `L${i * 12 + 6} ${1 + ((i * 7) % 4)}L${i * 12 + 12} ${8 + ((i * 5) % 3)}`).join("")}V15`} />
  </svg>
);

// The pass: ring the bell or pull the paper and the printer runs the tab, one line at a time.
// The paper stands in the slot by its bottom edge, so each new line pushes the rest up.
export function Pass({ lines, head, total, cook, bell, lamp, printer, children }: { lines: Line[]; head: React.ReactNode; total: React.ReactNode; cook: React.ReactNode; bell: React.ReactNode; lamp: React.ReactNode; printer: React.ReactNode; children: React.ReactNode }) {
  const all = lines.length + 1;
  const [printed, setPrinted] = useState(3);
  const [open, setOpen] = useState(0);
  const [running, setRunning] = useState(false);
  const [torn, setTorn] = useState(false);
  const [held, setHeld] = useState(false);
  const [pos, setPos] = useState(home);
  const [rings, setRings] = useState(0);
  const from = useRef({ ...home, printed: 0 });
  const done = printed >= all;

  const print = (n: number) => {
    if (n <= printed) return;
    zip();
    setPrinted(Math.min(all, n));
    if (n >= all) setOpen(-1);
  };
  const tear = (at: Pos) => {
    rip();
    setTorn(true);
    setPos(at);
  };
  const restart = () => {
    zip();
    setTorn(false);
    setPos(home);
    setOpen(-1);
    setPrinted(1);
  };
  const ring = () => {
    tone([2093, 3140, 5270], { length: 0.45, gain: 0.035 });
    setRings(rings + 1);
    if (torn) restart();
    else print(printed + 1);
  };

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => (done ? setRunning(false) : print(printed + 1)), 260);
    return () => clearTimeout(id);
  });

  const drag = useDrag({
    onStart: () => (from.current = { ...pos, printed }),
    onMove: ({ dx, dy }) => {
      setHeld(true);
      if (torn) return setPos({ x: from.current.x + dx, y: from.current.y + dy });
      const pull = Math.hypot(dx, dy);
      if (pull > 60 + (all - from.current.printed + 1) * 46) return tear({ x: dx, y: dy });
      print(from.current.printed + Math.floor(pull / 46));
      setPos({ x: dx, y: dy });
    },
    onEnd: () => {
      setHeld(false);
      if (!torn) setPos(home);
    },
  });

  const lean = Math.max(-7, Math.min(7, pos.x * 0.05));
  const transform = torn ? `translate(${pos.x}px, ${pos.y}px) rotate(${lean}deg)` : `translateY(${Math.max(-10, Math.min(0, pos.y * 0.08))}px) rotate(${lean}deg)`;

  return (
    <div className="ts-kitchen">
      <div className="ts-welcome">{children}</div>
      <div className="ts-side">
        <div className={rings ? "ts-cook is-called" : "ts-cook"} key={rings}>
          {cook}
        </div>
        <p className="note ts-hint" aria-hidden="true">
          {torn ? "Order up!" : done ? "Now tear it off." : "Ring for the next line."}
        </p>
        <button className="ts-bell" type="button" onClick={ring} aria-label={torn ? "Ring the bell for a fresh copy" : done ? "Ring the bell" : "Ring the bell to print one more line"}>
          <span className={rings ? "is-rung" : undefined} key={rings}>
            {bell}
          </span>
        </button>
      </div>
      <div className={`ts-till${torn ? " is-torn" : ""}${held ? " is-held" : ""}`}>
        {lamp}
        <div className="ts-feed">
          <section className="ts-paper" aria-labelledby="tab-title" style={{ transform }} {...drag}>
            <Jag className="ts-jag--top" />
            {head}
            <ol>
              {lines.map((l, i) => (
                <li key={l.item} className={i < printed ? "ts-row is-printed" : "ts-row"}>
                  <div>
                    <button type="button" aria-expanded={open === i} aria-controls={`tab-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                      <span className="ts-item">{l.item}</span>
                      <span className="ts-dots" />
                      <span className="ts-price">
                        {l.price}
                        {l.note.startsWith("Projected") && <small> projected</small>}
                      </span>
                    </button>
                    <div id={`tab-${i}`} className={open === i ? "ts-row is-printed" : "ts-row"}>
                      <p>{l.note}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div className={done ? "ts-row is-printed" : "ts-row"}>
              <div>{total}</div>
            </div>
            {torn && <Jag className="ts-jag--bottom" />}
          </section>
        </div>
        <div className="ts-printer">
          {printer}
          <button className="gr-btn gr-btn--outline" type="button" disabled={running} onClick={() => (torn ? restart() : done ? tear({ x: -16, y: -40 }) : setRunning(true))}>
            {torn ? "Print another" : done ? "Tear it off" : "Print it all"}
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {rings > 0 && !torn && (done ? "The whole tab is printed." : `Printed: ${lines[printed - 1].item}, ${lines[printed - 1].price}`)}
      </p>
    </div>
  );
}
