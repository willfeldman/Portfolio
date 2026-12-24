"use client";

import { useRef, useState } from "react";
import { Frame, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { rng, type Pt } from "@/lib/rough";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import "./supper.css";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function leaf(x: number, y: number, len: number, wide: number, deg: number): Pt[] {
  const a = (deg * Math.PI) / 180;
  const at = (t: number, side: number): Pt => {
    const u = t * len, v = side * wide * Math.sin(Math.PI * t) ** 0.7 * (1 - t * 0.25);
    return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
  };
  return [0, 0.15, 0.4, 0.65, 0.88, 1, 0.88, 0.65, 0.4, 0.15, 0].map((t, i) => at(t, i <= 5 ? 1 : -1));
}
const Leaf = ({ x, y, len, wide, deg, seed }: { x: number; y: number; len: number; wide: number; deg: number; seed: number }) => {
  const pts = leaf(x, y, len, wide, deg), tip = pts[5];
  return (
    <>
      <RCurve points={pts} fill="var(--paper)" fillStyle="solid" stroke="none" seed={seed} />
      <RCurve points={pts} fill="var(--green)" gap={4.5} angle={deg + 50} seed={seed} sw={2.4} />
      <RLine x1={x} y1={y} x2={x + (tip[0] - x) * 0.75} y2={y + (tip[1] - y) * 0.75} seed={seed + 1} sw={1.8} />
    </>
  );
};
const LemonRound = ({ cx, cy, w, h, seed }: { cx: number; cy: number; w: number; h: number; seed: number }) => (
  <>
    <REllipse cx={cx} cy={cy} w={w} h={h} fill="var(--lemon)" fillStyle="solid" seed={seed} sw={2.4} />
    <REllipse cx={cx} cy={cy} w={w * 0.76} h={h * 0.76} stroke="var(--zest)" seed={seed + 1} sw={1.6} />
    {[0, 60, 120].map((d) => {
      const c = (Math.cos((d * Math.PI) / 180) * w * 0.34), s = (Math.sin((d * Math.PI) / 180) * h * 0.34);
      return <RLine key={d} x1={cx - c} y1={cy - s} x2={cx + c} y2={cy + s} stroke="var(--zest)" sw={1.6} seed={seed + d} rough={0.5} />;
    })}
  </>
);

type Food = { id: string; price: number; name: string; art: React.ReactNode; bits: number; bit: (i: number) => React.ReactNode };

// Each food is drawn twice: whole, on a 100 by 100 shelf space, and in pieces, for the pan.
const foods: Food[] = [
  {
    id: "orzo", price: 2.49, name: "Orzo", bits: 26,
    art: (
      <>
        <RPoly points={[[66, 15], [82, 23], [82, 87], [68, 95]]} fill="var(--blue)" gap={5} angle={80} seed={2} sw={2.6} />
        <RPoly points={[[20, 17], [66, 15], [68, 95], [21, 95]]} fill="var(--blue-fill)" fillStyle="solid" seed={1} sw={3} />
        <text x="44" y="37" textAnchor="middle" transform="rotate(-3 44 37)" className="sp-word">orzo</text>
        <REllipse cx={44} cy={68} w={34} h={38} fill="var(--paper)" fillStyle="solid" seed={4} sw={2.2} />
        {[[36, 60, 20], [46, 56, 70], [52, 66, 120], [40, 70, 160], [47, 76, 30], [36, 79, 80], [54, 78, 60], [43, 64, 110]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx="5" ry="2.1" transform={`rotate(${r} ${x} ${y})`} fill="var(--yellow-fill)" stroke="var(--ink)" strokeWidth="1.2" />
        ))}
      </>
    ),
    bit: (i) => <ellipse rx="9" ry="3.6" transform={`rotate(${i * 67})`} fill="var(--yellow-fill)" stroke="var(--ink)" strokeWidth="1.8" />,
  },
  {
    id: "spinach", price: 3.99, name: "Spinach", bits: 8,
    art: (
      <>
        <Leaf x={48} y={82} len={62} wide={13} deg={-128} seed={3} />
        <Leaf x={54} y={82} len={62} wide={13} deg={-50} seed={5} />
        <Leaf x={51} y={86} len={76} wide={16} deg={-92} seed={7} />
        <Leaf x={47} y={86} len={46} wide={13} deg={-158} seed={9} />
        <Leaf x={55} y={87} len={46} wide={13} deg={-22} seed={11} />
        <RPoly points={[[41, 78], [61, 78], [59, 95], [44, 95]]} fill="var(--red-fill)" fillStyle="solid" seed={13} sw={2.6} />
      </>
    ),
    bit: (i) => <Leaf x={-24} y={0} len={50} wide={13} deg={(i % 5) * 9 - 18} seed={i + 20} />,
  },
  {
    id: "lemon", price: 1.5, name: "Lemon", bits: 5,
    art: (
      <>
        <RCurve points={[[14, 60], [22, 52], [34, 38], [52, 34], [70, 44], [79, 57], [87, 63], [79, 70], [68, 86], [48, 92], [30, 84], [20, 68], [14, 60]]} fill="var(--lemon)" fillStyle="solid" stroke="none" seed={1} />
        <RCurve points={[[14, 60], [22, 52], [34, 38], [52, 34], [70, 44], [79, 57], [87, 63], [79, 70], [68, 86], [48, 92], [30, 84], [20, 68], [14, 60]]} fill="var(--zest)" gap={9} seed={2} sw={3} />
        <Leaf x={20} y={52} len={30} wide={8} deg={-62} seed={8} />
        <LemonRound cx={72} cy={78} w={38} h={36} seed={5} />
      </>
    ),
    bit: (i) => <LemonRound cx={0} cy={0} w={50} h={30} seed={i + 40} />,
  },
  {
    id: "garlic", price: 0.89, name: "Garlic", bits: 8,
    art: (
      <>
        <RCurve points={[[46, 12], [44, 30], [38, 42], [20, 56], [16, 74], [28, 91], [50, 95], [72, 91], [84, 74], [80, 56], [62, 42], [56, 30], [58, 14]]} fill="var(--paper)" fillStyle="solid" stroke="none" seed={2} />
        <RCurve points={[[46, 12], [44, 30], [38, 42], [20, 56], [16, 74], [28, 91], [50, 95], [72, 91], [84, 74], [80, 56], [62, 42], [56, 30], [58, 14]]} fill="var(--violet-fill)" gap={8} seed={3} sw={3} />
        <RCurve points={[[47, 40], [36, 58], [36, 78], [46, 93]]} seed={4} sw={2.2} />
        <RCurve points={[[54, 40], [66, 58], [66, 78], [55, 93]]} seed={5} sw={2.2} />
        <RLine x1={46} y1={12} x2={58} y2={14} seed={6} sw={2.6} />
      </>
    ),
    bit: (i) => <RCurve points={[[-14, 5], [-8, -7], [6, -8], [15, 2], [6, 8], [-8, 9], [-14, 5]]} fill="var(--violet-fill)" fillStyle="solid" seed={i + 60} sw={2.2} style={{ rotate: `${i * 47}deg` }} />,
  },
  {
    id: "tomatoes", price: 3.29, name: "Tomatoes", bits: 7,
    art: (
      <>
        <REllipse cx={66} cy={56} w={48} h={44} fill="var(--red-fill)" fillStyle="solid" seed={3} sw={3} />
        <REllipse cx={66} cy={56} w={44} h={40} fill="var(--red)" stroke="none" gap={8} seed={4} />
        <REllipse cx={38} cy={70} w={56} h={50} fill="var(--red-fill)" fillStyle="solid" seed={1} sw={3} />
        <REllipse cx={38} cy={70} w={52} h={46} fill="var(--red)" stroke="none" gap={7} seed={2} />
        <RPoly points={[[38, 52], [28, 44], [34, 53], [22, 55], [36, 58], [40, 66], [43, 57], [55, 58], [44, 52], [48, 43]]} fill="var(--green)" fillStyle="solid" seed={5} sw={2} rough={0.5} />
        <RPoly points={[[68, 40], [60, 31], [64, 41], [54, 43], [66, 46], [71, 53], [73, 45], [83, 45], [74, 40], [77, 32]]} fill="var(--green)" fillStyle="solid" seed={6} sw={2} rough={0.5} />
      </>
    ),
    bit: (i) => (
      <>
        <REllipse cx={0} cy={0} w={44} h={27} fill="var(--red)" fillStyle="solid" seed={i + 70} sw={2.4} />
        <REllipse cx={0} cy={0} w={30} h={16} fill="var(--red-fill)" fillStyle="solid" stroke="none" seed={i + 80} />
        {[[-8, 0], [0, -4], [8, 1], [1, 4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.4" ry="1.5" fill="var(--yellow)" />)}
      </>
    ),
  },
  {
    id: "beans", price: 1.79, name: "White beans", bits: 15,
    art: (
      <>
        <RPoly points={[[22, 24], [78, 24], [78, 90], [70, 95], [30, 95], [22, 90]]} fill="var(--gray-fill)" fillStyle="solid" seed={1} sw={3} />
        <RPoly points={[[22, 38], [78, 38], [78, 82], [22, 82]]} fill="var(--orange-fill)" fillStyle="solid" seed={2} sw={2.4} />
        <REllipse cx={50} cy={24} w={56} h={16} fill="var(--paper)" fillStyle="solid" seed={3} sw={2.8} />
        <text x="50" y="56" textAnchor="middle" transform="rotate(-2 50 56)" className="sp-word">beans</text>
        {[[38, 69, -20], [52, 72, 14], [65, 68, -8]].map(([x, y, r]) => <Bean key={x} x={x} y={y} r={r} s={0.62} />)}
      </>
    ),
    bit: (i) => <Bean x={0} y={0} r={i * 53} s={0.95} />,
  },
  {
    id: "chickpeas", price: 1.79, name: "Chickpeas", bits: 18,
    art: (
      <>
        <RRect x={20} y={28} w={60} h={67} r={12} fill="var(--paper)" fillStyle="solid" seed={1} sw={3} />
        {[[31, 86], [45, 87], [59, 86], [70, 84], [36, 74], [50, 75], [64, 73], [29, 63], [43, 63], [57, 62], [71, 61], [35, 51], [50, 51], [65, 50]].map(([x, y], i) => (
          <REllipse key={i} cx={x} cy={y} w={14} h={13} fill="var(--orange-fill)" fillStyle="solid" seed={i + 3} sw={1.8} rough={0.7} />
        ))}
        <RRect x={24} y={13} w={52} h={16} r={4} fill="var(--green-fill)" fillStyle="solid" seed={2} sw={2.8} />
      </>
    ),
    bit: (i) => (
      <>
        <REllipse cx={0} cy={0} w={20} h={17} fill="var(--orange-fill)" fillStyle="solid" seed={i + 90} sw={2} rough={0.7} />
        <path d="M-3 -2q3 2 1 5" stroke="var(--ink)" strokeWidth="1.4" fill="none" />
      </>
    ),
  },
  {
    id: "parmesan", price: 6.49, name: "Parmesan", bits: 16,
    art: (
      <>
        <RPoly points={[[8, 66], [64, 40], [92, 58], [92, 66]]} fill="var(--yellow-fill)" fillStyle="solid" seed={1} sw={2.8} />
        <RPoly points={[[8, 66], [92, 66], [92, 94], [8, 94]]} fill="var(--note)" fillStyle="solid" seed={2} sw={3} />
        <RPoly points={[[84, 60], [92, 58], [92, 94], [84, 94]]} fill="var(--orange)" fillStyle="solid" seed={3} sw={2.4} />
        {[[22, 80], [38, 74], [52, 85], [66, 76], [44, 88], [28, 88], [74, 87]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.7" fill="var(--ink)" />)}
      </>
    ),
    bit: (i) => <RCurve points={[[-13, 2], [-4, -5], [12, -4], [6, 4], [-13, 2]]} fill="var(--note)" fillStyle="solid" seed={i + 110} sw={1.6} style={{ rotate: `${i * 61}deg` }} />,
  },
  {
    id: "ice-cream", price: 5.99, name: "Ice cream", bits: 1,
    art: (
      <>
        <RLine x1={66} y1={36} x2={86} y2={6} seed={9} sw={5} />
        <RCurve points={[[22, 40], [24, 26], [38, 18], [50, 23], [64, 19], [76, 28], [78, 40]]} fill="var(--red-fill)" fillStyle="solid" seed={1} sw={3} />
        <RPoly points={[[18, 40], [82, 40], [74, 95], [26, 95]]} fill="var(--teal-fill)" fillStyle="solid" seed={2} sw={3} />
        <RPoly points={[[18, 40], [82, 40], [81, 49], [19, 49]]} fill="var(--paper)" fillStyle="solid" seed={3} sw={2.4} />
        <text x="50" y="69" textAnchor="middle" className="sp-word sp-word--sm">ice</text>
        <text x="50" y="84" textAnchor="middle" className="sp-word sp-word--sm">cream</text>
      </>
    ),
    bit: () => (
      <>
        <RCurve points={[[-120, 6], [-84, -16], [-30, -20], [40, -22], [96, -12], [124, 8], [80, 26], [10, 30], [-70, 26], [-120, 6]]} fill="var(--red-fill)" fillStyle="solid" seed={130} sw={2.6} />
        <RCurve points={[[-42, 4], [-44, -26], [-18, -54], [20, -54], [44, -28], [42, 4], [20, 12], [0, 5], [-22, 13], [-42, 4]]} fill="var(--red-fill)" fillStyle="solid" seed={131} sw={3} />
        <circle cx="-14" cy="-26" r="3.4" fill="var(--ink)" /><circle cx="14" cy="-26" r="3.4" fill="var(--ink)" />
        <RCurve points={[[-10, -8], [0, -14], [10, -8]]} seed={132} sw={2.6} />
      </>
    ),
  },
];

function Bean({ x, y, r, s }: { x: number; y: number; r: number; s: number }) {
  return <path d="M-11 -2C-12 -10 0 -11 9 -7C17 -3 14 8 6 7C1 6 0 2 -4 5C-9 8 -11 3 -11 -2Z" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />;
}

// Where the pieces of each food settle in the pan, spread like seeds in a sunflower.
const pieces = foods.map((f, k) => {
  const rand = rng(k + 5);
  return Array.from({ length: f.bits }, (_, i) => {
    if (f.bits === 1) return { x: 292, y: 176, node: f.bit(0), i };
    const a = i * 2.4 + k * 0.9, r = Math.sqrt((i + 0.6) / f.bits);
    return { x: 290 + Math.cos(a) * r * 178 + rand() * 12, y: 176 + Math.sin(a) * r * 46 + rand() * 6, node: f.bit(i), i };
  });
});

const recipes = [
  { name: "Lemon and spinach orzo", needs: ["orzo", "spinach", "lemon"], also: ["garlic", "parmesan"] },
  { name: "Garlicky tomato beans", needs: ["garlic", "tomatoes", "beans"], also: ["parmesan", "spinach"] },
  { name: "Lemony chickpea salad", needs: ["chickpeas", "lemon"], also: ["tomatoes", "parmesan"] },
];

const alone: Record<string, string> = {
  orzo: "Orzo. Pasta posing as rice. It’d love some greens.",
  spinach: "A whole bunch cooks down to one forkful. Call for help.",
  lemon: "One lemon. Bright start. Very short dinner.",
  garlic: "Smells like somebody lives here now. Keep going.",
  tomatoes: "Can’t go wrong with tomatoes. What else is there?",
  beans: "Beans can wait. Take your time.",
  chickpeas: "Chickpeas. Just a squeeze of something sour, please.",
  parmesan: "That’s a snack. A good one, but it’s no supper.",
  "ice-cream": "Ice cream in a hot pan. Looks happy. Better hurry.",
};
const shrugs = ["Not in the book. Bold, though.", "I’ve seen worse on a Tuesday.", "Most good cooking begins this way. Take one out and try again."];
const list = (ids: string[]) => ids.map((id) => foods.find((f) => f.id === id)!.name.toLowerCase()).join(" and ");

function judge(pan: string[]): { say: string; recipe?: string } {
  if (!pan.length) return { say: "Butter’s melting. Throw something in." };
  const recipe = recipes.find((r) => r.needs.every((n) => pan.includes(n)) && pan.every((p) => r.needs.includes(p) || r.also.includes(p)));
  if (recipe) return { recipe: recipe.name, say: "That’s supper. The recipe’s in the app." };
  if (pan.length === 1) return { say: alone[pan[0]] };
  if (pan.length > 6) return { say: "That’s the whole kitchen. We call it soup." };
  if (pan.includes("ice-cream")) return { say: pan.length === 2 && pan.includes("lemon") ? "That’s dessert. It might even work." : "Somewhere a chef just shivered. Fish out the ice cream and we’ll keep quiet." };
  const close = recipes
    .filter((r) => pan.every((p) => r.needs.includes(p) || r.also.includes(p)))
    .map((r) => r.needs.filter((n) => !pan.includes(n)))
    .sort((a, b) => a.length - b.length)[0];
  return { say: close ? `Getting warm. This is asking for ${list(close)}.` : shrugs[pan.length % shrugs.length] };
}

const sizzle = (gain = 0.09) => {
  noise({ length: 1.1, gain, from: 5200 });
  noise({ length: 0.12, gain: gain * 1.4, from: 900, type: "lowpass" });
};

type Rect = { x: number; y: number };
const middle = (el: Element): Rect => {
  const b = el.getBoundingClientRect();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
// Keyframes for a hop from one place to another along a real arc.
function hop(dx: number, dy: number, up: number, from = 0.5) {
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return { transform: `translate(${dx * (1 - t)}px, ${dy * (1 - t) - Math.sin(Math.PI * t) * up}px) rotate(${(1 - t) * -140}deg) scale(${from + (1 - from) * t})` };
  });
}

export function SupperToy({ children }: { children: React.ReactNode }) {
  const [at, setAt] = useState(3);
  const [seen, setSeen] = useState(3);
  const [pan, setPan] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [aside, setAside] = useState("");
  const [held, setHeld] = useState(false);
  const rows = useRef<HTMLOListElement>(null);
  const shelf = useRef<HTMLUListElement>(null);
  const stove = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const auto = useRef(0);
  const last = useRef(3);
  const { say, recipe } = aside ? { say: aside, recipe: undefined } : judge(pan);

  const scan = (to: number) => {
    to = Math.max(0, Math.min(foods.length, to));
    setAt(to);
    for (; last.current < Math.floor(to + 0.4); last.current++) {
      const i = last.current;
      tone([1568], { length: 0.07, gain: 0.035, type: "square" });
      const row = rows.current!.children[i], art = shelf.current!.children[i].querySelector(".sp-art")!;
      if (!still()) {
        const a = middle(row), b = middle(art);
        art.animate(hop(a.x - b.x, a.y - b.y, 90, 0.4), { duration: 620, easing: "linear" });
      }
    }
    setSeen(last.current);
  };
  const phone = useDrag({
    threshold: 1,
    onStart: () => {
      clearInterval(auto.current);
      start.current = at;
      setHeld(true);
    },
    onMove: ({ dy }) => scan(start.current + dy / rows.current!.children[0].getBoundingClientRect().height),
    onEnd: () => setHeld(false),
  });
  const scanAll = () => {
    clearInterval(auto.current);
    let to = last.current;
    auto.current = window.setInterval(() => {
      scan(++to);
      if (to >= foods.length) clearInterval(auto.current);
    }, 280);
  };
  const phoneKey = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, End: 99, Home: -99 }[e.key];
    if (!step) return;
    e.preventDefault();
    scan(at + step);
  };

  const shake = (strong = true) => {
    sizzle(strong ? 0.12 : 0.09);
    if (still()) return;
    const s = stove.current!;
    s.querySelector(".sp-skillet")!.animate([{ transform: "none" }, { transform: `translate(${strong ? -26 : 0}px, 6px) rotate(${strong ? 3 : 0}deg)` }, { transform: `translate(${strong ? 14 : 0}px, ${strong ? -12 : 3}px) rotate(${strong ? -5 : 0}deg)` }, { transform: "none" }], { duration: strong ? 520 : 220, easing: "ease-in-out" });
    if (strong)
      s.querySelectorAll(".sp-bit").forEach((b, i) => {
        const up = 60 + ((i * 37) % 90);
        b.animate([{ transform: "none", easing: "cubic-bezier(0.2, 0.6, 0.5, 1)" }, { transform: `translateY(${-up}px) rotate(${(i % 2 ? 1 : -1) * 180}deg)`, easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" }, { transform: `rotate(${(i % 2 ? 1 : -1) * 360}deg)` }], { duration: 440 + up * 2, delay: 120 + (i % 7) * 14 });
      });
  };
  const land = (id: string) => {
    const next = [...pan, id], made = judge(next).recipe;
    setAside("");
    setPan((p) => (p.includes(id) ? p : [...p, id]));
    sizzle();
    requestAnimationFrame(() => shake(false));
    if (made) {
      setFound((f) => (f.includes(made) ? f : [...f, made]));
      [523, 659, 784, 1047].forEach((f, i) => tone([f], { at: 0.15 + i * 0.09, length: 0.22, gain: 0.05, type: "triangle" }));
    }
  };
  // Throws a food from where it is (an offset from its shelf) with a speed in px/ms.
  const fly = (id: string, el: HTMLElement, x: number, y: number, vx: number, vy: number) => {
    const home = middle(el), base = { x: home.x - x, y: home.y - y };
    const mouth = stove.current!.querySelector(".sp-mouth")!.getBoundingClientRect();
    const target = { x: mouth.x + mouth.width / 2 - base.x, y: mouth.y + mouth.height / 2 - base.y, half: mouth.width / 2 };
    const g = 0.0026, floor = target.y + mouth.height * 1.1;
    const drop = Math.max(0, target.y - y), time = (-vy + Math.sqrt(vy * vy + 2 * g * drop)) / g;
    const off = x + vx * time - target.x;
    // A little help for throws that are nearly in.
    if (y < target.y && Math.abs(off) < target.half * 1.5) vx -= (off - Math.max(-0.6, Math.min(0.6, off / target.half)) * target.half) / time;
    let prev = performance.now(), turn = 0, bounces = 0;
    const step = (now: number) => {
      const dt = Math.min(32, now - prev);
      prev = now;
      const was = y;
      x += vx * dt;
      y += vy * dt + (g * dt * dt) / 2;
      vy += g * dt;
      turn += vx * dt * 0.35;
      if (vy > 0 && was <= target.y && y >= target.y && Math.abs(x - target.x) < target.half) {
        el.style.transform = "";
        return land(id);
      }
      if (y > floor) {
        y = floor;
        vy *= -0.45;
        vx *= 0.6;
        tone([140], { length: 0.05, gain: 0.05 });
        if (++bounces === 3) {
          el.style.transform = "";
          el.animate(hop(x, y, 120, 1), { duration: 700, easing: "linear" });
          return setAside("Five-second rule. It hopped back on the shelf.");
        }
      }
      el.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const toss = (id: string, el: HTMLElement) => {
    if (still()) return land(id);
    const a = middle(el), b = middle(stove.current!.querySelector(".sp-mouth")!), t = 640;
    fly(id, el, 0, 0, (b.x - a.x) / t, (b.y - a.y) / t - 0.0013 * t);
  };
  const takeOut = (id: string) => {
    const el = shelf.current!.querySelector(`[data-food="${id}"] .sp-art`)!, a = middle(stove.current!.querySelector(".sp-mouth")!), b = middle(el);
    setAside("");
    setPan((p) => p.filter((f) => f !== id));
    if (!still()) el.animate(hop(a.x - b.x, a.y - b.y, 120), { duration: 640, easing: "linear" });
  };

  return (
    <>
      <div className="sp-paper">
        <section className="sp-receipt" aria-label="Example grocery receipt">
          <Tear seed={3} />
          <p className="sp-store">
            Corner Market
            <span>an example receipt</span>
          </p>
          <div className="sp-scan">
            <ol className="sp-rows" ref={rows}>
              {foods.map((f, i) => (
                <li key={f.id} data-seen={i < seen || undefined}>
                  <span>{f.name}</span>
                  <span>{f.price.toFixed(2)}</span>
                </li>
              ))}
            </ol>
            <div className="sp-phone" role="slider" tabIndex={0} aria-label="Phone scanner" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={foods.length} aria-valuenow={seen} aria-valuetext={`${seen} of ${foods.length} items scanned`} data-held={held || undefined} style={{ "--at": at } as React.CSSProperties} onKeyDown={phoneKey} {...phone}>
              <svg viewBox="0 0 400 176" preserveAspectRatio="none" aria-hidden="true">
                <RRect x={3} y={3} w={394} h={170} r={30} seed={2} sw={3.4} rough={1.2} />
                <RRect x={14} y={13} w={372} h={150} r={22} seed={3} sw={2} rough={0.8} />
                <RLine x1={24} y1={74} x2={24} y2={102} sw={7} seed={5} rough={0.3} />
                {[[36, 42, 1, 1], [348, 42, -1, 1], [36, 134, 1, -1], [348, 134, -1, -1]].map(([x, y, a, b]) => <RPoly key={`${x}${y}`} open points={[[x + 20 * a, y - 14 * b], [x, y - 14 * b], [x, y + 6 * b]]} stroke="var(--blue)" sw={3.4} seed={x + y} />)}
                <RLine x1={36} y1={88} x2={348} y2={88} stroke="var(--red)" sw={3.4} seed={8} className="sp-beam" />
                <REllipse cx={367} cy={88} w={22} h={30} fill="var(--paper)" fillStyle="solid" sw={2.4} seed={9} />
              </svg>
            </div>
          </div>
          <p className="sp-total">
            <span>{foods.length} items</span>
            <span>{foods.reduce((a, f) => a + f.price, 0).toFixed(2)}</span>
          </p>
          <button type="button" className="gr-btn gr-btn--secondary sp-all" onClick={scanAll} disabled={seen === foods.length}>
            {seen === foods.length ? "All put away" : "Scan the rest for me"}
          </button>
        </section>
        {children}
      </div>

      <section className="sp-pantry" aria-label="Pantry">
        <p className="note sp-hint">
          {seen < foods.length ? "Drag the phone down the receipt. Groceries jump onto the shelf." : "Now toss something at the pan. A tap works too."}
        </p>
        <ul ref={shelf}>
          {foods.map((f, i) => (
            <Shelf key={f.id} food={f} ready={i < seen} cooking={pan.includes(f.id)} onToss={toss} onFly={fly} onTakeOut={takeOut} />
          ))}
          <li className="sp-dog">
            <button type="button" aria-label="Pet the dog" onClick={() => setAside("The dog lives here. The dog stays out of the pan.")}>
              {dog}
            </button>
            {plank}
            <span className="sp-label" aria-hidden="true">Not food</span>
          </li>
        </ul>
      </section>

      <section className="sp-stove" ref={stove} aria-label="Stove">
        <div className="sp-ticket boxed" role="status" data-found={!!recipe || undefined}>
          <Frame w={330} h={150} r={12} seed={recipe ? 6 : 4} fill={recipe ? "var(--green-fill)" : undefined} />
          {recipe && <b className="title">{recipe}</b>}
          <span>{say}</span>
        </div>
        <div className="sp-top">
          <svg className="sp-counter" viewBox="0 0 3000 40" aria-hidden="true">{counter}</svg>
          <button type="button" className="sp-pan" aria-label="Shake the pan" onClick={() => shake()}>
            <svg viewBox="0 0 720 342" aria-hidden="true">
              <Stove hot={pan.length > 0} />
              <g className="sp-skillet">
                {skillet}
                {foods.map((f, k) => pan.includes(f.id) && pieces[k].map((p) => (
                  <g key={`${f.id}${p.i}`} transform={`translate(${p.x} ${p.y}) scale(${f.bits > 1 ? 1.28 : 1})`}>
                    <g className="sp-pop" style={{ animationDelay: `${p.i * 12}ms` }}>
                      <g className="sp-bit">{p.node}</g>
                    </g>
                  </g>
                )))}
                {rim}
              </g>
              <ellipse className="sp-mouth" cx="290" cy="172" rx="200" ry="52" fill="none" />
            </svg>
          </button>
        </div>
        <div className="sp-tools">
          <button type="button" className="gr-btn gr-btn--secondary" onClick={() => shake()}>
            Shake the pan
          </button>
          <button type="button" className="gr-btn gr-btn--ghost" onClick={() => pan.forEach(takeOut)} disabled={!pan.length}>
            Empty it
          </button>
          <p className="note">{found.length ? `${found.length} of ${recipes.length} recipes found${found.length === recipes.length ? ". You can cook." : ""}` : `${recipes.length} recipes are hiding on that shelf`}</p>
        </div>
      </section>
    </>
  );
}

function Shelf({ food, ready, cooking, onToss, onFly, onTakeOut }: { food: Food; ready: boolean; cooking: boolean; onToss: (id: string, el: HTMLElement) => void; onFly: (id: string, el: HTMLElement, x: number, y: number, vx: number, vy: number) => void; onTakeOut: (id: string) => void }) {
  const art = useRef<HTMLSpanElement>(null);
  const drag = useDrag({
    onMove: ({ dx, dy }) => ready && !cooking && (art.current!.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 14}deg) scale(1.08)`),
    onEnd: ({ dx, dy, vx, vy, moved }) => ready && !cooking && moved && onFly(food.id, art.current!, dx, dy, vx, vy),
  });
  return (
    <li data-food={food.id} data-state={!ready ? "waiting" : cooking ? "cooking" : "ready"}>
      <button type="button" disabled={!ready} aria-label={cooking ? `Take the ${food.name.toLowerCase()} out of the pan` : `Toss the ${food.name.toLowerCase()} into the pan`} onClick={() => (cooking ? onTakeOut(food.id) : onToss(food.id, art.current!))} {...drag}>
        <span className="sp-art" ref={art}>
          <svg viewBox="0 0 100 100" aria-hidden="true">{food.art}</svg>
        </span>
      </button>
      {plank}
      <span className="sp-label" aria-hidden="true">{food.name}</span>
    </li>
  );
}

const Tear = ({ seed }: { seed: number }) => (
  <svg className="sp-tear" viewBox="0 0 340 14" preserveAspectRatio="none" aria-hidden="true">
    <RPoly points={[...Array.from({ length: 35 }, (_, i): Pt => [i * 10, i % 2 ? 2 : 12]), [340, 16], [0, 16]]} fill="var(--paper)" fillStyle="solid" stroke="none" seed={seed} />
    <RPoly open points={Array.from({ length: 35 }, (_, i): Pt => [i * 10, i % 2 ? 2 : 12])} seed={seed} sw={2.4} rough={0.7} />
  </svg>
);

const plank = (
  <svg className="sp-plank" viewBox="0 0 140 18" preserveAspectRatio="none" aria-hidden="true">
    <rect x="-2" y="1" width="144" height="15" fill="var(--orange-fill)" />
    <RLine x1={-3} y1={1} x2={143} y2={1} seed={4} sw={3} rough={0.6} />
    <RLine x1={-3} y1={16} x2={143} y2={16} seed={5} sw={3} rough={0.6} />
    <RLine x1={20} y1={7} x2={92} y2={8} seed={6} sw={1.6} rough={0.6} stroke="var(--orange)" />
    <RLine x1={70} y1={12} x2={128} y2={11} seed={7} sw={1.6} rough={0.6} stroke="var(--orange)" />
  </svg>
);

const dog = (
  <svg className="sp-art" viewBox="0 0 100 100" aria-hidden="true">
    <g className="sp-tail">
      <RCurve points={[[72, 88], [86, 84], [93, 72], [89, 58]]} stroke="var(--ink)" seed={1} sw={12} rough={0.6} />
      <RCurve points={[[72, 88], [86, 84], [93, 72], [89, 58]]} stroke="var(--orange-fill)" seed={1} sw={6} rough={0.6} />
    </g>
    <RCurve points={[[22, 95], [23, 76], [30, 62], [44, 56], [60, 62], [74, 76], [78, 95], [50, 96], [22, 95]]} fill="var(--orange-fill)" fillStyle="solid" seed={2} sw={3} />
    <RCurve points={[[58, 94], [57, 84], [64, 77], [72, 78]]} seed={3} sw={2.4} rough={0.5} />
    <REllipse cx={33} cy={91} w={17} h={10} fill="var(--paper)" fillStyle="solid" seed={4} sw={2.6} />
    <REllipse cx={51} cy={91} w={17} h={10} fill="var(--paper)" fillStyle="solid" seed={5} sw={2.6} />
    <RCurve points={[[27, 58], [42, 64], [58, 58]]} stroke="var(--ink)" seed={6} sw={10} rough={0.4} />
    <RCurve points={[[27, 58], [42, 64], [58, 58]]} stroke="var(--red)" seed={6} sw={5} rough={0.4} />
    <REllipse cx={42} cy={69} w={9} h={9} fill="var(--yellow-fill)" fillStyle="solid" seed={7} sw={2.2} />
    <RCurve points={[[21, 34], [24, 16], [42, 9], [60, 16], [63, 34], [57, 50], [42, 57], [27, 50], [21, 34]]} fill="var(--orange-fill)" fillStyle="solid" seed={8} sw={3} />
    <RCurve points={[[28, 14], [15, 15], [7, 30], [8, 46], [17, 49], [23, 37], [28, 14]]} fill="var(--orange)" fillStyle="solid" seed={9} sw={3} />
    <RCurve points={[[56, 14], [69, 15], [77, 30], [76, 46], [67, 49], [61, 37], [56, 14]]} fill="var(--orange)" fillStyle="solid" seed={10} sw={3} />
    <path d="M38 47v7q4 5 8 0v-7z" fill="var(--red-fill)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
    <REllipse cx={42} cy={41} w={25} h={16} fill="var(--paper)" fillStyle="solid" seed={11} sw={2.2} />
    <ellipse cx={34} cy={28} rx={2.7} ry={3.5} fill="var(--ink)" />
    <ellipse cx={50} cy={28} rx={2.7} ry={3.5} fill="var(--ink)" />
    <ellipse cx={42} cy={36.5} rx={5} ry={3.6} fill="var(--ink)" />
    <path d="M42 40v4M42 44q-4 4-8 0M42 44q4 4 8 0" stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>
);

const counter = (
  <>
    <rect y="4" width="3000" height="22" fill="var(--paper)" />
    <RLine x1={0} y1={4} x2={3000} y2={4} sw={3.4} seed={2} rough={2} />
    <RLine x1={0} y1={26} x2={3000} y2={26} sw={2.6} seed={3} rough={2} />
    {[760, 1010, 1230, 1905, 2080, 2310].map((x) => <RLine key={x} x1={x} y1={14} x2={x + 70} y2={15} stroke="var(--border-strong)" seed={x} sw={2} />)}
  </>
);
const tiles = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [10, 1], [9, 2], [10, 2], [8, 3], [9, 3], [10, 3], [0, 3], [9, 4], [10, 4]].map(([x, y]) => <RRect key={`${x}${y}`} x={x * 66} y={y * 66 + 6} w={58} h={58} r={5} stroke="var(--dot)" sw={2.6} seed={x * 7 + y} />);

const flame = (x: number, h: number): Pt[] => [[x - 9, 322], [x - 11, 322 - h * 0.45], [x - 1, 322 - h], [x + 10, 322 - h * 0.42], [x + 8, 322], [x - 9, 322]];
const burner = (
  <>
    <RPoly points={[[60, 326], [520, 326], [500, 340], [80, 340]]} fill="var(--gray-fill)" fillStyle="solid" seed={3} sw={2.8} />
    {[110, 290, 470].map((x) => <RLine key={x} x1={x} y1={300} x2={x} y2={326} seed={x} sw={5} rough={0.4} />)}
    <RLine x1={92} y1={300} x2={488} y2={300} seed={9} sw={5} rough={0.6} />
  </>
);
const flames = [150, 186, 222, 258, 322, 358, 394, 430].map((x, i) => (
  <g key={x} className="sp-flame" style={{ animationDelay: `${i * -90}ms` }}>
    <RCurve points={flame(x, 24 + (i % 3) * 5)} fill="var(--blue-fill)" fillStyle="solid" stroke="var(--blue)" sw={2.4} seed={i + 2} />
  </g>
));
const Stove = ({ hot }: { hot: boolean }) => (
  <>
    {tiles}
    {burner}
    <g data-hot={hot || undefined} className="sp-flames">{flames}</g>
    <g className="sp-steam" data-hot={hot || undefined}>
      {[200, 292, 384].map((x, i) => (
        <RCurve key={x} points={[[x, 104], [x - 14, 78], [x + 12, 50], [x - 8, 22], [x + 8, -6]]} stroke="var(--text-tertiary)" sw={3} seed={i + 4} style={{ animationDelay: `${i * -700}ms` }} />
      ))}
    </g>
  </>
);
const skillet = (
  <>
    <RPoly points={[[486, 160], [688, 118], [706, 124], [708, 140], [694, 148], [492, 194]]} fill="var(--hair)" fillStyle="solid" seed={5} sw={3.2} />
    <REllipse cx={684} cy={133} w={18} h={10} fill="var(--board)" fillStyle="solid" seed={6} sw={2.2} />
    <RCurve points={[[62, 176], [76, 226], [112, 270], [170, 292], [290, 299], [410, 292], [468, 270], [504, 226], [518, 176]]} fill="var(--ink)" gap={7} seed={7} sw={3.4} />
    <REllipse cx={290} cy={172} w={456} h={150} fill="var(--gray-fill)" fillStyle="solid" seed={8} sw={3.6} />
    <REllipse cx={290} cy={176} w={416} h={124} fill="var(--bg-tertiary)" fillStyle="solid" seed={9} sw={2} />
    <RCurve points={[[196, 190], [214, 176], [250, 174], [280, 184], [272, 200], [236, 208], [202, 204], [196, 190]]} fill="var(--yellow-fill)" fillStyle="solid" stroke="var(--yellow)" seed={10} sw={2} />
    <RPoly points={[[222, 178], [250, 174], [258, 188], [230, 193]]} fill="var(--note)" fillStyle="solid" seed={11} sw={2.2} />
  </>
);
const rim = <RCurve points={[[96, 212], [150, 236], [226, 247], [290, 249], [354, 247], [430, 236], [484, 212]]} seed={12} sw={2.6} />;
