"use client";

import { useEffect, useRef, useState } from "react";
import { REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import "./needledrop.css";

// The app's own demo record, with a small made-up tune for each song: a beat length, a bass line
// and a melody, both in half steps from A.
type Track = { title: string; length: number; beat: number; bass: number[]; notes: (number | null)[] };
const tracks: Track[] = [
  { title: "Slack Water", length: 192, beat: 0.3, bass: [-24, -20, -27, -22], notes: [0, 4, 7, 11, 7, 4, 2, 4] },
  { title: "Salt Road", length: 280, beat: 0.24, bass: [-22, -22, -26, -24], notes: [2, null, 5, 9, 10, 9, 5, null] },
  { title: "Harbor Lights", length: 245, beat: 0.27, bass: [-24, -29, -31, -29], notes: [0, 7, 12, 11, 7, 4, 7, null] },
  { title: "Glass Pier", length: 178, beat: 0.2, bass: [-26, -24, -19, -21], notes: [10, 14, 17, 14, 12, 10, 5, 7] },
  { title: "Night Ferry", length: 321, beat: 0.42, bass: [-27, -31, -24, -29], notes: [-3, null, 0, 4, null, 7, 4, null] },
  { title: "Undertow", length: 227, beat: 0.33, bass: [-29, -27, -26, -24], notes: [-5, -2, 2, 5, 7, 5, 2, -2] },
];
const starts = tracks.map((_, i) => tracks.slice(0, i).reduce((s, t) => s + t.length, 0));
const total = starts[5] + tracks[5].length;
const trackAt = (pos: number) => starts.findLastIndex((s) => pos >= s);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const hz = (n: number) => 440 * 2 ** (n / 12);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// The deck, in the drawing's own units. The arm swings around its pivot, so how far the needle is
// from the middle of the record gives the arm's angle, and the other way round.
const C = 240, PX = 508, PY = 66, ARM = 300, RIM = 210, OUTER = 196, INNER = 96, REST = 255;
const D = Math.hypot(PX - C, PY - C), toMiddle = Math.atan2(C - PY, C - PX);
const armFor = (r: number) => toMiddle - Math.acos((ARM * ARM + D * D - r * r) / (2 * ARM * D));
const needleFor = (arm: number) => Math.sqrt(ARM * ARM + D * D - 2 * ARM * D * Math.cos(toMiddle - arm));
const groove = (pos: number) => OUTER - (pos / total) * (OUTER - INNER);
const posAt = (r: number) => clamp((OUTER - r) / (OUTER - INNER), 0, 0.999) * total;
const deg = (rad: number) => (rad * 180) / Math.PI;

export function Deck() {
  const svg = useRef<SVGSVGElement>(null), disc = useRef<SVGGElement>(null), arm = useRef<SVGGElement>(null);
  const time = useRef<HTMLSpanElement>(null), bar = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(2);
  const s = useRef({ pos: starts[2] + 102, playing: false, turn: 0, arm: armFor(REST), held: null as number | null, hand: null as number | null, beat: -1, frame: 0, last: 0 });

  const draw = () => {
    const d = s.current, i = trackAt(d.pos), into = d.pos - starts[i];
    disc.current!.setAttribute("transform", `rotate(${d.turn.toFixed(2)} ${C} ${C})`);
    arm.current!.setAttribute("transform", `translate(${PX} ${PY}) rotate(${deg(d.held ?? d.arm).toFixed(2)})`);
    time.current!.textContent = clock(into);
    bar.current!.style.scale = `${into / tracks[i].length} 1`;
    setTrack(i);
  };
  // One note for each beat the needle crosses, so turning the record by hand plays it too.
  const sing = () => {
    const d = s.current, i = trackAt(d.pos), t = tracks[i], beat = Math.floor((d.pos - starts[i]) / t.beat);
    if (beat === d.beat) return;
    d.beat = beat;
    const note = t.notes[beat % 8];
    if (note !== null) tone([hz(note)], { length: t.beat * 1.5, gain: 0.045, type: "triangle" });
    if (beat % 4 === 0) tone([hz(t.bass[Math.floor(beat / 8) % 4])], { length: t.beat * 3.4, gain: 0.07 });
    if (Math.random() < 0.3) noise({ length: 0.02, gain: 0.02, from: 3000 });
  };
  const step = (now: number) => {
    const d = s.current, dt = Math.min(0.05, (now - d.last) / 1000);
    d.last = now;
    if (d.playing && d.hand === null) {
      d.pos += dt;
      if (d.pos >= total) lift();
      else sing();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) d.turn = (d.turn + dt * 200) % 360;
    }
    const to = d.playing ? armFor(groove(d.pos)) : armFor(REST);
    d.arm += (to - d.arm) * (1 - Math.exp(-dt * 11));
    draw();
    d.frame = d.playing || Math.abs(to - d.arm) > 0.001 ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (s.current.frame) return;
    s.current.last = performance.now();
    s.current.frame = requestAnimationFrame(step);
  };
  const drop = (pos: number) => {
    s.current.pos = pos;
    s.current.beat = -1;
    if (!s.current.playing) {
      tone([70], { length: 0.09, gain: 0.25 });
      noise({ length: 0.7, gain: 0.05, from: 2400 });
    }
    s.current.playing = true;
    setPlaying(true);
    wake();
  };
  const lift = () => {
    if (s.current.playing) noise({ length: 0.12, gain: 0.05, from: 2400 });
    if (s.current.pos >= total) s.current.pos = 0;
    s.current.playing = false;
    setPlaying(false);
    wake();
  };
  const toggle = () => (s.current.playing ? lift() : drop(s.current.pos));
  useEffect(() => () => cancelAnimationFrame(s.current.frame), []);

  const at = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(svg.current!.getScreenCTM()!.inverse());
  const spin = useDrag({
    onStart: () => (s.current.hand = null),
    onMove: ({ x, y }) => {
      const d = s.current, p = at(x, y), now = deg(Math.atan2(p.y - C, p.x - C));
      if (d.hand !== null) {
        const by = ((now - d.hand + 540) % 360) - 180;
        d.turn += by;
        // One full turn by hand moves 12 seconds, as it does in the app.
        d.pos = clamp(d.pos + (by / 360) * 12, 0, total - 0.1);
        if (d.playing) sing();
        draw();
      }
      d.hand = now;
    },
    onEnd: () => (s.current.hand = null),
  });
  const swing = useDrag({
    threshold: 2,
    onMove: ({ x, y }) => {
      const p = at(x, y);
      s.current.held = clamp(Math.atan2(p.y - PY, p.x - PX), armFor(REST), armFor(INNER));
      draw();
    },
    onEnd: ({ moved }) => {
      const d = s.current;
      if (!moved || d.held === null) return;
      const r = needleFor(d.held);
      d.arm = d.held;
      d.held = null;
      if (r <= RIM) drop(posAt(r));
      else lift();
    },
  });
  const tap = (e: React.MouseEvent) => {
    const p = at(e.clientX, e.clientY), r = Math.hypot(p.x - C, p.y - C);
    if (r < INNER - 8) toggle();
    else drop(posAt(r));
  };

  return (
    <div className="nd-player">
      <div className="nd-sleeve">
        <p className="nd-album">
          <b>Low Tide</b>
          <span>The Quiet Coast</span>
        </p>
        <ol>
          {tracks.map((t, i) => (
            <li key={t.title}>
              <button type="button" aria-current={i === track ? "true" : undefined} onClick={() => drop(starts[i])}>
                <span>{i + 1}</span>
                <b>{t.title}</b>
                <span>{clock(t.length)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="nd-now">
          <button type="button" className="nd-play" aria-label={playing ? "Lift the needle" : "Drop the needle"} onClick={toggle}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              {playing ? <path d="M12 9h5v22h-5zM23 9h5v22h-5z" /> : <path d="M13 8l19 12-19 12z" />}
            </svg>
          </button>
          <span ref={time}>1:42</span>
          <i>
            <i ref={bar} style={{ scale: `${102 / 245} 1` }} />
          </i>
          <span>{clock(tracks[track].length)}</span>
        </div>
      </div>
      <svg ref={svg} className="nd-deck" viewBox="0 0 570 480" aria-hidden="true">
        <g className="nd-disc" {...spin} onClick={tap}>
          <circle cx={C} cy={C} r={RIM} fill="#0b0c0d" />
          <REllipse cx={C} cy={C} w={RIM * 2} h={RIM * 2} stroke="var(--ink)" sw={4} seed={3} rough={0.5} />
          {starts.map((p, i) => (
            <circle key={p} cx={C} cy={C} r={groove(p)} className={i === track ? "nd-band is-on" : "nd-band"} />
          ))}
          <circle cx={C} cy={C} r={groove(starts[track] + tracks[track].length / 2)} className="nd-song" style={{ strokeWidth: (tracks[track].length / total) * (OUTER - INNER) - 4 }} />
          <path className="nd-shine" d={`M${C} ${C}L${C - 150} ${C - 146}A${RIM} ${RIM} 0 0 1 ${C - 84} ${C - 192}ZM${C} ${C}L${C + 150} ${C + 146}A${RIM} ${RIM} 0 0 1 ${C + 84} ${C + 192}Z`} />
          <g ref={disc}>
            <circle cx={C} cy={C} r={84} fill="#173f4a" />
            <path d={`M${C - 50} ${C + 12}A50 50 0 0 1 ${C + 50} ${C + 12}Z`} fill="#f26b3a" />
            <RLine x1={C - 78} y1={C + 13} x2={C + 78} y2={C + 13} stroke="var(--ink)" sw={3} seed={4} />
            <RLine x1={C - 52} y1={C + 32} x2={C + 40} y2={C + 32} stroke="#f26b3a" sw={3} seed={6} />
            <RLine x1={C - 30} y1={C + 48} x2={C + 34} y2={C + 48} stroke="#f26b3a" sw={3} seed={8} />
            <REllipse cx={C} cy={C} w={168} h={168} stroke="var(--ink)" sw={3} seed={5} rough={0.5} />
          </g>
          <circle cx={C} cy={C} r={6} fill="#ffffff" />
        </g>
        <g ref={arm} className="nd-arm" transform={`translate(${PX} ${PY}) rotate(${deg(armFor(REST)).toFixed(2)})`} {...swing}>
          <line x1={0} y1={0} x2={ARM + 26} y2={0} stroke="transparent" strokeWidth={64} strokeLinecap="round" />
          <REllipse cx={0} cy={0} w={86} h={86} fill="#24525e" fillStyle="solid" stroke="var(--ink)" sw={3.5} seed={2} />
          <RRect x={0} y={-6} w={ARM - 30} h={12} r={5} fill="#ffffff" fillStyle="solid" stroke="#0b0c0d" sw={2.5} seed={3} rough={0.6} />
          <REllipse cx={0} cy={0} w={42} h={42} fill="#ffffff" fillStyle="solid" stroke="#0b0c0d" sw={2.5} seed={4} />
          <RPoly points={[[ARM - 42, -13], [ARM + 14, -16], [ARM + 14, 16], [ARM - 42, 13]]} fill="#ffffff" fillStyle="solid" stroke="#0b0c0d" sw={2.5} seed={5} />
        </g>
      </svg>
    </div>
  );
}
