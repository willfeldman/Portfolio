"use client";

import { useEffect, useRef, useState } from "react";
import * as rough from "@/lib/rough";
import type { Pt } from "@/lib/rough";
import { audio, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "../ink/Rough";
import "./turntable.css";

const neon = { pink: "#ff5cc8", cyan: "#4df0ff", yellow: "#ffe14d", lime: "#8dff6a", orange: "#ff9a4d" };
const night = "#181230";

/* ---------- The beat: five voices, eight steps, one bar per turn of the record ---------- */

const rows = ["Kick", "Clap", "Hat", "Bass", "Keys"] as const;
const inks = [neon.pink, neon.yellow, neon.cyan, neon.lime, neon.orange];
const beat = (...lines: string[]) => lines.map((l) => [...l].map((c) => c === "x"));
const sides = [
  {
    name: "Matt Ryan Mobile DJ Entertainment",
    color: neon.orange,
    bpm: 118,
    bass: [110, 110, 110, 130.8, 87.3, 87.3, 98, 98],
    chords: [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6]],
    beat: beat("x-x-x-x-", "--x---x-", "-x-x-x-x", "x--x-xx-", "x--x--x-"),
  },
  {
    name: "AUDiO-PRO Mobile DJ Entertainment",
    color: neon.cyan,
    bpm: 92,
    bass: [73.4, 73.4, 73.4, 87.3, 98, 98, 98, 82.4],
    chords: [[174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2]],
    beat: beat("x--xx---", "--x---x-", "xxxxxxxx", "x--xx--x", "x----x--"),
  },
];
type Side = (typeof sides)[number];

// Each voice is worked out sample by sample, so a whole bar can be mixed into one buffer.
function voice(sr: number, row: number, step: number, side: Side) {
  const make = (secs: number, f: (t: number, i: number) => number) => Float32Array.from({ length: Math.round(sr * secs) }, (_, i) => f(i / sr, i));
  const hiss = rough.rng(row * 9 + 1);
  let low = 0;
  const hp = (k: number) => {
    const x = hiss() * 2 - 1;
    low += (x - low) * k;
    return x - low;
  };
  const pluck = (f: number, t: number, bright: number) => {
    let s = 0;
    for (let k = 1; k <= 6; k++) s += (Math.sin(2 * Math.PI * f * k * t) / k) * Math.exp(-t * (2 + k * bright));
    return s;
  };
  if (row === 0) return make(0.4, (t) => Math.sin(2 * Math.PI * (48 * t + 4.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 7.5) * 0.95);
  if (row === 1) return make(0.22, (t) => hp(0.25) * Math.exp(-t * 24) * (t < 0.024 && t % 0.012 > 0.007 ? 0.2 : 0.55));
  if (row === 2) return make(0.07, (t) => hp(0.7) * Math.exp(-t * 62) * 0.34);
  if (row === 3) return make(0.26, (t) => pluck(side.bass[step], t, 5) * 0.34 * Math.min(1, t * 400) * Math.min(1, (0.26 - t) * 60));
  return make(0.42, (t) => side.chords[step < 4 ? 0 : 1].reduce((s, f) => s + pluck(f, t, 3), 0) * 0.075 * Math.min(1, t * 300) * Math.min(1, (0.42 - t) * 20));
}

// Plays the bar at any speed, forwards or backwards. Browsers cannot run a buffer in reverse, so
// there is a flipped copy, and a change of direction swaps between the two.
function player() {
  const a = audio();
  const out = a.createGain(), eq = a.createAnalyser();
  eq.fftSize = 256;
  eq.smoothingTimeConstant = 0.72;
  out.gain.value = 0;
  out.connect(eq).connect(a.destination);
  const cache = new Map<string, Float32Array>();
  let loops: AudioBuffer[] = [], src: AudioBufferSourceNode | null = null, dir = 1;
  const start = (pos: number) => {
    src?.stop();
    src = a.createBufferSource();
    src.buffer = loops[dir > 0 ? 0 : 1];
    src.loop = true;
    src.connect(out);
    src.start(0, (dir > 0 ? pos : 1 - pos) * src.buffer.duration);
  };
  return {
    eq,
    load(side: Side, on: boolean[][], pos: number) {
      const n = Math.round((a.sampleRate * 240) / side.bpm), bar = new Float32Array(n);
      on.forEach((line, r) =>
        line.forEach((hit, s) => {
          if (!hit) return;
          const id = `${side.bpm} ${r} ${s}`, v = cache.get(id) ?? voice(a.sampleRate, r, s, side);
          cache.set(id, v);
          const at = Math.round((s * n) / 8);
          for (let i = 0; i < v.length; i++) bar[(at + i) % n] += v[i];
        }),
      );
      loops = [bar, Float32Array.from(bar).reverse()].map((d) => {
        const b = a.createBuffer(1, n, a.sampleRate);
        b.copyToChannel(d.map(Math.tanh), 0);
        return b;
      });
      start(pos);
    },
    // speed 1 is normal, negative is backwards.
    run(speed: number, pos: number, sync: boolean) {
      if (!src) return;
      const next = speed < 0 ? -1 : 1;
      if (Math.abs(speed) > 0.03 && (next !== dir || sync)) {
        dir = next;
        start(pos);
      }
      src.playbackRate.setTargetAtTime(Math.min(5, Math.abs(speed)), a.currentTime, 0.012);
      out.gain.setTargetAtTime(Math.min(0.5, Math.abs(speed) * 1.4), a.currentTime, 0.02);
    },
    hit(row: number, side: Side) {
      const v = voice(a.sampleRate, row, 0, side), b = a.createBuffer(1, v.length, a.sampleRate);
      const s = a.createBufferSource(), g = a.createGain();
      b.copyToChannel(v, 0);
      s.buffer = b;
      g.gain.value = 0.5;
      s.connect(g).connect(eq);
      s.start();
    },
    stop() {
      src?.stop();
      src = null;
      out.disconnect();
    },
  };
}

/* ---------- The room ---------- */

type Look = { x: number; y: number; k?: number; c: string; arms: "up" | "one" | "point" | "sign" | "phone"; hair: "short" | "bun" | "long" | "curly" | "cap" | "band"; seed: number };

const armShapes: Record<Look["arms"], Pt[][]> = {
  up: [[[-42, 74], [-84, 26], [-70, -58]], [[42, 74], [86, 20], [66, -66]]],
  one: [[[-42, 74], [-78, 116], [-48, 152]], [[42, 74], [80, 18], [78, -72]]],
  point: [[[-42, 74], [-92, 40], [-120, -28]], [[42, 74], [82, 112], [52, 150]]],
  sign: [[[-42, 74], [-80, 26], [-62, -60]], [[42, 74], [80, 26], [62, -60]]],
  phone: [[[-42, 74], [-76, 118], [-46, 150]], [[42, 74], [72, 24], [54, -50]]],
};

// One dancer in one neon marker, filled with the dark so whoever is in front covers whoever is behind.
function Dancer({ x, y, k = 1, c, arms, hair, seed }: Look) {
  const pen = { stroke: c, fill: night, fillStyle: "solid", sw: 4, seed } as const;
  const at = (d: string) => <path d={d} fill={c} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <RPoly points={[[-44, 56], [44, 56], [58, 260], [-58, 260]]} {...pen} />
      <path d={rough.hachure([[-40, 96], [42, 96], [52, 250], [-52, 250]], { seed, gap: 17, angle: seed % 2 ? -48 : 90 })} stroke={c} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
      {armShapes[arms].map((p, i) => (
        <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={rough.curve(p, { seed: seed + i, passes: 1 })} stroke={c} strokeWidth={26} />
          <path d={rough.curve(p, { seed: seed + i, passes: 1 })} stroke={night} strokeWidth={18} />
        </g>
      ))}
      {hair === "long" && at("M-36 -14Q-40 -48 0 -48Q40 -48 36 -14L42 62L20 58L-20 58L-42 62Z")}
      <REllipse cx={0} cy={4} w={66} h={76} {...pen} />
      {hair === "short" && at("M-34 -4Q-38 -46 2 -46Q38 -44 34 -4Q24 -24 -4 -20Q-26 -20 -34 -4Z")}
      {hair === "bun" && at("M-34 -6Q-34 -40 0 -40Q34 -40 34 -6Q18 -26 0 -26Q-18 -26 -34 -6ZM-15 -52a15 15 0 1 0 30 0a15 15 0 1 0 -30 0")}
      {hair === "long" && at("M-34 -4Q-36 -44 0 -44Q36 -44 34 -4Q22 -28 -2 -26Q-24 -26 -34 -4Z")}
      {hair === "curly" && at("M-34 0a14 14 0 0 1 -2 -24a16 16 0 0 1 18 -20a16 16 0 0 1 28 -4a16 16 0 0 1 24 18a14 14 0 0 1 0 28Q22 -24 0 -22Q-22 -22 -34 0Z")}
      {hair === "cap" && at("M-34 -12Q-32 -44 0 -44Q32 -44 34 -12L62 -8Q62 0 48 0L-34 -6Z")}
      {hair === "band" && (
        <>
          <RCurve points={[[-36, 4], [-34, -36], [0, -52], [34, -36], [36, 4]]} stroke={c} sw={5} seed={seed} />
          <RRect x={-46} y={-8} w={16} h={28} r={6} {...pen} fill={c} />
          <RRect x={30} y={-8} w={16} h={28} r={6} {...pen} fill={c} />
        </>
      )}
      <g fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round">
        <path d={seed % 3 ? "M-17 2q5 -7 10 0M7 2q5 -7 10 0" : "M-12 -1v5M12 -1v5"} />
      </g>
      <path d={seed % 4 ? "M-13 15Q0 34 13 15Z" : "M-7 20a7 8 0 1 0 14 0a7 8 0 1 0 -14 0"} fill={c} />
      {arms === "phone" && <RRect x={40} y={-92} w={30} h={48} r={6} {...pen} fill={c} />}
      {arms === "sign" && (
        <>
          <RRect x={-98} y={-146} w={196} h={84} {...pen} seed={seed + 2} />
          <text y={-108} textAnchor="middle" style={{ fill: c, fontSize: 27, fontWeight: 700 }}>
            one more
          </text>
          <text y={-80} textAnchor="middle" style={{ fill: c, fontSize: 27, fontWeight: 700 }}>
            song!
          </text>
        </>
      )}
    </g>
  );
}

const back: Look[] = [60, 205, 345, 480, 640, 800, 945, 1090, 1235, 1380].map((x, i) => ({
  x,
  y: 150 + ((i * 37) % 26),
  k: 0.78,
  c: Object.values(neon)[(i * 2 + 1) % 5],
  arms: (["up", "one", "phone", "up", "point"] as const)[i % 5],
  hair: (["curly", "short", "bun", "cap", "long", "band"] as const)[(i * 5 + 2) % 6],
  seed: i + 20,
}));
const front: Look[] = [
  { x: 128, y: 214, c: neon.cyan, arms: "up", hair: "long", seed: 2 },
  { x: 288, y: 236, c: neon.yellow, arms: "phone", hair: "cap", seed: 3 },
  { x: 432, y: 210, c: neon.pink, arms: "one", hair: "curly", seed: 5 },
  { x: 590, y: 240, c: neon.lime, arms: "point", hair: "short", seed: 4 },
  { x: 746, y: 236, c: neon.orange, arms: "sign", hair: "bun", seed: 7 },
  { x: 910, y: 222, c: neon.cyan, arms: "one", hair: "band", seed: 9 },
  { x: 1058, y: 240, c: neon.pink, arms: "up", hair: "short", seed: 10 },
  { x: 1204, y: 212, c: neon.yellow, arms: "up", hair: "long", seed: 8 },
  { x: 1352, y: 236, c: neon.lime, arms: "one", hair: "cap", seed: 13 },
];
const crowd = [back, front.filter((_, i) => i % 2 === 0), front.filter((_, i) => i % 2)].map((people, i) => (
  <svg key={i} className={`tt-crowd tt-crowd--${i}`} viewBox="0 0 1440 460" aria-hidden="true">
    {people.map((p) => (
      <Dancer key={p.seed} {...p} />
    ))}
  </svg>
));

const lamps = [neon.pink, neon.cyan, neon.yellow, neon.lime, neon.pink];
const truss = (
  <svg className="tt-truss" viewBox="0 0 1440 96" aria-hidden="true">
    <path d={rough.line(-20, 10, 1460, 12, { seed: 2 }) + rough.line(-20, 40, 1460, 38, { seed: 3 }) + rough.polygon(Array.from({ length: 38 }, (_, i): Pt => [i * 40 - 20, i % 2 ? 12 : 38]), { seed: 4, open: true, passes: 1 })} stroke="#8a83b8" strokeWidth={3} fill="none" strokeLinecap="round" />
    {lamps.map((c, i) => (
      <g key={i} transform={`translate(${144 + i * 288} 40) rotate(${(2 - i) * 7})`}>
        <RLine x1={0} y1={0} x2={0} y2={14} stroke="#8a83b8" sw={5} seed={i + 1} />
        <RPoly points={[[-17, 12], [17, 12], [24, 50], [-24, 50]]} fill={night} fillStyle="solid" stroke={c} sw={3.5} seed={i + 5} />
        <REllipse cx={0} cy={50} w={48} h={14} fill={c} fillStyle="solid" stroke={c} sw={3} seed={i + 9} />
      </g>
    ))}
  </svg>
);

const COLS = 8;
const rest = [0.45, 0.72, 0.95, 0.62, 0.84, 0.5, 0.66, 0.34];
// Two screens on light stands, like a real mobile DJ rig, showing the sound.
function Screen({ side }: { side: "left" | "right" }) {
  return (
    <div className={`tt-tv tt-tv--${side}`} aria-hidden="true">
      <svg className="svg" viewBox="0 0 300 430">
        {[60, 220].map((x) => (
          <path key={x} d={rough.line(x, 190, x, 430, { seed: x }) + rough.line(x + 24, 190, x + 24, 430, { seed: x + 1 }) + rough.polygon(Array.from({ length: 13 }, (_, i): Pt => [x + (i % 2) * 24, 190 + i * 20]), { seed: x + 2, open: true, passes: 1 })} stroke="#8a83b8" strokeWidth={3} fill="none" />
        ))}
        <RRect x={6} y={6} w={288} h={184} r={14} fill="#0b0818" fillStyle="solid" stroke="#f1eeff" sw={4} seed={side.length} />
      </svg>
      <div className="tt-bars">
        {rest.map((h, i) => (
          <svg key={i} viewBox="0 0 24 150" preserveAspectRatio="none" style={{ clipPath: `inset(${(1 - h) * 100}% 0 0 0)` }}>
            {Array.from({ length: 9 }, (_, j) => (
              <RRect key={j} x={2} y={134 - j * 16.4} w={20} h={11} fill={j > 6 ? neon.pink : j > 4 ? neon.yellow : neon.cyan} fillStyle="solid" stroke="none" seed={i * 9 + j} />
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}

/* ---------- The deck ---------- */

const groove = [372, 350, 330, 306, 284, 262, 238, 216, 196].map((w, i) => rough.ellipse(200, 200, w, w, { seed: i + 3, passes: 1, rough: 0.5 })).join("");
const strobe = Array.from({ length: 48 }, (_, i) => [Math.cos, Math.sin].map((f) => (200 + 193 * f((i / 24) * Math.PI)).toFixed(1)).join(" ")).map((p) => `M${p}h0.1`).join("");

function Record({ side }: { side: Side }) {
  return (
    <svg className="svg" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx={200} cy={200} r={197} fill="#34305a" />
      <path d={strobe} stroke="#f1eeff" strokeWidth={5} strokeLinecap="round" />
      <REllipse cx={200} cy={200} w={376} h={376} fill="#0a0813" fillStyle="solid" stroke="#0a0813" sw={3} seed={2} />
      <path d={groove} fill="none" stroke="#ffffff" strokeOpacity={0.17} strokeWidth={2} />
      <path d="M200 16L206 88M352 306L300 264" stroke={side.color} strokeWidth={7} strokeLinecap="round" />
      <REllipse cx={200} cy={200} w={158} h={158} fill={side.color} fillStyle="solid" stroke={side.color} sw={4} seed={5} />
      <path id="tt-label" d="M200 200m-58 0a58 58 0 1 1 116 0a58 58 0 1 1 -116 0" fill="none" />
      <text style={{ fill: night, fontSize: 18, fontWeight: 700 }}>
        <textPath href="#tt-label" textLength={352}>
          {side.name}
        </textPath>
      </text>
      <REllipse cx={200} cy={200} w={76} h={76} stroke={night} sw={2.5} seed={6} />
      <path d="M184 182L224 200L184 218Z" fill={night} />
      <circle cx={200} cy={200} r={6} fill="#f1eeff" />
    </svg>
  );
}

const plinth = (
  <svg className="tt-plinth" viewBox="0 0 520 470" aria-hidden="true">
    <rect x={6} y={6} width={508} height={458} rx={26} fill="#221b42" />
    <RRect x={6} y={6} w={508} h={458} r={26} stroke={neon.pink} sw={4} seed={3} rough={1.6} />
    <REllipse cx={455} cy={76} w={78} h={78} fill="#120d24" fillStyle="solid" stroke="#8a83b8" sw={3.5} seed={4} />
    <REllipse cx={30} cy={30} w={16} h={16} stroke="#8a83b8" sw={2.5} seed={6} />
    <RLine x1={26} y1={27} x2={34} y2={33} stroke="#8a83b8" sw={2.5} seed={7} />
  </svg>
);
const arm = (
  <svg className="svg" viewBox="0 0 120 330" aria-hidden="true">
    <path d={rough.curve([[60, 40], [60, 170], [48, 236], [24, 286]], { seed: 3, passes: 1 })} fill="none" stroke="#120d24" strokeWidth={15} strokeLinecap="round" />
    <path d={rough.curve([[60, 40], [60, 170], [48, 236], [24, 286]], { seed: 3, passes: 1 })} fill="none" stroke="#f1eeff" strokeWidth={8} strokeLinecap="round" />
    <RRect x={44} y={2} w={32} h={26} r={6} fill="#8a83b8" fillStyle="solid" stroke="#120d24" sw={3} seed={5} />
    <REllipse cx={60} cy={48} w={36} h={36} fill="#f1eeff" fillStyle="solid" stroke="#120d24" sw={3} seed={6} />
    <RPoly points={[[32, 262], [46, 270], [22, 318], [4, 308]]} fill={neon.pink} fillStyle="solid" stroke="#120d24" sw={3} seed={7} />
  </svg>
);

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// You are the DJ: the room and the crowd in front, the deck under your hands.
export function Turntable({ children }: { children: React.ReactNode }) {
  const [motor, setMotor] = useState(false);
  const [side, setSide] = useState(0);
  const [on, setOn] = useState(sides[0].beat);
  const [pitch, setPitch] = useState(1);
  const room = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const sound = useRef<ReturnType<typeof player> | null>(null);
  const spin = useRef({ turn: 0, v: 0, held: false, last: 0, angle: 0, sync: false, hop: 0, flash: 0, wild: 0, step: -1 });
  const wake = useRef(() => {});
  const live = useRef({ motor, on, pitch, side });
  live.current = { motor, on, pitch, side };

  const engine = () => {
    if (!sound.current) {
      sound.current = player();
      sound.current.load(sides[side], on, spin.current.turn);
    }
    return sound.current;
  };

  useEffect(() => sound.current?.load(sides[side], on, spin.current.turn), [side, on]);

  useEffect(() => {
    const el = room.current!, calm = still(), s = spin.current;
    const tvs = [...el.querySelectorAll<SVGElement>(".tt-bars svg")];
    const beams = [...el.querySelectorAll<HTMLElement>(".tt-beam")];
    const people = [...el.querySelectorAll<SVGElement>(".tt-crowd")];
    const head = el.querySelector<HTMLElement>(".tt-head")!;
    const levels = new Uint8Array(128), edges = [0, 1, 2, 4, 7, 12, 22, 42, 80];
    let raf = 0, last = 0, seen = true, time = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000), { motor, on, pitch, side } = live.current;
      last = now;
      if (!s.held) {
        const target = motor ? pitch : 0;
        s.v += (target - s.v) * (1 - Math.exp(-dt * (motor ? 3.2 : 1.3)));
        s.turn += s.v * dt * (sides[side].bpm / 240);
      } else if (now - s.last > 60) s.v *= 0.6;
      const pos = ((s.turn % 1) + 1) % 1, step = Math.floor(pos * 8) % 8;
      sound.current?.run(s.v, pos, s.sync);
      s.sync = false;
      disc.current!.style.transform = `rotate(${s.turn * 360}deg)`;
      if (step !== s.step && Math.abs(s.v) > 0.05) {
        s.step = step;
        head.style.transform = `translateX(${step * 100}%)`;
        if (on[0][step]) s.hop = 1;
        if (on[1][step]) s.flash = 1;
      }
      if (seen && !calm) {
        time += dt * Math.min(1.5, Math.abs(s.v));
        s.hop *= Math.exp(-dt * 6);
        s.flash *= Math.exp(-dt * 5);
        s.wild *= Math.exp(-dt * 0.9);
        sound.current?.eq.getByteFrequencyData(levels);
        tvs.forEach((t, i) => {
          const b = i % COLS, col = i < COLS ? b : COLS - 1 - b;
          let m = 0;
          for (let k = edges[col]; k < edges[col + 1]; k++) m = Math.max(m, levels[k]);
          t.style.clipPath = `inset(${100 - Math.max(6, (m / 255) ** 1.5 * 112)}% 0 0 0)`;
        });
        beams.forEach((b, i) => {
          b.style.transform = `rotate(${(2 - i) * 9 + Math.sin(time * 1.4 + i * 1.7) * 15}deg)`;
          b.style.opacity = String(0.3 + 0.7 * (i % 2 ? s.flash : s.hop));
        });
        people.forEach((p, i) => (p.style.transform = `translateY(${-(i === 2 ? s.flash * 22 : s.hop * [14, 26][i]) - Math.abs(Math.sin(now / 90 + i)) * 44 * s.wild}px)`));
      }
      const idle = !motor && !s.held && Math.abs(s.v) < 0.004 && s.wild < 0.02;
      if (idle) s.v = 0;
      raf = idle ? 0 : requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) setMotor(false);
    });
    io.observe(el);
    const hide = () => document.hidden && setMotor(false);
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      document.removeEventListener("visibilitychange", hide);
      sound.current?.stop();
      sound.current = null;
    };
  }, []);

  const toggle = () => {
    engine();
    setMotor((m) => !m);
    wake.current();
  };

  const angleOf = (x: number, y: number) => {
    const b = disc.current!.parentElement!.getBoundingClientRect();
    return Math.atan2(y - b.y - b.height / 2, x - b.x - b.width / 2) / (2 * Math.PI);
  };
  const drag = useDrag({
    threshold: 4,
    onStart: (e) => {
      engine();
      Object.assign(spin.current, { held: true, angle: angleOf(e.clientX, e.clientY), last: performance.now() });
      wake.current();
    },
    onMove: ({ x, y }) => {
      const s = spin.current, a = angleOf(x, y), now = performance.now();
      const d = a - s.angle - Math.round(a - s.angle), dt = Math.max(4, now - s.last) / 1000;
      s.v += (d / dt / (sides[side].bpm / 240) - s.v) * 0.5;
      s.turn += d;
      s.angle = a;
      s.last = now;
    },
    onEnd: () => Object.assign(spin.current, { held: false, sync: true }),
  });

  const nudge = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    engine();
    spin.current.v = e.key === "ArrowLeft" ? -2.6 : 3.2;
    wake.current();
  };

  const horn = () => {
    [0, 0.17, 0.34].forEach((at, i) => tone([466, 588, 700], { at, length: i === 2 ? 0.6 : 0.12, gain: 0.05, type: "sawtooth" }));
    spin.current.wild = 1;
    wake.current();
  };

  return (
    <div ref={room} className="tt" style={{ "--side": sides[side].color } as React.CSSProperties}>
      {truss}
      <div className="tt-beams" aria-hidden="true">
        {lamps.map((c, i) => (
          <i key={i} className="tt-beam" style={{ "--c": c, "--x": `${10 + i * 20}%`, "--r": `${(2 - i) * 11}deg` } as React.CSSProperties} />
        ))}
      </div>
      <Screen side="left" />
      <Screen side="right" />
      {children}
      <div className="tt-floor" aria-hidden="true">
        {crowd}
      </div>
      <section className="tt-deck" aria-labelledby="tt-title">
        <div className="tt-top">
          <h2 id="tt-title" className="heading">
            You’re on the decks
          </h2>
          <p className="note">
            go on, scratch it
            <svg viewBox="0 0 70 56" aria-hidden="true">
              <RArrow points={[[64, 8], [30, 12], [10, 48]]} stroke="var(--ink)" sw={2.5} seed={4} />
            </svg>
          </p>
        </div>
        <div className="tt-player">
          {plinth}
          <button type="button" className="tt-platter" aria-label="Record. Drag it, or press the left and right arrows, to scratch. Press Enter to start or stop." aria-pressed={motor} onClick={toggle} onKeyDown={nudge} {...drag}>
            <div ref={disc} key={side} className="tt-disc">
              <Record side={sides[side]} />
            </div>
          </button>
          <div className="tt-arm" data-on={motor}>
            {arm}
          </div>
          <button type="button" className="gr-btn tt-play" onClick={toggle}>
            <span>{motor ? "Stop" : "Play"}</span>
          </button>
          <label className="tt-pitch">
            <span className="caption">slow</span>
            <input type="range" min={0.7} max={1.3} step={0.01} value={pitch} aria-label="Speed" onChange={(e) => setPitch(Number(e.target.value))} />
            <span className="caption">fast</span>
          </label>
        </div>
        <div className="tt-machine">
          <fieldset className="tt-crate">
            <legend className="note">Pick a record</legend>
            {sides.map((r, i) => (
              <label key={r.name} style={{ "--c": r.color } as React.CSSProperties}>
                <input
                  type="radio"
                  name="record"
                  checked={i === side}
                  onChange={() => {
                    setSide(i);
                    setOn(r.beat);
                  }}
                />
                <span>{r.name}</span>
              </label>
            ))}
          </fieldset>
          <div className="tt-grid" role="group" aria-label="Beat maker">
            <div className="tt-track" aria-hidden="true">
              <i className="tt-head" />
            </div>
            {rows.map((name, r) => (
              <div key={name} className="tt-row" style={{ "--c": inks[r] } as React.CSSProperties}>
                <button type="button" className="tt-name" aria-label={`Hear the ${name.toLowerCase()}`} onClick={() => engine().hit(r, sides[side])}>
                  {name}
                </button>
                {on[r].map((hit, i) => (
                  <button key={i} type="button" className="tt-pad" aria-label={`${name}, step ${i + 1}`} aria-pressed={hit} onClick={() => setOn((now) => now.map((line, k) => (k === r ? line.map((v, j) => (j === i ? !v : v)) : line)))} />
                ))}
              </div>
            ))}
          </div>
          <div className="tt-extras">
            <p className="note">Tap the squares to change the beat. The clients are real. I made up the beats.</p>
            <button type="button" className="tt-horn" onClick={horn}>
              air horn
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
