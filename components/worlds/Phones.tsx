"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { audio, noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import type { Pt } from "@/lib/rough";
import { RCurve, REllipse, RLine, RPoly, RRect } from "../ink/Rough";
import "./phones.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const letters: Record<string, string> = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
const spell = (word: string) => [...word.toLowerCase()].map((c) => Object.keys(letters).find((k) => letters[k].includes(c))).join("");

/* ---------- The cord ---------- */

// A coil along a line of points. Stretch the line and the loops open up, like the real thing.
function coil(line: Pt[], loops: number, r: number) {
  const at = [0];
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = at[at.length - 1], steps = loops * 9;
  let d = "", i = 1;
  for (let k = 0; k <= steps; k++) {
    const s = (k / steps) * total;
    while (i < line.length - 1 && at[i] < s) i++;
    const [a, b] = [line[i - 1], line[i]], len = at[i] - at[i - 1] || 1, f = (s - at[i - 1]) / len;
    const tx = (b[0] - a[0]) / len, ty = (b[1] - a[1]) / len, turn = (k / 9) * Math.PI * 2;
    const wide = r * Math.min(1, k / 12, (steps - k) / 12);
    const n = Math.cos(turn) * wide, t = Math.sin(turn) * wide;
    d += `${k ? "L" : "M"}${(a[0] + tx * (f * len + t) - ty * n).toFixed(1)} ${(a[1] + ty * (f * len + t) + tx * n).toFixed(1)}`;
  }
  return d;
}

// The cord is a chain of points pulled by gravity; its last two points are the ends of the handset.
type Dot = { x: number; y: number; px: number; py: number };
type Hold = { at: "cradle" | "ear" | "air" } | { at: "hand"; x: number; y: number };
const links = 24, slack = 222, long = 200;
const spots: Record<string, [Pt, Pt]> = { cradle: [[170, 155], [370, 155]], ear: [[118, 84], [302, 5]] };
const dot = (x: number, y: number): Dot => ({ x, y, px: x, py: y });

function step(dots: Dot[], hold: Hold) {
  const end = links - 1, pinned = hold.at === "cradle" || hold.at === "ear";
  dots.forEach((p, i) => {
    if (!i) return;
    if (pinned && i >= end) {
      const [x, y] = spots[hold.at][i - end];
      p.px = p.x = p.x + (x - p.x) * 0.14;
      p.py = p.y = p.y + (y - p.y) * 0.14;
      return;
    }
    const vx = (p.x - p.px) * 0.993, vy = (p.y - p.py) * 0.993;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + 0.17;
  });
  const weight = (i: number) => (!i || (pinned && i >= end) ? 0 : i >= end ? 0.1 : 1);
  const pull = (i: number, j: number, rest: number, stiff: number) => {
    const a = dots[i], b = dots[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const wa = weight(i), wb = weight(j);
    if (!(wa + wb) || (stiff < 1 && d < rest)) return;
    const k = (((d - rest) / d) * stiff) / (wa + wb);
    a.x += dx * k * wa; a.y += dy * k * wa;
    b.x -= dx * k * wb; b.y -= dy * k * wb;
  };
  for (let n = 0; n < 9; n++) {
    for (let i = 0; i < end; i++) pull(i, i + 1, slack / end, 0.55);
    pull(end, end + 1, long, 1);
    if (hold.at === "hand") {
      const p = dots[end], q = dots[end + 1], x = hold.x - (p.x + q.x) / 2, y = hold.y - (p.y + q.y) / 2;
      p.x += x; q.x += x; p.y += y; q.y += y;
    }
  }
}

const drawCord = (dots: Dot[]) => coil(dots.slice(0, links).map((p): Pt => [p.x, p.y]), 30, 7);
const drawHandset = (dots: Dot[]) => {
  const p = dots[links - 1], q = dots[links];
  return `translate(${((p.x + q.x) / 2).toFixed(1)}px, ${((p.y + q.y) / 2).toFixed(1)}px) rotate(${((Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI).toFixed(1)}deg) translate(0px, -27px)`;
};
function rest() {
  const dots = Array.from({ length: links }, (_, i) => dot(112 - Math.sin((i / links) * 3) * 60, 345 - (i / (links - 1)) * 190)).concat(dot(370, 155));
  for (let i = 0; i < 900; i++) step(dots, { at: "cradle" });
  return dots;
}
const still = rest();

/* ---------- The desk phone ---------- */

const Body = () => (
  <>
    <RRect x={178} y={136} w={24} h={26} r={6} fill="var(--ink)" fillStyle="solid" seed={1} />
    <RRect x={338} y={136} w={24} h={26} r={6} fill="var(--ink)" fillStyle="solid" seed={2} />
    <RPoly points={[[160, 158], [380, 158], [398, 188], [436, 346], [438, 376], [102, 376], [104, 346], [142, 188]]} fill="var(--ph-red)" fillStyle="solid" stroke="none" />
    <RPoly points={[[160, 158], [380, 158], [398, 188], [436, 346], [438, 376], [102, 376], [104, 346], [142, 188]]} fill="var(--ph-deep)" gap={13} angle={-58} seed={3} sw={3.5} />
    <RLine x1={105} y1={352} x2={435} y2={351} seed={4} sw={2.5} />
    <RRect x={173} y={180} w={194} h={176} r={12} fill="var(--ph-deep)" fillStyle="solid" seed={5} sw={3} />
    <RLine x1={126} y1={381} x2={160} y2={381} seed={6} sw={7} />
    <RLine x1={380} y1={381} x2={414} y2={381} seed={7} sw={7} />
    <REllipse cx={112} cy={345} w={16} h={16} fill="var(--ink)" fillStyle="solid" seed={8} />
  </>
);

const shell: Pt[] = [[-130, 2], [-121, -24], [-86, -37], [0, -42], [86, -37], [121, -24], [130, 2], [126, 26], [100, 32], [74, 26], [66, 2], [40, -11], [0, -15], [-40, -11], [-66, 2], [-74, 26], [-100, 32], [-126, 26], [-130, 2]];
const Handset = () => (
  <>
    <path d="M-130 -42h260v74h-260z" fill="transparent" />
    <RCurve points={shell} fill="var(--ph-red)" fillStyle="solid" seed={11} sw={3.5} />
    <RCurve points={[[-104, -21], [-60, -30], [0, -33], [48, -31]]} stroke="#ffffff" sw={4} seed={12} />
    <path d="M-112 27h24M88 27h24" stroke="var(--ink)" strokeWidth={7} strokeLinecap="round" />
  </>
);

type Screen = { kind: "idle" | "dial" | "ring" | "say" | "will"; text: string };

// `name` is who picks up when you spell them, and `installed` is what directory assistance knows.
export function Desk({ name, installed, video, portrait }: { name: string; installed: string; video: React.ReactNode; portrait: React.ReactNode }) {
  const idle: Screen = { kind: "idle", text: "Give it a dial. My first name is my extension." };
  const [screen, setScreen] = useState(idle);
  const [off, setOff] = useState(false);
  const cord = useRef<SVGPathElement>(null), handset = useRef<SVGGElement>(null);
  const dots = useRef(still.map((p) => ({ ...p })));
  const hold = useRef<Hold>({ at: "cradle" });
  const frame = useRef(0), dialed = useRef(""), timer = useRef(0), hush = useRef(() => {});

  const draw = () => {
    cord.current?.setAttribute("d", drawCord(dots.current));
    if (handset.current) handset.current.style.transform = drawHandset(dots.current);
  };
  const wake = () => {
    if (calm()) {
      for (let i = 0; i < 900; i++) step(dots.current, hold.current);
      return draw();
    }
    if (frame.current) return;
    let then = performance.now(), quiet = 0;
    const tick = (now: number) => {
      const steps = Math.min(5, Math.round((now - then) / 8.33));
      if (steps) then = now;
      for (let i = 0; i < steps; i++) step(dots.current, hold.current);
      draw();
      quiet = hold.current.at !== "hand" && dots.current.every((p) => Math.hypot(p.x - p.px, p.y - p.py) < 0.05) ? quiet + 1 : 0;
      frame.current = quiet < 40 ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => { cancelAnimationFrame(frame.current); clearTimeout(timer.current); hush.current(); }, []);

  // The hum of an open line: 350 and 440 Hz, until a key is pressed or the phone is hung up.
  const dialTone = () => {
    const a = audio(), g = a.createGain();
    g.gain.value = 0.03;
    g.connect(a.destination);
    [350, 440].forEach((f) => {
      const o = a.createOscillator();
      o.frequency.value = f;
      o.connect(g);
      o.start();
      o.stop(a.currentTime + 8);
    });
    hush.current = () => g.gain.setTargetAtTime(0, a.currentTime, 0.01);
  };
  const lift = () => {
    if (hold.current.at !== "cradle") return;
    noise({ length: 0.03, gain: 0.14, from: 1800 });
    dialTone();
    setOff(true);
    if (screen.kind === "idle") setScreen({ kind: "idle", text: "Hear that dial tone? Go ahead." });
  };
  const hangUp = () => {
    hold.current = { at: "cradle" };
    noise({ length: 0.05, gain: 0.25, from: 700, type: "lowpass" });
    hush.current();
    clearTimeout(timer.current);
    dialed.current = "";
    setOff(false);
    setScreen(idle);
    wake();
  };

  const svgPoint = (x: number, y: number): Pt => {
    const p = new DOMPoint(x, y).matrixTransform(handset.current!.ownerSVGElement!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  };
  const grab = useRef<Pt>([0, 0]);
  const drag = useDrag({
    onStart: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId); // The handle is thin, so a quick pull would slip off it.
      const [x, y] = svgPoint(e.clientX, e.clientY), p = dots.current[links - 1], q = dots.current[links];
      grab.current = [(p.x + q.x) / 2 - x, (p.y + q.y) / 2 - y];
    },
    onMove: ({ x, y }) => {
      lift();
      const [a, b] = svgPoint(x, y);
      hold.current = { at: "hand", x: a + grab.current[0], y: b + grab.current[1] };
      wake();
    },
    onEnd: ({ x, y, moved }) => {
      if (!moved) return hold.current.at === "cradle" ? pickUp() : hangUp();
      const [a, b] = svgPoint(x, y);
      if (Math.hypot(a + grab.current[0] - 270, b + grab.current[1] - 155) < 70) return hangUp();
      hold.current = { at: "air" };
      wake();
    },
  });
  const pickUp = () => {
    lift();
    hold.current = { at: "ear" };
    wake();
  };

  const say = (text: string) => setScreen({ kind: "say", text });
  const after = (ms: number, run: () => void) => { clearTimeout(timer.current); timer.current = window.setTimeout(run, ms); };
  const done = (run: () => void) => { dialed.current = ""; run(); };
  const press = (k: string) => {
    hush.current();
    const i = keys.indexOf(k);
    tone([[697, 770, 852, 941][Math.floor(i / 3)], [1209, 1336, 1477][i % 3]], { length: 0.19, gain: 0.06 });
    if (k === "#") return done(() => setScreen(idle));
    const number = (dialed.current += k);
    setScreen({ kind: "dial", text: number });
    if (number === "911") return done(() => say("This phone’s a drawing. In an emergency, use a real phone."));
    if (number.endsWith(spell(name))) {
      tone([440, 480], { at: 0.4, length: 1.3, gain: 0.035 });
      return after(400, () => {
        setScreen({ kind: "ring", text: `Calling ${name}…` });
        after(1700, () => done(() => setScreen({ kind: "will", text: "Hi! You got me." })));
      });
    }
    after(1800, () =>
      done(() => {
        if (number === "0") return say("No operator here. Try spelling my first name.");
        if (number === "411") return say(`Information. ${installed}`);
        if (number.length < 3) return setScreen(idle);
        [950, 1400, 1800].forEach((f, n) => tone([f], { at: n * 0.3, length: 0.28, gain: 0.03 }));
        say(`${number} can’t be reached. Its landline was probably removed.`);
      }),
    );
  };

  return (
    <>
      <div className="ph-old-one">
        <svg className="svg" viewBox="0 0 460 860" aria-hidden="true">
          <RLine x1={-1600} y1={386} x2={1600} y2={385} seed={20} sw={4} rough={0.25} />
          <Body />
          <path ref={cord} suppressHydrationWarning d={drawCord(still)} className="ph-cord" />
          <g ref={handset} suppressHydrationWarning className="ph-handset" style={{ transform: drawHandset(still) }} {...drag}>
            <Handset />
          </g>
        </svg>
        <div className="ph-keys" role="group" aria-label="Phone keypad">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              aria-label={{ "*": "star", "#": "pound" }[k] ?? k}
              onPointerDown={(e) => e.button === 0 && press(k)}
              onClick={(e) => !e.detail && press(k)}
              onKeyDown={(e) => {
                if (!keys.includes(e.key) || e.metaKey || e.ctrlKey) return;
                e.preventDefault();
                press(e.key);
              }}
            >
              <b>{k}</b>
              <i>{letters[k]}</i>
            </button>
          ))}
        </div>
        <button type="button" className="gr-btn gr-btn--outline ph-hook" onClick={off ? hangUp : pickUp}>
          {off ? "Hang up" : "Pick up the handset"}
        </button>
      </div>
      <div className="ph-new-one">
        {video}
        <div className={`ph-screen is-${screen.kind}`}>
          {screen.kind === "will" && portrait}
          <div>
            <p role="status">{screen.text}</p>
            {screen.kind === "will" && <Link href="/contact">Get in touch</Link>}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- The wall ---------- */

const spare: Pt[] = [[30, 116], [24, 138], [44, 152], [72, 146], [84, 114]];
function Symbols() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="ph-symbols">
      <symbol id="ph-landline" viewBox="0 0 120 160" overflow="visible">
        <path d={coil(spare, 15, 4)} fill="none" stroke="var(--ink)" strokeWidth={2} />
        <RRect x={38} y={14} w={68} h={104} r={12} fill="var(--c)" fillStyle="solid" stroke="#1e1e1e" seed={1} sw={2.5} />
        <RRect x={57} y={46} w={40} h={56} r={5} fill="#ffffffb3" fillStyle="solid" stroke="#1e1e1e" seed={2} sw={1.5} />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${66 + (i % 3) * 11} ${55 + Math.floor(i / 3) * 13}v.1`} stroke="#1e1e1e" strokeWidth={6} strokeLinecap="round" />)}
        <RRect x={12} y={8} w={34} h={34} r={12} fill="var(--c)" fillStyle="solid" stroke="#1e1e1e" seed={3} sw={2.5} />
        <RRect x={12} y={86} w={34} h={34} r={12} fill="var(--c)" fillStyle="solid" stroke="#1e1e1e" seed={4} sw={2.5} />
        <RRect x={16} y={18} w={22} h={92} r={9} fill="var(--c)" fillStyle="solid" stroke="#1e1e1e" seed={5} sw={2.5} />
      </symbol>
      <symbol id="ph-video" viewBox="0 0 120 160" overflow="visible">
        <RRect x={-4} y={34} w={128} h={92} r={10} fill="#33363b" fillStyle="solid" seed={6} sw={2.5} />
        <RRect x={3} y={42} w={20} h={76} r={9} fill="#5c6068" fillStyle="solid" seed={7} sw={2} />
        <path d="M30 43h86v66h-86z" fill="var(--c)" />
        <path d="M46 109c0 -24 12 -28 27 -28s27 4 27 28z" fill="var(--s)" stroke="#1e1e1e" strokeWidth={2} />
        <circle cx={73} cy={69} r={15.5} fill="#ffe0c7" stroke="#1e1e1e" strokeWidth={2} />
        <path d="M57 68c-2 -19 9 -21 17 -20c10 0 17 6 15 19c-5 -3 -7 -8 -9 -10c-6 5 -14 6 -23 11z" fill="var(--h)" stroke="#1e1e1e" strokeWidth={1.5} />
        <path d="M68 69v2M78 69v2M68 76q5 4 10 0" fill="none" stroke="#1e1e1e" strokeWidth={2} strokeLinecap="round" />
        <path d="M38 118h20M64 118h8M78 118h8" stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={73} cy={38} r={2.5} fill="#69db7c" />
      </symbol>
    </svg>
  );
}

const plastic = ["#f3e2b8", "#ff8787", "#8a9a5b", "#e8b04b", "#495057", "#f3e2b8", "#a5d8ff"];
const calls = [["#a5d8ff", "#5b3b2a", "#ffec99"], ["#b2f2bb", "#1e1e1e", "#ff8787"], ["#ffec99", "#e8b04b", "#a5d8ff"], ["#ffc9c9", "#5b3b2a", "#b2f2bb"], ["#d0bfff", "#adb5bd", "#ffd8a8"], ["#ffd8a8", "#1e1e1e", "#74c0fc"]];
const wires = ["#e03131", "#2f9e44", "#f08c00", "#1e1e1e"];

type Slot = { i: number; state: "old" | "falling" | "new"; fresh: boolean; onPull: () => void; onGone: () => void };

function Slot({ i, state, fresh, onPull, onGone }: Slot) {
  const phone = useRef<HTMLButtonElement>(null), leads = useRef<SVGSVGElement>(null);
  const shift = (x: number, y: number) => {
    phone.current!.style.translate = x || y ? `${x}px ${y}px` : "";
    leads.current!.querySelectorAll("path").forEach((p, n) => p.setAttribute("d", `M0 0C${n * 14 - 24} ${20 + n * 5} ${x + n * 9 - 14} ${y + 34 - n * 6} ${x} ${y}`));
  };
  const fall = (x = 0, y = 0, vx = i % 2 ? 0.2 : -0.2, vy = 0) => {
    onPull();
    if (calm()) return onGone();
    leads.current!.querySelectorAll("path").forEach((p, n) => p.setAttribute("d", `M0 0q${n * 9 - 14} 16 ${n * 7 - 10} ${26 + n * 3}`));
    phone.current!.animate(
      [{ translate: `${x}px ${y}px` }, { translate: `${x + vx * 160}px ${y + vy * 60 - 30}px`, offset: 0.22, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" }, { translate: `${x + vx * 500}px ${y + 900}px`, rotate: `${vx < 0 ? -210 : 210}deg` }],
      { duration: 850, easing: "ease-out", fill: "forwards" },
    ).onfinish = onGone;
  };
  const drag = useDrag({
    onMove: ({ dx, dy }) => state === "old" && shift(dx, dy),
    onEnd: ({ dx, dy, moved, vx, vy }) => {
      if (state !== "old" || !moved) return;
      if (Math.hypot(dx, dy) > 44) fall(dx, dy, vx || dx / 200, vy);
      else shift(0, 0);
    },
  });
  const [c, h, s] = calls[(i * 5 + (i >> 3)) % calls.length];
  return (
    <li>
      {state !== "new" && (
        <svg ref={leads} className="ph-leads" viewBox="-20 -20 40 40" aria-hidden="true">
          <rect x={-13} y={-17} width={26} height={34} rx={4} />
          {wires.map((w) => <path key={w} stroke={w} />)}
        </svg>
      )}
      {state !== "old" && (
        <svg className={fresh ? "ph-video is-fresh" : "ph-video"} viewBox="0 0 120 160" role="img" aria-label="New video phone" style={{ "--c": c, "--h": h, "--s": s } as React.CSSProperties}>
          <use href="#ph-video" />
        </svg>
      )}
      {state !== "new" && (
        <button ref={phone} type="button" className="ph-landline" aria-label="Pull this landline off the wall" disabled={state === "falling"} style={{ "--c": plastic[(i * 3 + (i >> 3)) % plastic.length] } as React.CSSProperties} onClick={() => fall()} {...drag}>
          <svg viewBox="0 0 120 160" aria-hidden="true">
            <use href="#ph-landline" />
          </svg>
        </button>
      )}
    </li>
  );
}

function Tally({ n }: { n: number }) {
  return (
    <svg className="ph-tally" viewBox={`0 0 ${Math.max(5, Math.ceil(n / 5) * 62)} 50`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const x = Math.floor(i / 5) * 62 + 6 + (i % 5) * 11;
        return i % 5 === 4 ? <RLine key={i} x1={x - 48} y1={36} x2={x - 3} y2={12} seed={i} sw={4} stroke="var(--red)" /> : <RLine key={i} x1={x} y1={6} x2={x - 2} y2={44} seed={i} sw={4} stroke="var(--red)" />;
      })}
    </svg>
  );
}

const total = 32;
const first = Array.from({ length: total }, (_, i): Slot["state"] => (i % 8 >= [5, 6, 5, 4][i >> 3] ? "new" : "old"));

// `many` is how many Will installed, in the site's own word for it.
export function Wall({ many }: { many: string }) {
  const [slots, setSlots] = useState(first);
  const [done, setDone] = useState(false);
  const wall = useRef<HTMLUListElement>(null);
  const pulled = slots.filter((s, i) => s !== "old" && first[i] === "old").length;
  const set = (i: number, to: Slot["state"]) => setSlots((all) => all.map((s, k) => (k === i ? to : s)));

  // Small screens hide half of the wall, so only count the landlines that are showing.
  const landlines = () => [...wall.current!.querySelectorAll<HTMLButtonElement>(".ph-landline:not(:disabled)")].filter((b) => b.offsetParent);

  const pull = (i: number) => {
    const old = landlines();
    set(i, "falling");
    setDone(old.length < 2);
    noise({ length: 0.07, gain: 0.16, from: 900, type: "lowpass" });
    const note = 392 * 2 ** ([0, 2, 4, 7, 9][pulled % 5] / 12 + (Math.floor(pulled / 5) % 2));
    tone([note], { at: 0.12, length: 0.16, gain: 0.05, type: "triangle" });
    tone([note * 1.5], { at: 0.24, length: 0.22, gain: 0.04, type: "triangle" });
    if (document.activeElement?.matches(".ph-landline:focus-visible")) {
      (old[old.indexOf(document.activeElement as HTMLButtonElement) + 1] ?? old[0])?.focus();
    }
  };
  const all = () => landlines().forEach((b, n) => setTimeout(() => b.click(), calm() ? 0 : n * 90));
  const reset = () => {
    setSlots(first);
    setDone(false);
  };

  return (
    <div className="ph-wall">
      <Symbols />
      <ul ref={wall}>
        {slots.map((state, i) => (
          <Slot key={i} i={i} state={state} fresh={first[i] === "old"} onPull={() => pull(i)} onGone={() => set(i, "new")} />
        ))}
      </ul>
      <div className="ph-count">
        <div>
          <p className="title">You: {pulled}</p>
          <Tally n={pulled} />
        </div>
        <div className="ph-many">
          <p className="title">Me: {many}</p>
          <svg viewBox="0 0 1240 50" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
            {Array.from({ length: 20 }, (_, g) => (
              <g key={g} transform={`translate(${g * 62} 0)`}>
                <path d={`M6 ${6 + (g % 3)}L4 44M17 ${7 - (g % 2)}L15 45M28 6L27 ${44 - (g % 3)}M39 ${5 + (g % 2)}L37 44M1 ${34 + (g % 4)}L47 ${11 + (g % 3)}`} />
              </g>
            ))}
          </svg>
        </div>
        <button type="button" className="gr-btn gr-btn--primary gr-btn--lg" onClick={done ? reset : all}>
          {done ? "Put the old ones back" : "Swap the rest"}
        </button>
      </div>
    </div>
  );
}
