"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as rough from "@/lib/rough";
import type { Pt } from "@/lib/rough";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "../ink/Rough";
import "./press.css";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Pause, circle, play ---------- */

const moods = [
  { name: "pause", note: "to take a deep breath", ms: 8000 },
  { name: "circle", note: "to reflect", ms: 3600 },
  { name: "play", note: "to live your best life", ms: 3200 },
] as const;
type Mood = (typeof moods)[number];

function Key({ name }: { name: Mood["name"] }) {
  const pen = { stroke: "var(--ink)", fill: "var(--ink)", sw: 7, gap: 6.5, rough: 1.4 };
  return (
    <svg className="svg" viewBox="0 0 200 200" aria-hidden="true">
      {name === "pause" && (
        <>
          <RRect x={26} y={20} w={56} h={160} seed={4} {...pen} />
          <RRect x={114} y={20} w={56} h={160} seed={9} {...pen} />
        </>
      )}
      {name === "circle" && <REllipse cx={100} cy={100} w={166} h={166} seed={6} {...pen} />}
      {name === "play" && <RPoly points={[[36, 16], [182, 100], [36, 184]]} seed={12} {...pen} />}
    </svg>
  );
}

// A burst of the logo's three shapes, thrown from the play button.
function confetti(canvas: HTMLCanvasElement, x: number, y: number) {
  const c = canvas.getContext("2d")!;
  const dpr = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  c.scale(dpr, dpr);
  const colors = ["#ffffff", "#ff4b3e", "#ffd43b", "#4dabf7", "#69db7c"];
  const bits = Array.from({ length: 150 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.random() - 0.35) * 2.2, v = 500 + Math.random() * 1100;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, w: (Math.random() - 0.5) * 12, s: 7 + Math.random() * 15, k: i % 3, c: colors[i % colors.length] };
  });
  let last = performance.now(), raf = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.03, (now - last) / 1000);
    last = now;
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of bits) {
      b.vy += 1300 * dt;
      b.vx *= 0.99;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += b.w * dt;
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.r);
      c.fillStyle = b.c;
      c.beginPath();
      if (b.k === 0) {
        c.rect(-b.s, -b.s, b.s * 0.7, b.s * 2);
        c.rect(b.s * 0.3, -b.s, b.s * 0.7, b.s * 2);
      } else if (b.k === 1) c.arc(0, 0, b.s, 0, 7);
      else {
        c.moveTo(-b.s, -b.s);
        c.lineTo(b.s, 0);
        c.lineTo(-b.s, b.s);
      }
      c.fill();
      c.restore();
    }
    if (bits.some((b) => b.y < innerHeight + 40)) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

// The name, three rows tall. Each shape is a button that does its word to the whole page.
export function Mantra({ children }: { children: React.ReactNode }) {
  const [mood, setMood] = useState<Mood | null>(null);
  const from = useRef({ x: 0, y: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!mood) return;
    const main = document.getElementById("main")!;
    const stop = () => setMood(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && stop();
    const timer = setTimeout(stop, still() ? 3000 : mood.ms);
    const moves: Animation[] = [];
    let end: (() => void) | undefined;
    if (!still() && mood.name === "circle") {
      const easing = "cubic-bezier(0.7,0,0.2,1)";
      moves.push(main.animate([{ transform: "scaleX(1)", easing }, { transform: "scaleX(-1)", offset: 0.24 }, { transform: "scaleX(-1)", offset: 0.76, easing }, { transform: "scaleX(1)" }], mood.ms));
    }
    if (!still() && mood.name === "play") {
      [...main.children].forEach((el, i) => {
        moves.push(el.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -26px", rotate: i % 2 ? "0.8deg" : "-0.8deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 440, iterations: 6, delay: i * 60, easing: "ease-in-out" }));
      });
      dispatchEvent(new CustomEvent("pcp-dance"));
      end = confetti(canvas.current!, from.current.x, from.current.y);
    }
    addEventListener("keydown", onKey);
    if (mood.name === "pause") addEventListener("pointerdown", stop);
    return () => {
      clearTimeout(timer);
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", stop);
      moves.forEach((m) => m.cancel());
      end?.();
    };
  }, [mood]);

  const press = (m: Mood, e: React.MouseEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    from.current = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    if (m.name === "pause") tone([110, 165], { length: 3.6, gain: 0.05 });
    if (m.name === "circle") [523, 659, 784, 659, 523].forEach((f, i) => tone([f], { at: i * 0.16, length: 0.4, gain: 0.05 }));
    if (m.name === "play") [392, 523, 659, 1047].forEach((f, i) => tone([f, f * 1.5], { at: i * 0.09, length: 0.22, gain: 0.05, type: "triangle" }));
    setMood(m);
  };

  return (
    <div className="pcp-hero">
      <p className="note pcp-hint">
        go on, press one
        <svg viewBox="0 0 90 60" aria-hidden="true">
          <RArrow points={[[84, 10], [44, 14], [14, 50]]} stroke="var(--ink)" sw={2.5} seed={3} />
        </svg>
      </p>
      <div className="pcp-keys">
        {moods.map((m) => (
          <button key={m.name} type="button" className="pcp-key" aria-label={`${m.name} ${m.note}`} onClick={(e) => press(m, e)}>
            <Key name={m.name} />
          </button>
        ))}
      </div>
      {children}
      <p className="sr-only" role="status">
        {mood && `${mood.name} ${mood.note}`}
      </p>
      {mood &&
        createPortal(
          <div className={`pcp-mood pcp-mood--${mood.name}`} aria-hidden="true">
            {mood.name === "pause" && (
              <div className="pcp-breath">
                <Key name="pause" />
                <span>breathe in</span>
                <span>breathe out</span>
              </div>
            )}
            {mood.name === "circle" && <i style={{ left: from.current.x, top: from.current.y }} />}
            {mood.name === "play" && <canvas ref={canvas} />}
            <p>{`${mood.name} ${mood.note}`}</p>
          </div>,
          document.body,
        )}
    </div>
  );
}

/* ---------- The print shop ---------- */

const shirts = { white: "#f4f1ea", black: "#1b1b1c", gray: "#a5a8ad", yellow: "#ffcf33" };
const inks = { red: "#ff4b3e", black: "#121212", white: "#ffffff", blue: "#2f7bff", green: "#1fb45a" };
type Shirt = keyof typeof shirts;
type Ink = keyof typeof inks;
type Hung = { id: number; shirt: Shirt; ink: Ink; src?: string };

// The logo in its own units: two bars, a circle and a triangle, 172 by 54, with a 5 unit margin.
const LOGO = { w: 182, h: 64, k: 4 };
const inside = (x: number, y: number) => {
  const bar = (l: number) => Math.max(l - x, x - l - 17, -y, y - 54);
  const play = Math.max(129 - x, (x - 129) * 0.532 + Math.abs(y - 27) * 0.847 - 22.87);
  return Math.min(bar(0), bar(26), Math.hypot(x - 86, y - 27) - 27, play);
};

const grain = Float32Array.from({ length: 65536 }, rough.rng(41));
function fuzz(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const at = (i: number, j: number) => grain[((j & 255) << 8) | (i & 255)];
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
}

// Ink on cloth, a row at a time. Around 1 is a clean pull, below it the ink runs dry and streaks,
// above it the ink floods and creeps past the stencil.
function printRows(c: CanvasRenderingContext2D, rows: Float32Array, from: number, to: number, ink: Ink, seed: number) {
  const w = LOGO.w * LOGO.k, n = to - from;
  if (n <= 0) return;
  const img = c.createImageData(w, n);
  const rgb = [1, 3, 5].map((i) => parseInt(inks[ink].slice(i, i + 2), 16));
  for (let j = 0; j < n; j++) {
    const py = from + j, amount = rows[py];
    if (!amount) continue;
    for (let px = 0; px < w; px++) {
      const edge = inside(px / LOGO.k - 5, py / LOGO.k - 5) + (fuzz(px * 0.09 + seed, py * 0.09) - 0.5) * 0.9 - Math.max(0, amount - 1) * 9 * fuzz(px * 0.05 + seed, py * 0.03);
      if (edge > 0.5) continue;
      const streak = fuzz(px * 0.11 + seed, py * 0.012) * 0.55 + fuzz(px * 0.3, py * 0.22 + seed) * 0.33 + (((px >> 1) + (py >> 1)) % 2) * 0.1;
      const wet = Math.min(1, Math.max(0, (amount * 1.2 - streak) * 5)) * (fuzz(px * 0.8 + seed, py * 0.8) > 0.93 ? 0.55 : 1);
      const body = 0.93 + fuzz(px * 0.06, py * 0.05 + seed) * 0.12;
      const i = (j * w + px) * 4;
      for (let k = 0; k < 3; k++) img.data[i + k] = Math.min(255, rgb[k] * body);
      img.data[i + 3] = 255 * wet * Math.min(1, 0.5 - edge);
    }
  }
  c.putImageData(img, 0, from);
}

function verdict(rows: Float32Array, shirt: Shirt, ink: Ink) {
  const used = rows.filter(Boolean);
  const dry = used.filter((v) => v < 0.72).length / used.length, flood = used.filter((v) => v > 1.15).length / used.length;
  if (shirt === ink) return `${shirt[0].toUpperCase() + shirt.slice(1)} on ${ink}. Bold choice.`;
  if (dry > 0.55) return "Too fast! A bit patchy, but it’s got charm.";
  if (dry > 0.12 && flood > 0.12) return "Fast, then slow. Yours is one of a kind.";
  if (dry > 0.12) return "A little dry in that spot. Slow and steady.";
  if (flood > 0.4) return "Slow pull, plenty of ink. Very bold edges.";
  return "One smooth pull. Keep that one.";
}

const TEE: Pt[] = [[228, 20], [150, 44], [20, 170], [86, 246], [140, 200], [130, 660], [470, 660], [460, 200], [514, 246], [580, 170], [450, 44], [372, 20]];

function Tee({ shirt, seed = 1, children }: { shirt: Shirt; seed?: number; children?: React.ReactNode }) {
  const dark = shirt === "black";
  const line = dark ? "#ffffff" : "#121212", fold = dark ? "#ffffff55" : "#1212124d";
  return (
    <g>
      <path d={`M${TEE.map((p) => p.join(" ")).join("L")}Q300 104 228 20Z`} fill={shirts[shirt]} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={rough.hachure([[146, 210], [214, 230], [190, 640], [134, 640]], { seed, gap: 17, angle: -62 })} stroke={fold} strokeWidth={4} />
        <path d={rough.hachure([[30, 172], [76, 136], [120, 216], [88, 240]], { seed: seed + 3, gap: 14, angle: -60 })} stroke={fold} strokeWidth={4} />
        <path d={rough.curve([[452, 250], [424, 330], [440, 420]], { seed }) + rough.curve([[396, 600], [420, 560], [462, 540]], { seed: seed + 1 }) + rough.curve([[150, 44], [168, 110], [140, 200]], { seed: seed + 2 }) + rough.curve([[450, 44], [432, 110], [460, 200]], { seed: seed + 4 })} stroke={fold} strokeWidth={3.5} />
        <path d={rough.line(134, 640, 468, 642, { seed, passes: 1 }) + rough.line(34, 158, 100, 232, { seed, passes: 1 }) + rough.line(566, 158, 500, 232, { seed, passes: 1 })} stroke={fold} strokeWidth={3} strokeDasharray="8 9" />
        <path d={rough.polygon(TEE, { seed, rough: 1.6, open: true })} stroke={line} strokeWidth={5} />
        <path d={rough.curve([[228, 20], [256, 58], [300, 72], [344, 58], [372, 20]], { seed }) + rough.curve([[212, 26], [248, 76], [300, 92], [352, 76], [388, 26]], { seed: seed + 1 })} stroke={line} strokeWidth={4} />
      </g>
      {children}
    </g>
  );
}

// The shirts already on the line: the same logo, printed clean.
function Print({ ink }: { ink: Ink }) {
  const pen = { stroke: inks[ink], fill: inks[ink], sw: 7, gap: 6, rough: 0.8 };
  return (
    <g transform="translate(155 236) scale(1.686)">
      <RRect x={0} y={0} w={17} h={54} seed={3} {...pen} />
      <RRect x={26} y={0} w={17} h={54} seed={8} {...pen} />
      <REllipse cx={86} cy={27} w={52} h={52} seed={5} {...pen} />
      <RPoly points={[[130, 1], [170, 27], [130, 53]]} seed={7} {...pen} />
    </g>
  );
}

const samples: Hung[] = [
  { id: 1, shirt: "black", ink: "white" },
  { id: 2, shirt: "white", ink: "black" },
  { id: 3, shirt: "yellow", ink: "black" },
  { id: 4, shirt: "gray", ink: "red" },
];
const PEGS = 5;
const sag = (x: number) => 26 + 74 * (1 - (2 * x - 1) ** 2);

// A clothesline the width of the page. Shirts are little pendulums that swing as the pointer goes by.
function Line({ hung }: { hung: Hung[] }) {
  const box = useRef<HTMLDivElement>(null);
  const kick = useRef<(x: number | null, force: number) => void>(() => {});

  useEffect(() => {
    if (still()) return;
    const swing = new Map<Element, { a: number; v: number }>();
    let raf = 0, last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      let moving = false;
      for (const [el, s] of swing) {
        s.v += (-s.a * 46 - s.v * 1.5) * dt;
        s.a += s.v * dt;
        if (Math.abs(s.a) + Math.abs(s.v) * 0.1 < 0.05) s.a = s.v = 0;
        else moving = true;
        (el as HTMLElement).style.rotate = `${s.a}deg`;
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    kick.current = (x, force) => {
      for (const el of box.current?.querySelectorAll(".pcp-hung") ?? []) {
        const b = el.getBoundingClientRect();
        if (x !== null && (x < b.left || x > b.right)) continue;
        const s = swing.get(el) ?? { a: 0, v: 0 };
        s.v = Math.max(-130, Math.min(130, s.v + force * (x === null && Math.random() < 0.5 ? -1 : 1)));
        swing.set(el, s);
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const dance = () => kick.current(null, 130);
    addEventListener("pcp-dance", dance);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pcp-dance", dance);
    };
  }, []);

  useEffect(() => kick.current(null, 60), [hung]);

  return (
    <div ref={box} className="pcp-line" aria-hidden="true" onPointerMove={(e) => kick.current(e.clientX, -e.movementX * 2.4)}>
      <svg className="pcp-rope" viewBox="0 0 1000 110" preserveAspectRatio="none">
        <path d={rough.curve(Array.from({ length: 13 }, (_, i): Pt => [(i / 12) * 1000, sag(i / 12)]), { seed: 4, rough: 0.9 })} />
      </svg>
      {hung.length < PEGS && (
        <p className="note pcp-next">
          <svg viewBox="0 0 160 40" aria-hidden="true">
            <RRect x={20} y={8} w={12} h={34} r={3} {...solid("#e9c48f", "#121212", 2)} seed={3} />
            <RRect x={120} y={0} w={12} h={34} r={3} {...solid("#e9c48f", "#121212", 2)} seed={6} />
          </svg>
          yours goes here
        </p>
      )}
      {hung.map((h, i) => {
        // Five fit across a wide page. A phone shows the newest three.
        const x = (i + 0.5) / PEGS, near = 0.84 - (hung.length - 1 - i) * 0.34;
        return (
          <div key={h.id} className="pcp-peg" style={{ "--x": x, "--sag": `${sag(x)}px`, "--near": near, "--near-sag": `${sag(near)}px` } as React.CSSProperties}>
            <div className="pcp-hung">
              <svg className="svg" viewBox="0 0 600 690">
                <Tee shirt={h.shirt} seed={(h.id % 40) + 2}>
                  {h.src ? <image href={h.src} x={147} y={228} width={307} height={108} /> : <Print ink={h.ink} />}
                </Tee>
                {[178, 422].map((px) => (
                  <RRect key={px} x={px - 11} y={-22} w={22} h={74} r={5} seed={px} fill="#e9c48f" fillStyle="solid" stroke="#121212" sw={4} />
                ))}
              </svg>
              {h.src && <span className="note pcp-wet">wet!</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// The bench is drawn in a 1120 by 800 space.
const BLADE = { top: 226, travel: 384 };
const PRINT = { x: 395, y: 300, w: 330, h: 116 };
const pct = (x: number, y: number, w: number, h: number) => ({ left: `${x / 11.2}%`, top: `${y / 8}%`, width: `${w / 11.2}%`, height: `${h / 8}%` });
const solid = (fill: string, stroke = "#121212", sw = 3.5) => ({ fill, stroke, sw, fillStyle: "solid" }) as const;

const wood = solid("#efe3cc");
const table = (
  <svg className="svg" viewBox="0 0 1120 800" aria-hidden="true">
    <rect x={12} y={12} width={1096} height={776} rx={88} fill="#1a1918" />
    <RRect x={12} y={12} w={1096} h={776} r={88} stroke="#ffffff" sw={3.5} rough={2.2} seed={4} />
    <g fill="none" strokeLinecap="round">
      <path stroke="#ffffff2e" strokeWidth={2.5} d={[132, 246, 372, 498, 622, 720].map((y, i) => rough.curve([[34, y], [200, y + 9 * (i % 2 ? 1 : -1)], [320, y + 2]], { seed: i + 2, passes: 1 }) + rough.curve([[800, y - 4], [940, y + 8 * (i % 2 ? -1 : 1)], [1086, y]], { seed: i + 9, passes: 1 })).join("")} />
      <path stroke="#ffffff2e" strokeWidth={2.5} d={rough.ellipse(196, 560, 60, 18, { seed: 4 }) + rough.ellipse(196, 560, 28, 7, { seed: 5 }) + rough.ellipse(1000, 330, 46, 14, { seed: 6 })} />
    </g>
    {/* Scissors, a rag and a roll of tape */}
    <g transform="translate(262 470) rotate(14)">
      <RPoly points={[[-10, 40], [2, -150], [14, 40]]} {...solid("#d9dcdf", "#ffffff", 3)} seed={2} />
      <RPoly points={[[-6, 40], [30, -140], [18, 48]]} {...solid("#aeb3b8", "#ffffff", 3)} seed={3} />
      <REllipse cx={6} cy={34} w={12} h={12} {...solid("#1a1918", "#ffffff", 2.5)} seed={4} />
      <REllipse cx={-26} cy={88} w={54} h={78} stroke="#ff4b3e" sw={13} rough={0.6} seed={5} />
      <REllipse cx={42} cy={92} w={50} h={72} stroke="#ff4b3e" sw={13} rough={0.6} seed={6} />
    </g>
    <g transform="translate(6 44)">
    <RPoly points={[[60, 640], [104, 604], [150, 622], [196, 596], [228, 640], [214, 690], [160, 706], [112, 694], [70, 704]]} {...solid("#e8e6e0")} rough={2.4} seed={9} />
    <path fill="none" stroke="#12121266" strokeWidth={3} strokeLinecap="round" d={rough.curve([[92, 640], [130, 656], [160, 638]], { seed: 1 }) + rough.curve([[150, 622], [158, 660], [140, 690]], { seed: 2 }) + rough.curve([[196, 610], [184, 650], [206, 680]], { seed: 3 })} />
    <path fill="none" stroke="#ff4b3e" strokeWidth={9} strokeLinecap="round" d={rough.hachure([[106, 640], [146, 630], [140, 672], [112, 680]], { seed: 3, gap: 11 })} />
    <path fill="none" stroke="#2f7bff" strokeWidth={8} strokeLinecap="round" d={rough.hachure([[168, 650], [204, 634], [200, 676], [176, 686]], { seed: 8, gap: 12 })} />
    </g>
    <path fill="none" stroke="var(--wet)" strokeWidth={15} strokeLinecap="round" d={rough.hachure([[856, 400], [930, 372], [962, 470], [886, 494]], { seed: 8, gap: 15, angle: 24 })} />
    <g transform="translate(1010 392) rotate(36)">
      <RRect x={-22} y={8} w={44} h={92} r={8} {...solid("#d9dcdf")} seed={5} />
      <RRect x={-20} y={62} w={40} h={38} r={6} fill="var(--wet)" fillStyle="solid" stroke="none" seed={5} />
      <RRect x={-9} y={-30} w={18} h={42} {...solid("#aeb3b8")} seed={6} />
      <RRect x={-14} y={-128} w={28} h={104} r={12} {...wood} seed={7} />
    </g>
    <REllipse cx={982} cy={632} w={150} h={142} {...solid("#e9d9b0")} seed={2} />
    <REllipse cx={982} cy={632} w={92} h={86} {...solid("#1a1918")} seed={7} />
    <path fill="none" stroke="#1212124d" strokeWidth={3} d={rough.ellipse(982, 632, 122, 115, { seed: 5 })} />
    <RPoly points={[[1046, 594], [1088, 560], [1100, 582], [1056, 616]]} {...solid("#e9d9b0")} seed={6} />
  </svg>
);

const screen = (
  <svg className="svg" viewBox="0 0 460 580" aria-hidden="true">
    <defs>
      <pattern id="pcp-mesh" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 0H6M0 0V6" stroke="#8f969e" strokeWidth="1" opacity="0.55" />
      </pattern>
    </defs>
    <path fillRule="evenodd" fill="#30343a" d="M30 30H430V550H30ZM74.4 157.8v97.9h30.8v-97.9ZM121.6 157.8v97.9h30.8v-97.9ZM181.4 206.8a49 49 0 1 0 98 0a49 49 0 1 0 -98 0ZM308.4 157.8l78 48.95l-78 48.95Z" />
    <path d="M30 30H430V550H30Z" fill="url(#pcp-mesh)" />
    <path fill="none" stroke="#ffffff14" strokeWidth={16} strokeLinecap="round" d={rough.hachure([[50, 300], [410, 290], [410, 530], [50, 530]], { seed: 6, gap: 54, angle: -68 })} />
    <RPoly points={[[0, 0], [460, 0], [426, 42], [34, 42]]} {...wood} seed={2} />
    <RPoly points={[[460, 0], [460, 580], [426, 536], [426, 42]]} {...wood} fill="#d9c9a8" seed={3} />
    <RPoly points={[[0, 580], [34, 536], [426, 536], [460, 580]]} {...wood} seed={4} />
    <RPoly points={[[0, 0], [34, 42], [34, 536], [0, 580]]} {...wood} fill="#e4d5b6" seed={5} />
    <path fill="none" stroke="#a58a5c" strokeWidth={2.5} strokeLinecap="round" d={[[60, 16, 380, 20], [110, 30, 330, 29], [12, 90, 16, 470], [446, 120, 443, 500], [80, 560, 390, 556]].map(([a, b, c, d], i) => rough.line(a, b, c, d, { seed: i + 2, passes: 1 })).join("")} />
  </svg>
);

const squeegee = (
  <svg className="svg" viewBox="0 0 380 84" aria-hidden="true">
    <RRect x={22} y={52} w={336} h={26} {...solid("#3a3f45")} seed={3} />
    <RRect x={4} y={6} w={372} h={50} r={14} {...wood} seed={8} />
    <path fill="none" stroke="#a58a5c" strokeWidth={2.5} strokeLinecap="round" d={rough.line(30, 20, 340, 22, { seed: 4, passes: 1 }) + rough.line(60, 34, 300, 33, { seed: 5, passes: 1 }) + rough.line(200, 44, 356, 44, { seed: 6, passes: 1 })} />
  </svg>
);

const hinges = (
  <svg className="svg" viewBox="0 0 520 74" aria-hidden="true">
    <RRect x={6} y={6} w={508} h={40} {...wood} seed={5} />
    {[104, 356].map((x) => (
      <g key={x}>
        <RRect x={x} y={20} w={62} h={50} {...solid("#b8bec5")} seed={x} />
        <RLine x1={x} y1={46} x2={x + 62} y2={46} stroke="#121212" sw={5} seed={x} />
        {[14, 48].map((dx) => (
          <g key={dx} fill="#121212">
            <circle cx={x + dx} cy={32} r={4} />
            <circle cx={x + dx} cy={60} r={4} />
          </g>
        ))}
      </g>
    ))}
  </svg>
);

function Pick<T extends string>({ label, options, value, onPick, draw, className }: { label: string; options: readonly T[]; value: T; onPick: (v: T) => void; draw: (v: T) => React.ReactNode; className: string }) {
  return (
    <fieldset className={`pcp-pick ${className}`}>
      <legend className="note">{label}</legend>
      <div>
        {options.map((o) => (
          <label key={o}>
            <input type="radio" name={label} value={o} checked={o === value} onChange={() => onPick(o)} />
            {draw(o)}
            <span className="sr-only">{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const outline = (v: string) => (v === "black" ? "#ffffff" : "#121212");
const folded = (s: Shirt) => (
  <svg className="svg" viewBox="0 0 150 62" aria-hidden="true">
    <RRect x={6} y={6} w={138} h={48} r={12} {...solid(shirts[s], outline(s), 3)} seed={s.length} />
    <path fill="none" stroke={outline(s)} strokeWidth={2.5} strokeLinecap="round" d={rough.curve([[50, 8], [64, 22], [86, 22], [100, 8]], { seed: 2 }) + rough.line(14, 40, 136, 41, { seed: 3, passes: 1 })} />
  </svg>
);
const jar = (i: Ink) => (
  <svg className="svg" viewBox="0 0 76 92" aria-hidden="true">
    <RRect x={8} y={24} w={60} h={62} r={10} {...solid(inks[i], outline(i), 3)} seed={i.length} />
    <RRect x={14} y={46} w={48} h={22} {...solid("#f4f1ea", "#121212", 2)} seed={i.length + 2} />
    <REllipse cx={38} cy={22} w={60} h={24} {...solid(inks[i], outline(i), 3)} seed={i.length + 5} />
    <RCurve points={[[22, 20], [30, 15], [40, 14]]} stroke="#ffffff99" sw={4} rough={0.4} />
  </svg>
);

type Step = "ready" | "pulled" | "lifted";
const blank = (seed: number) => ({ at: 0, v: 0, t: 0, from: 0, seed, rows: new Float32Array(LOGO.h * LOGO.k) });

export function Press() {
  const [shirt, setShirt] = useState<Shirt>("white");
  const [ink, setInk] = useState<Ink>("red");
  const [step, setStep] = useState<Step>("ready");
  const [hung, setHung] = useState(samples);
  const [say, setSay] = useState("Pull the squeegee down nice and evenly.");
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pull = useRef(blank(7));
  const raf = useRef(0);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    const p = pull.current;
    printRows(canvas.current!.getContext("2d")!, p.rows, 0, p.rows.length, ink, p.seed);
  }, [ink]);

  // Moves the blade and lays ink on the rows it crossed. How much depends on the speed right then.
  const moveTo = (to: number, now: number) => {
    const p = pull.current, at = Math.min(1, to);
    const dt = Math.max(0.004, (now - p.t) / 1000);
    p.t = now;
    if (at <= p.at) return;
    p.v += ((at - p.at) / dt - p.v) * 0.35;
    const amount = p.v > 1.7 ? Math.max(0.2, 1.7 / p.v) : p.v < 0.45 ? 1 + (0.45 - p.v) * 0.9 : 1;
    const row = (a: number) => Math.round(((BLADE.top + a * BLADE.travel - PRINT.y) / PRINT.h) * p.rows.length);
    const a = Math.max(0, row(p.at)), b = Math.min(p.rows.length, row(at));
    for (let i = a; i < b; i++) p.rows[i] = i ? p.rows[i - 1] + (amount - p.rows[i - 1]) * 0.12 : amount;
    printRows(canvas.current!.getContext("2d")!, p.rows, a, b, ink, p.seed);
    p.at = at;
    scene.current!.style.setProperty("--pull", String(at));
    scene.current!.querySelector(".pcp-squeegee")!.setAttribute("aria-valuenow", String(Math.round(at * 100)));
    if (at === 1) {
      setStep("pulled");
      setSay("Now lift the screen.");
    }
  };

  const drag = useDrag({
    threshold: 1,
    onStart: (e) => {
      const p = pull.current;
      cancelAnimationFrame(raf.current);
      Object.assign(p, { from: p.at, t: e.timeStamp, v: 0.8 });
      noise({ length: 0.12, gain: 0.05, from: 900, type: "bandpass" });
    },
    onMove: ({ dy, event }) => {
      if (step === "ready") moveTo(pull.current.from + dy / ((scene.current!.offsetHeight * BLADE.travel) / 800), event.timeStamp);
    },
    onEnd: ({ moved }) => moved && noise({ length: 0.2, gain: 0.05, from: 600, type: "bandpass" }),
  });

  const pullForMe = () => {
    const p = pull.current, begin = performance.now(), wobble = Math.random() * 6;
    p.t = begin;
    p.v = 0.9;
    noise({ length: 0.9, gain: 0.05, from: 700, type: "bandpass" });
    if (still()) return moveTo(1, begin + 1100);
    const go = (now: number) => {
      const t = (now - begin) / 1100;
      moveTo(t + Math.sin(t * 9 + wobble) * 0.035 * Math.sin(Math.min(1, t) * Math.PI), now);
      if (p.at < 1) raf.current = requestAnimationFrame(go);
    };
    raf.current = requestAnimationFrame(go);
  };

  const lift = () => {
    noise({ length: 0.3, gain: 0.06, from: 500, type: "lowpass" });
    setStep("lifted");
    setSay(verdict(pull.current.rows, shirt, ink));
  };

  const hang = () => {
    tone([740], { length: 0.05, gain: 0.05, type: "square" });
    tone([990], { at: 0.09, length: 0.05, gain: 0.05, type: "square" });
    const shirtOnLine = { id: Date.now(), shirt, ink, src: canvas.current!.toDataURL() };
    setHung((now) => [...now, shirtOnLine].slice(-PEGS));
    pull.current = blank(Math.random() * 200);
    canvas.current!.getContext("2d")!.clearRect(0, 0, canvas.current!.width, canvas.current!.height);
    scene.current!.style.setProperty("--pull", "0");
    setStep("ready");
    setSay("It’s hanging up. Go again?");
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (step !== "ready" || e.key !== "ArrowDown") return;
    e.preventDefault();
    const p = pull.current;
    if (e.timeStamp - p.t > 400) p.t = e.timeStamp - 90;
    moveTo(p.at + 0.08, e.timeStamp);
  };

  return (
    <section className="pcp-shop" aria-labelledby="pcp-shop-title" style={{ "--wet": inks[ink] } as React.CSSProperties}>
      <Line hung={hung} />
      <div className="pcp-bench">
        <div className="pcp-order">
          <h2 id="pcp-shop-title" className="heading">
            Print one
          </h2>
          <p className="note" role="status">
            {say}
          </p>
          <button type="button" className="gr-btn gr-btn--primary gr-btn--lg" onClick={{ ready: pullForMe, pulled: lift, lifted: hang }[step]}>
            <span>{{ ready: "Pull it for me", pulled: "Lift the screen", lifted: "Hang it up" }[step]}</span>
          </button>
        </div>
        <div className="pcp-window">
          <div ref={scene} className="pcp-scene" data-step={step}>
            {table}
            <div className="pcp-tee" style={pct(215, 34, 690, 752)}>
              <svg className="svg" viewBox="0 0 600 690" preserveAspectRatio="none" aria-hidden="true">
                <Tee shirt={shirt} seed={5} />
              </svg>
            </div>
            <canvas ref={canvas} width={LOGO.w * LOGO.k} height={LOGO.h * LOGO.k} style={pct(PRINT.x, PRINT.y, PRINT.w, PRINT.h)} aria-hidden="true" />
            <div className="pcp-screen" style={pct(330, 130, 460, 580)}>
              {screen}
              <div className="pcp-film" />
              <div className="pcp-bead" />
              <div className="pcp-squeegee" role="slider" tabIndex={step === "ready" ? 0 : -1} aria-label="Squeegee. Press the down arrow to pull it" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={step === "ready" ? 0 : 100} onKeyDown={onKey} {...drag}>
                {squeegee}
              </div>
            </div>
            <div className="pcp-hinges" style={pct(300, 90, 520, 74)}>
              {hinges}
            </div>
          </div>
        </div>
        <Pick className="pcp-pick--shirt" label="Pick a shirt" options={Object.keys(shirts) as Shirt[]} value={shirt} onPick={setShirt} draw={folded} />
        <Pick className="pcp-pick--ink" label="Pick an ink" options={Object.keys(inks) as Ink[]} value={ink} onPick={setInk} draw={jar} />
      </div>
    </section>
  );
}
