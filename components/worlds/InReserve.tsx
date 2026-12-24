"use client";

import { useEffect, useRef, useState } from "react";
import { RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { arrow, type Pt, rng } from "@/lib/rough";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import "./in-reserve.css";

// ---------- The lifter: 120 pictures of one full turn, numbered from the 3/4 view ----------

type Muscle = "chest" | "shoulders" | "triceps";
type Track = { at: Pt; to: [number, number, number][] };
type Scene = { name: string; look: string; from: number } & Record<Muscle, Track>;

const START = 110;
const muscles: { key: Muscle; label: string; color: string }[] = [
  { key: "chest", label: "chest", color: "var(--orange)" },
  { key: "shoulders", label: "front shoulders", color: "var(--yellow)" },
  { key: "triceps", label: "triceps", color: "var(--blue)" },
];

// Where the chalk labels sit in each view, and where each muscle is in the picture: [frame, x, y].
// Frames run from 37 to 156 here, so no view is split across the end of the turn.
const scenes: Scene[] = [
  {
    name: "Left side", look: "Are the wrists stacked over the elbows?", from: 37,
    chest: { at: [215, 130], to: [[30, 341, 182], [40, 406, 210], [50, 396, 262], [60, 386, 246]] },
    shoulders: { at: [610, 215], to: [[30, 402, 207], [40, 447, 255], [50, 430, 290], [60, 367, 297]] },
    triceps: { at: [590, 130], to: [[30, 440, 233], [40, 468, 205], [50, 440, 240], [60, 313, 257]] },
  },
  {
    name: "Head", look: "How far do the elbows flare?", from: 58,
    chest: { at: [310, 92], to: [[50, 396, 262], [60, 386, 236], [70, 314, 232], [80, 292, 240], [90, 242, 250]] },
    shoulders: { at: [600, 400], to: [[50, 480, 240], [60, 467, 244], [70, 413, 283], [80, 353, 295], [90, 247, 281]] },
    triceps: { at: [20, 410], to: [[50, 437, 251], [60, 313, 257], [70, 193, 311], [80, 160, 328], [90, 185, 260]] },
  },
  {
    name: "Right side", look: "Do the weights stay over the shoulders?", from: 93,
    chest: { at: [400, 130], to: [[90, 246, 250], [100, 240, 250], [110, 218, 238], [120, 210, 212], [130, 251, 198]] },
    shoulders: { at: [14, 226], to: [[90, 240, 281], [100, 198, 270], [110, 176, 262], [120, 150, 248], [130, 187, 220]] },
    triceps: { at: [30, 140], to: [[90, 200, 230], [100, 206, 215], [110, 172, 215], [120, 133, 212], [130, 147, 262]] },
  },
  {
    name: "Feet", look: "Are both sides pressing evenly?", from: 131,
    chest: { at: [360, 48], to: [[130, 262, 190], [140, 336, 172], [150, 350, 180], [160, 406, 210]] },
    shoulders: { at: [590, 270], to: [[130, 318, 195], [140, 376, 196], [150, 404, 210], [160, 447, 255]] },
    triceps: { at: [78, 340], to: [[130, 147, 262], [140, 196, 250], [150, 222, 196], [160, 352, 160]] },
  },
];
const views = [["Right side", 102], ["Feet", 142], ["Left side", 51], ["Head", 73]] as const;

const wrap = (f: number, n = 120) => ((f % n) + n) % n;
const unwrapped = (f: number) => 37 + wrap(f - 37);
const sceneAt = (f: number) => scenes.findLastIndex((s) => s.from <= unwrapped(f));

function follow(track: Track["to"], f: number): Pt {
  const i = Math.max(1, track.findIndex((k) => k[0] >= f)), a = track[i - 1], b = track[i];
  const t = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// The camera turns a little faster on some stretches; this curve was fitted to the four square-on frames.
function angleOf(f: number) {
  const t = ((f - 22.5) / 120) * Math.PI * 2;
  return t + ((16.08 - 16.52 * Math.cos(t) - 8.92 * Math.sin(t) + 0.44 * Math.cos(2 * t)) * Math.PI) / 180;
}

const ring = (a: number, k = 1): Pt => [320 - Math.sin(a) * 352 * k, 492 + Math.cos(a) * 66 * k];
const endAt = (a: number): Pt => [Math.min(684, Math.max(-44, ring(a, 1.12)[0])), ring(a, 1.12)[1]];
const dialPath = (f: number) =>
  Array.from({ length: 36 }, (_, i) => {
    const a = angleOf(f) + (i / 36) * Math.PI * 2, [x, y] = ring(a), [u, v] = ring(a, i % 9 ? 1.05 : 1.13);
    return `M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`;
  }).join("");

function leader(track: Track, f: number, i: number) {
  const [x, y] = track.at, to = follow(track.to, unwrapped(f));
  const up = to[1] < y, side = Math.abs(to[0] - x) > 90 ? Math.sign(to[0] - x) : 0;
  const from: Pt = [x + side * (i === 1 ? 68 : 50), y + (side ? -6 : up ? -28 : 12)];
  return arrow([from, [(from[0] + to[0]) / 2 + (side ? 0 : 12), (from[1] + to[1]) / 2 + (side ? (up ? 14 : -14) : 0)], to], { seed: i + 3, rough: 0.7, head: 11 });
}

export function Lifter() {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null);
  const dial = useRef<SVGPathElement>(null), ends = useRef<(SVGTextElement | null)[]>([]);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const [scene, setScene] = useState(sceneAt(START));
  const [reps, setReps] = useState(0);
  const spin = useRef({ pos: START, vel: 0, to: null as number | null, held: false, touched: false, last: 0, raf: 0, frames: [] as HTMLImageElement[], shown: -1 });

  const paint = () => {
    const s = spin.current, want = wrap(Math.round(s.pos));
    let img: HTMLImageElement | undefined;
    for (let d = 0; !img && d < 12; d++) img = s.frames[wrap(want - d)] ?? s.frames[wrap(want + d)];
    if (img && canvas.current) {
      canvas.current.getContext("2d")!.drawImage(img, 0, 0);
      stage.current?.classList.add("is-live");
    }
    dial.current?.setAttribute("d", dialPath(s.pos));
    ends.current.forEach((el, i) => {
      const a = angleOf(s.pos) + i * Math.PI, [x, y] = endAt(a);
      el?.setAttribute("transform", `translate(${x.toFixed(1)} ${(y + 22).toFixed(1)})`);
      if (el) el.style.opacity = String(Math.max(0, Math.cos(a) * 1.4 + 0.3));
    });
    const at = sceneAt(s.pos);
    muscles.forEach((m, i) => lines.current[i]?.setAttribute("d", leader(scenes[at][m.key], s.pos, i)));
    setScene(at);
  };

  // Both arms lock out twice in a turn, at frames 48 and 104: each pass is a rep.
  const move = (pos: number) => {
    const s = spin.current, lockouts = (p: number) => Math.floor((p - 48) / 120) + Math.floor((p - 104) / 120);
    const done = Math.abs(lockouts(pos) - lockouts(s.pos));
    if (done && s.touched) setReps((r) => r + done);
    s.pos = pos;
    paint();
  };

  const run = () => {
    const s = spin.current;
    if (s.raf) return;
    s.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      s.raf = 0;
      if (s.held) return;
      if (s.to !== null) {
        const gap = s.to - s.pos;
        s.vel = Math.sign(gap) * Math.min(Math.abs(gap) * 3.2, 62, Math.abs(s.vel) + 160 * dt);
        if (Math.abs(gap) < 0.12) { s.to = null; s.vel = 0; }
      } else s.vel *= Math.exp(-1.9 * dt);
      if (Math.abs(s.vel) < 0.6 && s.to === null) return void (s.vel = 0);
      move(s.pos + s.vel * dt);
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  };

  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = () => { spin.current.touched = true; spin.current.to = null; };
  const turnTo = (frame: number) => {
    const s = spin.current;
    touch();
    const to = s.pos + wrap(frame - s.pos + 60) - 60;
    if (still()) move(to);
    else { s.to = to; run(); }
  };
  const step = (by: number) => { touch(); spin.current.vel = 0; move(Math.round(spin.current.pos) + by); };

  // Load the pictures once the stage is near, coarse steps first so an early drag already turns.
  useEffect(() => {
    const s = spin.current;
    let gone = false;
    const load = async () => {
      const order = [8, 4, 2, 1].flatMap((n) => Array.from({ length: 120 / n }, (_, i) => wrap(START + i * n)));
      const queue = [...new Set(order)];
      const next = async (): Promise<void> => {
        const i = queue.shift();
        if (i === undefined || gone) return;
        const img = new Image();
        img.src = `/play/lift/${String(i).padStart(3, "0")}.webp`;
        await img.decode().then(() => { s.frames[i] = img; if (!s.raf) paint(); }, () => {});
        return next();
      };
      await Promise.all(Array.from({ length: 6 }, next));
      // One slow turn to show that it is really 3D.
      if (!gone && !s.touched && !still()) { s.to = s.pos + 120; run(); }
    };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); load(); } }, { rootMargin: "200px" });
    seen.observe(stage.current!);
    return () => { gone = true; seen.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const from = useRef(0);
  const drag = useDrag({
    onStart: () => { touch(); spin.current.held = true; spin.current.vel = 0; from.current = spin.current.pos; },
    onMove: ({ dx }) => move(from.current - dx * 0.14),
    onEnd: ({ vx }) => {
      spin.current.held = false;
      if (!still()) { spin.current.vel = Math.max(-260, Math.min(260, -vx * 140)); run(); }
    },
  });

  const now = scenes[scene];
  return (
    <div className="ir-lifter">
      <div
        ref={stage}
        className="ir-stage"
        role="slider"
        tabIndex={0}
        aria-label="Turn the lifter"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={scene * 90}
        aria-valuetext={now.name}
        {...drag}
        onKeyDown={(e) => {
          const by = { ArrowLeft: 3, ArrowDown: 3, ArrowRight: -3, ArrowUp: -3 }[e.key];
          if (by) { e.preventDefault(); step(by); }
        }}
      >
        <svg className="ir-layer" viewBox="-70 -10 780 610" aria-hidden="true">
          <REllipse cx={320} cy={492} w={704} h={132} stroke="var(--ink)" sw={3} rough={2.4} seed={6} className="ir-chalk ir-floor-ring" />
          <path ref={dial} d={dialPath(START)} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" className="ir-chalk" />
          {["feet", "head"].map((t, i) => {
            const a = angleOf(START) + i * Math.PI, [x, y] = endAt(a);
            return (
              <text key={t} ref={(el) => { ends.current[i] = el; }} transform={`translate(${x.toFixed(1)} ${(y + 22).toFixed(1)})`} opacity={Math.max(0, Math.cos(a) * 1.4 + 0.3).toFixed(2)} textAnchor="middle" fontSize={22}>
                {t}
              </text>
            );
          })}
        </svg>
        <img src={`/play/lift/${START}.webp`} alt="A 3D figure doing a dumbbell bench press, with the chest lit up in orange" width={640} height={576} />
        <canvas ref={canvas} width={640} height={576} aria-hidden="true" />
        <svg key={scene} className="ir-layer ir-marks" viewBox="-70 -10 780 610" aria-hidden="true">
          {muscles.map((m, i) => {
            const [x, y] = now[m.key].at;
            return (
              <g key={m.key} style={{ "--c": m.color } as React.CSSProperties}>
                <path ref={(el) => { lines.current[i] = el; }} d={leader(now[m.key], spin.current.pos, i)} />
                <text x={x} y={y} textAnchor="middle">
                  {m.label.split(" ").map((w, k, all) => (
                    <tspan key={w} x={x} dy={k ? "1em" : all.length > 1 ? "-0.4em" : 0}>
                      {w}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="ir-below">
        <p className="ir-look" aria-live="polite">
          <b>From the {now.name.toLowerCase()}</b>
          {now.look}
        </p>
        <div className="ir-views" role="group" aria-label="Views">
          {views.map(([name, frame]) => (
            <button key={name} className="gr-btn gr-btn--outline" aria-pressed={now.name === name} onClick={() => turnTo(frame)}>
              {name}
            </button>
          ))}
        </div>
        <Tally reps={reps} />
      </div>
    </div>
  );
}

function Tally({ reps }: { reps: number }) {
  return (
    <div className="ir-tally">
      {reps > 0 && (
        <svg viewBox={`0 0 ${Math.ceil(Math.min(reps, 20) / 5) * 62} 44`} height={44} aria-hidden="true">
          {Array.from({ length: Math.min(reps, 20) }, (_, i) => {
            const x = Math.floor(i / 5) * 62 + 8 + (i % 5) * 10;
            return i % 5 === 4 ? <RLine key={i} x1={x - 48} y1={33} x2={x + 2} y2={10} seed={i} sw={3.5} /> : <RLine key={i} x1={x} y1={6} x2={x - 1} y2={38} seed={i} sw={3.5} />;
          })}
        </svg>
      )}
      <span className="note">{reps === 0 ? "drag to spin" : reps < 3 ? `${reps} ${reps === 1 ? "rep" : "reps"}, two per turn` : reps < 10 ? `${reps} reps` : `${reps} reps. it never gets tired`}</span>
    </div>
  );
}

// ---------- The set logger ----------

const BAR = 45;
const plates = [
  { lb: 45, h: 190, w: 28, c: "blue" },
  { lb: 35, h: 160, w: 25, c: "yellow" },
  { lb: 25, h: 132, w: 22, c: "green" },
  { lb: 10, h: 98, w: 18, c: "gray" },
  { lb: 5, h: 76, w: 15, c: "red" },
  { lb: 2.5, h: 58, w: 12, c: "orange" },
];
const plate = (lb: number) => plates.find((p) => p.lb === lb)!;
const SLEEVE = 292;
const feel = [
  "Empty. Not a single rep left.",
  "Maybe one more. It would’ve been ugly.",
  "Two reps left. Hard, but still in control.",
  "Three left. Good work, room to grow.",
  "Four left. Just warming up.",
  "Five or more. Grab another plate.",
];
type Set = { lb: number; reps: number; left: number };
const last: Set = { lb: 135, reps: 8, left: 3 };

export function SetLogger() {
  const [side, setSide] = useState([45, 10]);
  const [reps, setReps] = useState(8);
  const [left, setLeft] = useState(2);
  const [log, setLog] = useState<Set[]>([]);
  const lb = BAR + 2 * side.reduce((a, b) => a + b, 0);
  const used = side.reduce((a, b) => a + plate(b).w + 4, 0);
  const add = (p: number) => {
    if (used + plate(p).w + 4 > SLEEVE) return;
    setSide([...side, p].sort((a, b) => b - a));
    noise({ from: 2600, length: 0.16, gain: 0.16 });
    tone([310 - p * 3, 742 - p * 5], { length: 0.22, gain: 0.05, type: "triangle" });
  };
  const remove = (i: number) => { setSide(side.filter((_, k) => k !== i)); noise({ from: 1800, length: 0.09, gain: 0.1 }); };
  const before = log[log.length - 1] ?? last;
  const diff = lb - before.lb;

  return (
    <div className="ir-logger">
      <div className="ir-scene">
        <Squat side={side} lb={lb} left={left} onTake={remove} />
        <p className="ir-weight" aria-live="polite">
          <b className="ir-chalk">{lb}</b> lb
          <span className="caption">
            {BAR} lb bar{side.length > 0 && ` + ${(lb - BAR) / 2} a side`}
          </span>
        </p>
      </div>

      <div className="ir-controls">
        <fieldset>
          <legend className="title">1. Load the bar</legend>
          <div className="ir-rack">
            {plates.map((p) => (
              <button key={p.lb} className="ir-plate" style={{ "--c": `var(--${p.c === "gray" ? "ink" : p.c})`, "--d": `${38 + p.h * 0.21}px` } as React.CSSProperties} aria-label={`Add a ${p.lb} pound plate to each side`} disabled={used + p.w + 4 > SLEEVE} onClick={() => add(p.lb)}>
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <REllipse cx={40} cy={40} w={74} h={74} stroke="var(--c)" fill="var(--c-fill)" sw={3} gap={7} seed={p.h} rough={1.4} />
                </svg>
                <span>{p.lb}</span>
              </button>
            ))}
          </div>
          <button className="gr-btn gr-btn--ghost" onClick={() => remove(side.length - 1)} disabled={!side.length}>
            Take one off
          </button>
        </fieldset>

        <div className="ir-ask">
          <fieldset>
            <legend className="title">2. Do some reps</legend>
            <div className="ir-stepper">
              <button className="gr-btn gr-btn--outline" aria-label="One rep fewer" onClick={() => setReps(Math.max(1, reps - 1))}>
                −
              </button>
              <output aria-label="Reps done">{reps}</output>
              <button className="gr-btn gr-btn--outline" aria-label="One rep more" onClick={() => setReps(Math.min(30, reps + 1))}>
                +
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend className="title">3. How many reps did you have left?</legend>
            <div className="ir-left">
              {feel.map((_, i) => (
                <label key={i}>
                  <input type="radio" name="reserve" value={i} checked={left === i} onChange={() => setLeft(i)} />
                  <span>{i === 5 ? "5+" : i}</span>
                </label>
              ))}
            </div>
            <p className="ir-feel" aria-live="polite">
              {feel[left]}
            </p>
          </fieldset>
        </div>

        <div className="ir-log">
          <h3 className="title">Log</h3>
          <ol>
            <li>
              <span>Last time</span>
              <SetText set={last} />
            </li>
            {log.map((s, i) => (
              <li key={i} className="ir-new">
                <span>Set {i + 1}</span>
                <SetText set={s} />
              </li>
            ))}
          </ol>
          <p className="small muted">{diff === 0 ? "Same weight as before." : `${Math.abs(diff)} lb ${diff > 0 ? "more" : "less"} than ${log.length ? "your last set" : "last time"}.`}</p>
          <div className="row-wrap">
            <button className="gr-btn gr-btn--primary" disabled={log.length >= 4} onClick={() => { setLog([...log, { lb, reps, left }]); noise({ from: 5200, length: 0.12, gain: 0.05 }); }}>
              Log set
            </button>
            {log.length > 0 && (
              <button className="gr-btn gr-btn--ghost" onClick={() => setLog([])}>
                Wipe the board
              </button>
            )}
          </div>
          <p className="caption">Just an example. Nothing gets saved.</p>
        </div>
      </div>
    </div>
  );
}

const SetText = ({ set: s }: { set: Set }) => (
  <b>
    {s.lb} × {s.reps} <i>{s.left === 5 ? "5+" : s.left} left</i>
  </b>
);

const ink = "var(--ink)", board = "var(--board)";
const shirt: Pt[] = [[509, 146], [526, 146], [533, 176], [550, 184], [567, 176], [574, 146], [591, 146], [596, 184], [610, 206], [604, 306], [496, 306], [490, 206], [504, 184]];

// Someone with a bar on their back, in a tank top that shows what is left in the tank.
function Squat({ side, lb, left, onTake }: { side: number[]; lb: number; left: number; onTake: (i: number) => void }) {
  const load = Math.min(1, (lb - BAR) / 500), sag = load * 26, dip = load * 16;
  const bend = (x: number) => 160 + dip + sag * (Math.abs(x - 550) / 480) ** 2;
  const level = 292 - (left / 5) * 116;
  let out = 158;
  const stack = side.map((p, i) => {
    const x = out + plate(p).w / 2;
    out += plate(p).w + 4;
    return { ...plate(p), x, i };
  });
  return (
    <svg className="svg ir-squat" viewBox="0 0 1100 440" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Someone with ${lb} pounds on their back, wearing a tank top that is ${["empty", "almost empty", "low", "about half full", "mostly full", "full"][left]}`}>
      <g className="ir-chalk">
        <RCurve points={[[250, 424], [420, 428], [700, 422], [860, 427]]} sw={3} seed={3} />
        <RCurve points={[[440, 436], [560, 440], [670, 435]]} sw={2} seed={9} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <RCurve points={[[550 + s * 36, 350 + dip], [550 + s * (46 + load * 34), 386 + dip * 0.6], [550 + s * 46, 414]]} sw={3.5} seed={20 + s} />
            <RCurve points={[[550 + s * 60, 346 + dip], [550 + s * (72 + load * 34), 386 + dip * 0.6], [550 + s * 64, 412]]} sw={3.5} seed={24 + s} />
            <RPoly points={[[550 + s * 40, 410], [550 + s * 68, 409], [550 + s * 92, 420], [550 + s * 90, 428], [550 + s * 40, 428]]} fill={board} fillStyle="solid" sw={3} seed={28 + s} />
          </g>
        ))}
      </g>
      <g className="ir-chalk">
        <RCurve points={[-490, -300, -150, 0, 150, 300, 490].map((d): Pt => [550 + d, bend(550 + d)])} sw={8} rough={0.8} seed={5} />
      </g>
      <g className="ir-body ir-chalk" style={{ transform: `translateY(${dip}px)` }}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <RPoly points={[[550 + s * 46, 170], [550 + s * 68, 178], [550 + s * 112, 224], [550 + s * 132, 178], [550 + s * 112, 172], [550 + s * 104, 196], [550 + s * 62, 208]].map(([x, y]): Pt => [x, y])} stroke={ink} fill={board} fillStyle="solid" sw={3.2} seed={40 + s} />
            <RRect x={550 + s * 122 - 15} y={145} w={30} h={32} r={12} fill={board} fillStyle="solid" sw={3.2} seed={44 + s} />
            <RLine x1={550 + s * 122 - 7} y1={150} x2={550 + s * 122 - 7} y2={172} sw={2} seed={46 + s} />
            <RLine x1={550 + s * 122 + 2} y1={149} x2={550 + s * 122 + 2} y2={173} sw={2} seed={48 + s} />
          </g>
        ))}
        <RPoly points={[[494, 300], [606, 300], [618, 362], [560, 364], [550, 336], [540, 364], [482, 362]]} fill="var(--red)" sw={3.4} gap={9} seed={33} />
        <clipPath id="ir-shirt">
          <path d={`M${shirt.map((p) => p.join(" ")).join("L")}Z`} />
        </clipPath>
        <path d={`M${shirt.map((p) => p.join(" ")).join("L")}Z`} fill={board} />
        <g clipPath="url(#ir-shirt)">
          <g className="ir-water" style={{ transform: `translateY(${level}px)` }}>
            <RRect x={480} y={0} w={140} h={150} stroke="none" fill="var(--blue)" sw={3.4} gap={8} seed={61} />
            <RCurve points={[[482, 2], [500, -4], [520, 4], [540, -4], [560, 4], [580, -4], [600, 4], [620, -2]]} stroke="var(--blue)" sw={4} seed={62} />
          </g>
        </g>
        <RPoly points={shirt} sw={3.6} seed={34} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <RLine key={i} x1={592} y1={292 - i * 23.2} x2={603} y2={291 - i * 23.2} sw={2.4} seed={70 + i} />
        ))}
        <Head left={left} heavy={load > 0.45} />
      </g>
      <g>
        {[-1, 1].map((s) => (
          <g key={s}>
            <RRect x={550 + s * 150 - 5} y={bend(550 + s * 150) - 20} w={10} h={40} fill={board} fillStyle="solid" sw={3} seed={80 + s} className="ir-chalk" />
            {stack.map((p) => (
              <g key={`${p.lb}-${stack.filter((q) => q.lb === p.lb && q.i < p.i).length}`} className="ir-on" style={{ "--from": `${s * 220}px`, transform: `translate(${550 + s * p.x}px, ${bend(550 + s * p.x)}px)` } as React.CSSProperties} onClick={() => onTake(p.i)}>
                <g>
                  <RRect x={-p.w / 2} y={-p.h / 2} w={p.w} h={p.h} r={6} fill={board} fillStyle="solid" stroke="none" />
                  <RRect x={-p.w / 2} y={-p.h / 2} w={p.w} h={p.h} r={6} stroke={`var(--${p.c === "gray" ? "ink" : p.c})`} fill={`var(--${p.c}-fill)`} sw={3} gap={7} seed={p.h} />
                </g>
              </g>
            ))}
          </g>
        ))}
      </g>
      <g className="ir-body ir-tanknote" style={{ transform: `translateY(${dip + level}px)` }}>
        <path d={arrow([[730, 74], [672, 58], [616, 8]], { seed: 12, head: 12 })} stroke="var(--blue)" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <text x={738} y={72} fontSize={24}>
          <tspan x={738}>{["running", "one rep", "two reps", "three reps", "four reps", "topped"][left]}</tspan>
          <tspan x={738} dy={26}>
            {["on fumes", "in reserve", "in reserve", "in reserve", "in reserve", "right up"][left]}
          </tspan>
        </text>
      </g>
    </svg>
  );
}

function Head({ left, heavy }: { left: number; heavy: boolean }) {
  const eye = (x: number, s: number) =>
    left === 0 ? <RPoly key={s} points={[[x - s * 8, 80], [x + s * 5, 87], [x - s * 8, 94]]} open sw={3} seed={90 + s} /> : left === 5 ? <RCurve key={s} points={[[x - 8, 90], [x, 82], [x + 8, 90]]} sw={3} seed={90 + s} /> : <circle key={s} cx={x} cy={88} r={4.6} fill={ink} />;
  const brow = [6, 6, 3, 0, -3, -4][left];
  const curl = rng(8);
  return (
    <g>
      <REllipse cx={550} cy={96} w={86} h={100} fill={board} fillStyle="solid" sw={3.6} rough={1.2} seed={35} />
      <RCurve points={[[508, 84], [504, 62], [518, 46], ...Array.from({ length: 7 }, (_, i): Pt => [522 + i * 10, i % 2 ? 46 + curl() * 6 : 26 + curl() * 8]), [588, 50], [596, 66], [592, 84]]} sw={3.6} seed={36} />
      <RPoly points={[[508, 60], [592, 60], [594, 73], [506, 73]]} stroke="var(--red)" fill="var(--red)" sw={2.6} gap={5} seed={37} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <RLine x1={550 + s * 28} y1={78 - brow} x2={550 + s * 9} y2={78 + brow * 0.6} sw={3} seed={92 + s} />
          {eye(550 + s * 18, s)}
          <REllipse cx={550 + s * 27} cy={108} w={13} h={9} stroke="none" fill="var(--red)" sw={2.4} gap={4} seed={94 + s} />
        </g>
      ))}
      {left === 0 && <RRect x={534} y={110} w={32} h={14} r={5} sw={3} seed={97} />}
      {left === 0 && <RCurve points={[[536, 117], [543, 114], [550, 119], [557, 114], [564, 117]]} sw={2} seed={98} />}
      {left === 1 && <RCurve points={[[535, 121], [543, 113], [551, 119], [558, 112], [566, 118]]} sw={3.4} seed={97} />}
      {left === 2 && <RLine x1={537} y1={117} x2={563} y2={116} sw={3.4} seed={97} />}
      {(left === 3 || left === 4) && <RCurve points={[[532, 112], [550, 114 + left * 3], [568, 111]]} sw={3.4} seed={97} />}
      {left === 5 && <REllipse cx={556} cy={118} w={12} h={13} sw={3} seed={97} />}
      {left === 5 && (
        <g className="ir-tune">
          <RCurve points={[[640, 92], [642, 62], [660, 58], [661, 84]]} sw={3} seed={99} />
          <REllipse cx={635} cy={93} w={13} h={10} fill={ink} fillStyle="solid" sw={2} seed={100} />
          <REllipse cx={656} cy={86} w={13} h={10} fill={ink} fillStyle="solid" sw={2} seed={101} />
        </g>
      )}
      {(left < 2 || heavy) &&
        [[482, 66], [472, 96], [622, 72]].slice(0, left === 0 || heavy ? 3 : 1).map(([x, y], i) => (
          <RCurve key={i} className="ir-sweat" points={[[x, y - 10], [x + 6, y + 3], [x, y + 9], [x - 6, y + 3], [x, y - 10]]} stroke="var(--blue)" sw={2.6} seed={102 + i} />
        ))}
    </g>
  );
}
