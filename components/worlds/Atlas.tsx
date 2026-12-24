"use client";

import { useEffect, useRef, useState } from "react";
import { Frame, RArrow, RCurve, REllipse, RLine, RPoly } from "@/components/ink/Rough";
import { type Pt, rng } from "@/lib/rough";
import { noise, tone } from "@/lib/sound";
import "./atlas.css";

type Code = "JP" | "TH" | "NG" | "IE" | "CO" | "FR" | "IT" | "PL" | "SE" | "CH" | "PE" | "BW";
type Step = "flag" | "capital";
type Country = {
  name: string;
  capital: string;
  at: Pt; // the capital, on the drawn map
  countries: string[]; // look-alike flags
  capitals: string[]; // nearby capitals
  hint: Record<Step, string>;
  hello: string;
  fact: string;
};

const world: Record<Code, Country> = {
  JP: {
    name: "Japan", capital: "Tokyo", at: [1037.2, 164.9], countries: ["Bangladesh", "South Korea", "Palau"], capitals: ["Seoul", "Beijing", "Manila"],
    hint: { flag: "That red dot is the sun. Think of islands way out east.", capital: "It was called Edo until 1868." },
    hello: "Konnichiwa!", fact: "In snowy Nagano, wild macaques take a dip in hot springs.",
  },
  TH: {
    name: "Thailand", capital: "Bangkok", at: [932.1, 249.9], countries: ["Costa Rica", "Cambodia", "Netherlands"], capitals: ["Hanoi", "Phnom Penh", "Kuala Lumpur"],
    hint: { flag: "Red outside, blue in the middle. Costa Rica has it the other way around.", capital: "People who live there call it Krung Thep." },
    hello: "Sawatdee!", fact: "The capital’s full name has 168 letters, a world record.",
  },
  NG: {
    name: "Nigeria", capital: "Abuja", at: [624.9, 268], countries: ["Ghana", "Pakistan", "Ireland"], capitals: ["Lagos", "Accra", "Niamey"],
    hint: { flag: "Green, white, green. More people live here than anywhere else in Africa.", capital: "Lagos is the biggest city, but in 1991 the capital moved inland." },
    hello: "Hello!", fact: "A student aged 23 designed that flag for a contest in 1959.",
  },
  IE: {
    name: "Ireland", capital: "Dublin", at: [582.1, 97.8], countries: ["Ivory Coast", "Italy", "India"], capitals: ["London", "Edinburgh", "Reykjavik"],
    hint: { flag: "Green goes next to the pole. Ivory Coast puts orange there.", capital: "It’s where the River Liffey meets the sea." },
    hello: "Hello!", fact: "Newgrange, an old stone tomb here, is older than Egypt’s great pyramids.",
  },
  CO: {
    name: "Colombia", capital: "Bogotá", at: [353.4, 284.8], countries: ["Ecuador", "Venezuela", "Romania"], capitals: ["Quito", "Caracas", "Lima"],
    hint: { flag: "Ecuador and Venezuela use these colors too. Both add something in the middle.", capital: "It’s more than 8,000 feet up in the Andes." },
    hello: "Hola!", fact: "They call Caño Cristales the river of five colors.",
  },
  FR: {
    name: "France", capital: "Paris", at: [606.9, 114.5], countries: ["Netherlands", "Luxembourg", "Italy"], capitals: ["Brussels", "Madrid", "Bern"],
    hint: { flag: "Blue, white and red, standing up. On the Dutch flag, those colors lie down.", capital: "Find a tall iron tower." },
    hello: "Bonjour!", fact: "On sunny days the Eiffel Tower leans a bit away from the sun.",
  },
  IT: {
    name: "Italy", capital: "Rome", at: [638.1, 140.9], countries: ["Ireland", "Mexico", "Hungary"], capitals: ["Athens", "Madrid", "Vienna"],
    hint: { flag: "Red comes last. Ireland’s ends in orange, and Mexico’s has an eagle.", capital: "They say all roads lead there." },
    hello: "Ciao!", fact: "San Marino and Vatican City are two whole countries inside it.",
  },
  PL: {
    name: "Poland", capital: "Warsaw", at: [660.5, 101.9], countries: ["Indonesia", "Monaco", "Austria"], capitals: ["Prague", "Vilnius", "Berlin"],
    hint: { flag: "White goes on top. Indonesia and Monaco put red there.", capital: "Marie Curie was born there." },
    hello: "Dzień dobry!", fact: "Marie Curie named the element polonium for Poland.",
  },
  SE: {
    name: "Sweden", capital: "Stockholm", at: [649.6, 76.2], countries: ["Finland", "Norway", "Denmark"], capitals: ["Oslo", "Helsinki", "Copenhagen"],
    hint: { flag: "The Nordic countries share this cross. Here it’s yellow on blue.", capital: "It’s built across 14 islands." },
    hello: "Hej!", fact: "Every winter they rebuild the Icehotel. Every spring it melts.",
  },
  CH: {
    name: "Switzerland", capital: "Bern", at: [622.1, 121.6], countries: ["Denmark", "Austria", "Georgia"], capitals: ["Zurich", "Geneva", "Vienna"],
    hint: { flag: "Check the shape. Very few countries fly a square flag.", capital: "Skip the two most famous cities. Pick the short one." },
    hello: "Grüezi!", fact: "It’s a square flag, except on Swiss boats.",
  },
  PE: {
    name: "Peru", capital: "Lima", at: [344.9, 349.5], countries: ["Canada", "Austria", "Poland"], capitals: ["Quito", "Bogotá", "Santiago"],
    hint: { flag: "Red, white, red. No maple leaf.", capital: "It’s on the coast. A bean goes by the same name." },
    hello: "Hola!", fact: "Here in the Andes, a giant plant can take a century to bloom.",
  },
  BW: {
    name: "Botswana", capital: "Gaborone", at: [683.9, 398.3], countries: ["Namibia", "Somalia", "Finland"], capitals: ["Windhoek", "Harare", "Lusaka"],
    hint: { flag: "The Kalahari Desert covers most of this country.", capital: "It starts with G and sits near the South African border." },
    hello: "Dumela!", fact: "The Okavango River fans out into the desert. It never gets to the sea.",
  },
};

// Null Island: zero degrees north, zero degrees east.
const NULL: Pt = [600, 303];
const FIRST: Code[] = ["JP", "TH", "NG", "IE", "CO"];

type Card = { code: Code; step: Step; again?: boolean };
type Phase = "ask" | "miss" | "fly" | "land" | "done";
type Mood = "wave" | "curious" | "search" | "cheer" | "sleep";

function shuffle<T>(list: T[], rand: () => number) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const optionsFor = ({ code, step, again }: Card) => {
  const c = world[code], right = step === "flag" ? c.name : c.capital;
  return shuffle([right, ...(step === "flag" ? c.countries : c.capitals)], rng(code.charCodeAt(0) * 31 + code.charCodeAt(1) * (step === "flag" ? 7 : 11) + (again ? 5 : 0)));
};

function hop(a: Pt, b: Pt) {
  const lift = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.26 + 14;
  const c: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - lift];
  const at = (t: number): Pt => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
  return { at, d: `M${a.join(" ")}Q${c.map(Math.round).join(" ")} ${b.join(" ")}` };
}

export function Trip() {
  const [trip, setTrip] = useState(FIRST);
  const [cards, setCards] = useState<Card[]>(() => FIRST.map((code) => ({ code, step: "flag" })));
  const [phase, setPhase] = useState<Phase>("ask");
  const [wrong, setWrong] = useState("");
  const [stamps, setStamps] = useState<Code[]>([]);
  const [asleep, setAsleep] = useState(false);
  const plane = useRef<SVGGElement>(null), trail = useRef<SVGPathElement>(null), next = useRef<HTMLButtonElement>(null), question = useRef<HTMLHeadingElement>(null);
  const card = cards[0] as Card | undefined;
  const here = stamps.length ? world[stamps[stamps.length - 1]] : null;
  const from = phase === "land" || phase === "done" ? (stamps.length > 1 ? world[stamps[stamps.length - 2]].at : NULL) : (here?.at ?? NULL);

  // Trunk nods off after half a minute without an answer.
  useEffect(() => {
    setAsleep(false);
    if (phase === "fly") return;
    const t = setTimeout(() => setAsleep(true), 30000);
    return () => clearTimeout(t);
  }, [cards, phase]);

  useEffect(() => {
    if (phase !== "fly" || !card) return;
    const to = world[card.code].at, path = hop(from, to), start = performance.now();
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 900 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 2.6;
    let raf = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - start) / ms), t = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      const [x, y] = path.at(t), [u, v] = path.at(Math.min(1, t + 0.01)), [m, n] = path.at(Math.max(0, t - 0.01));
      plane.current?.setAttribute("transform", `translate(${x} ${y}) rotate(${(Math.atan2(v - n, u - m) * 180) / Math.PI}) scale(${1 + Math.sin(t * Math.PI) * 0.5})`);
      trail.current?.setAttribute("d", Array.from({ length: 41 }, (_, i) => path.at((t * i) / 40)).map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join(""));
      if (p < 1) return void (raf = requestAnimationFrame(tick));
      setStamps((s) => [...s, card.code]);
      setPhase("land");
      noise({ from: 260, type: "lowpass", length: 0.14, gain: 0.9 });
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => { if (phase !== "ask" && phase !== "fly") next.current?.focus({ preventScroll: true }); }, [phase]);

  const pick = (answer: string) => {
    if (phase !== "ask" || !card) return;
    const c = world[card.code];
    if (answer !== (card.step === "flag" ? c.name : c.capital)) {
      setWrong(answer);
      setPhase("miss");
      tone([262], { length: 0.16, gain: 0.05, type: "triangle" });
      tone([220], { at: 0.15, length: 0.24, gain: 0.05, type: "triangle" });
      return;
    }
    tone([659], { length: 0.12, gain: 0.05, type: "triangle" });
    tone([880], { at: 0.11, length: 0.2, gain: 0.05, type: "triangle" });
    if (card.step === "flag") setCards([{ ...card, step: "capital" }, ...cards.slice(1)]);
    else { setPhase("fly"); noise({ from: 500, type: "bandpass", length: 1.6, gain: 0.12 }); }
  };

  const go = () => {
    const [first, ...rest] = cards;
    if (phase === "miss") setCards([...rest, { ...first, again: true }]);
    if (phase === "land") setCards(rest);
    if (phase === "done") {
      const codes = shuffle(Object.keys(world) as Code[], Math.random).slice(0, 5).sort((a, b) => world[b].at[0] - world[a].at[0]);
      setTrip(codes);
      setCards(codes.map((code) => ({ code, step: "flag" })));
      setStamps([]);
    }
    setWrong("");
    setPhase(phase === "land" && !rest.length ? "done" : "ask");
    if (phase !== "land" || rest.length) question.current?.focus({ preventScroll: true });
  };

  const c = card && world[card.code];
  const mood: Mood = asleep ? "sleep" : phase === "miss" ? "search" : phase === "land" || phase === "done" ? "cheer" : card?.step === "capital" || phase === "fly" ? "wave" : "curious";
  const says =
    phase === "miss" ? `${c!.hint[card!.step]} ${cards.length > 1 ? "We’ll come back to it." : ""}`
    : phase === "fly" ? `${c!.capital} it is. Hold on to your handle!`
    : phase === "land" ? `${here!.hello} ${here!.fact}`
    : phase === "done" ? "Five stamps! If you’re not tired, the rest of the world’s in the app."
    : card!.step === "capital" ? `Yes, ${c!.name}! Where do we land?`
    : card!.again ? "This one again. You’ve got it this time."
    : stamps.length ? "Next flag. Where to?" : "Hi, I’m Trunk. Tell me whose flag that is. I’ll book the plane.";
  const spot = phase === "ask" && card!.step === "flag" ? (here?.at ?? NULL) : (c ?? here!).at;
  const asking = phase === "done" ? "Trip complete" : phase === "land" ? `Welcome to ${here!.capital}` : phase === "fly" ? `Flying to ${c!.name}` : card!.step === "flag" ? "Whose flag is this?" : `What’s the capital of ${c!.name}?`;

  return (
    <div className="at-trip">
      <WorldMap trip={trip} stamps={stamps} target={phase !== "done" && card && (card.step === "capital" || phase === "land") ? card.code : undefined} spot={spot} flying={phase === "fly"} at={here?.at ?? NULL} plane={plane} trail={trail} />

      <div className="at-desk">
        <div className="at-flag">{card ? <Flag code={card.code} /> : <Flag code={trip[4]} />}</div>

        <div className="at-quiz">
          <p className="caption">
            {phase === "done" ? "All five stamps" : `Stop ${Math.min(5, stamps.length + (phase === "land" ? 0 : 1))} of 5`}
            {cards.some((k) => k.again) && ` · ${cards.filter((k) => k.again).length} coming back`}
          </p>
          <h3 className="heading" ref={question} tabIndex={-1}>
            {asking}
          </h3>
          {(phase === "ask" || phase === "miss") && (
            <div className="at-options" role="group" aria-label={asking}>
              {optionsFor(card!).map((o, i) => (
                <button key={`${card!.code}${card!.step}${o}`} className="at-option boxed" style={{ "--i": i } as React.CSSProperties} aria-disabled={phase === "miss"} data-wrong={o === wrong || undefined} onClick={() => pick(o)}>
                  <Frame w={250} h={54} r={14} seed={i + 21} />
                  {o}
                  {o === wrong && (
                    <svg className="at-cross" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                      <RLine x1={4} y1={34} x2={96} y2={6} stroke="var(--red)" sw={3} seed={5} />
                      <RLine x1={6} y1={8} x2={94} y2={33} stroke="var(--red)" sw={3} seed={6} />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          )}
          {phase !== "ask" && phase !== "fly" && (
            <button ref={next} className="gr-btn gr-btn--primary gr-btn--lg" onClick={go}>
              {phase === "miss" ? (cards.length > 1 ? "Save it for later" : "Try it again") : phase === "done" ? "Take another trip" : cards.length > 1 ? "Next stop" : "See the passport"}
            </button>
          )}
          <div className="at-trunk">
            <button className="at-poke" aria-label="Wake Trunk" onClick={() => { setAsleep(false); tone([520, 660], { length: 0.1, gain: 0.04, type: "triangle" }); }}>
              {(["wave", "curious", "search", "cheer", "sleep"] as const).map((m) => (
                <img key={m} src={`/play/trunk/${m}.webp`} alt="" width={180} height={165} data-on={m === mood} />
              ))}
            </button>
            <p className="at-says boxed" aria-live="polite">
              <Frame w={320} h={90} r={22} seed={17} fill="var(--paper)" fillStyle="solid" />
              {asleep ? "Zzz…" : says}
            </p>
          </div>
        </div>

        <Passport stamps={stamps} />
      </div>
    </div>
  );
}

// ---------- The map ----------

const smooth = (points: string) =>
  points.split("|").map((loop) => {
    const p = loop.split(" ").map((s) => s.split(",").map(Number) as Pt);
    const mid = (i: number) => { const a = p[i % p.length], b = p[(i + 1) % p.length]; return `${+((a[0] + b[0]) / 2).toFixed(1)} ${+((a[1] + b[1]) / 2).toFixed(1)}`; };
    return `M${mid(0)}${p.map((_, i) => `Q${p[(i + 1) % p.length].join(" ")} ${mid(i + 1)}`).join("")}Z`;
  }).join("");

type MapProps = { trip: Code[]; stamps: Code[]; target?: Code; spot: Pt; flying: boolean; at: Pt; plane: React.Ref<SVGGElement>; trail: React.Ref<SVGPathElement> };

function WorldMap({ trip, stamps, target, spot, flying, at, plane, trail }: MapProps) {
  const cx = Math.min(980, Math.max(220, spot[0])), cy = Math.min(345, Math.max(170, spot[1]));
  return (
    <svg className="svg at-map" viewBox="0 -6 1200 530" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Hand-drawn world map with a dotted flight path${stamps.length ? ` through ${stamps.map((s) => world[s].capital).join(", ")}` : ", starting at zero degrees, zero degrees"}`}>
      <defs>
        <pattern id="at-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-41)">
          <path d="M0 4.4C3 3.8 5 4.6 8 4.2" stroke="var(--green-fill)" strokeWidth="2.6" fill="none" />
        </pattern>
      </defs>
      <g className="at-camera" style={{ "--cx": `${-cx}px`, "--cy": `${-cy}px` } as React.CSSProperties}>
        <Sea />
        <path d={LAND_PATH} fill="var(--paper)" />
        <path d={LAND_PATH} fill="url(#at-hatch)" stroke="var(--ink)" strokeWidth={2.1} strokeLinejoin="round" />
        <path d={LAND_PATH} fill="none" stroke="var(--ink)" strokeWidth={0.7} transform="translate(1.6 1.2)" />
        {trip.map((code) => (
          <path key={code} d={smooth(SHAPES[code])} className="at-country" data-state={stamps.includes(code) ? "stamped" : target === code ? "target" : undefined} />
        ))}
        {stamps.map((code, i) => (
          <path key={code} d={hop(i ? world[stamps[i - 1]].at : NULL, world[code].at).d} className="at-route" />
        ))}
        {flying && <path ref={trail} className="at-route" />}
        {stamps.map((code) => (
          <circle key={code} cx={world[code].at[0]} cy={world[code].at[1]} r={3.6} fill="var(--red)" stroke="var(--ink)" strokeWidth={1.4} />
        ))}
        {target && !stamps.includes(target) && (
          <g className="at-pin" transform={`translate(${world[target].at.join(" ")})`}>
            <path d="M0 0C-3 -9 -12 -14 -12 -24A12 12 0 0 1 12 -24C12 -14 3 -9 0 0Z" fill="var(--red-fill)" stroke="var(--ink)" strokeWidth={2} />
            <text textAnchor="middle" y={-18} fontSize={17} fontWeight={700}>
              ?
            </text>
          </g>
        )}
        <g ref={plane} className="at-plane" transform={`translate(${at.join(" ")}) rotate(${stamps.length ? 0 : -24})`}>
          <path d="M21 0C20 -3 14 -4 8 -4L-4 -19L-9 -19L-3 -4L-13 -3.4L-18 -9L-21 -9L-18.5 0L-21 9L-18 9L-13 3.4L-3 4L-9 19L-4 19L8 4C14 4 20 3 21 0Z" fill="var(--orange-fill)" stroke="var(--ink)" strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M12 -1.5L15 -1.2M-10 0L4 0.4" stroke="var(--ink)" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

function Sea() {
  const wave = (x: number, y: number) => `M${x} ${y}q5 -5 10 0t10 0`;
  return (
    <g fill="none">
      <path d={[[90, 160], [130, 215], [240, 330], [450, 215], [500, 250], [820, 350], [870, 390], [780, 440], [900, 330], [1110, 260], [1130, 310], [1010, 480], [560, 470]].map(([x, y]) => wave(x, y)).join("")} stroke="var(--blue)" strokeWidth={1.8} strokeLinecap="round" opacity={0.6} />
      <path d="M8 303H1192" stroke="var(--red)" strokeWidth={1.6} strokeDasharray="9 8" opacity={0.6} />
      <text x={30} y={296} fontSize={14} className="at-label">
        the equator
      </text>

      <REllipse cx={600} cy={311} w={24} h={8} stroke="var(--blue)" sw={1.6} seed={3} />
      <RArrow points={[[540, 352], [558, 330], [586, 316]]} stroke="var(--ink)" sw={1.8} head={8} seed={4} />
      <text x={498} y={368} fontSize={15} className="at-label">
        Null Island
      </text>
      <text x={498} y={384} fontSize={12} className="at-label">
        0°, 0° (just a buoy)
      </text>

      <g>
        <RCurve points={[[118, 432], [120, 404], [136, 388], [150, 394], [146, 404], [136, 408], [138, 432]]} stroke="var(--ink)" fill="var(--teal-fill)" sw={2.2} gap={5} seed={11} />
        <RCurve points={[[152, 432], [160, 408], [176, 406], [186, 432]]} stroke="var(--ink)" fill="var(--teal-fill)" sw={2.2} gap={5} seed={12} />
        <RCurve points={[[198, 432], [205, 414], [217, 414], [225, 432]]} stroke="var(--ink)" fill="var(--teal-fill)" sw={2.2} gap={5} seed={13} />
        <RCurve points={[[236, 432], [244, 418], [256, 412], [250, 424], [262, 426]]} stroke="var(--ink)" sw={2.2} seed={14} />
        <circle cx={141} cy={396} r={1.8} fill="var(--ink)" />
        <RCurve points={[[104, 434], [140, 430], [180, 436], [220, 431], [272, 435]]} stroke="var(--blue)" sw={2} seed={15} />
        <text x={112} y={456} fontSize={14} className="at-label">
          not on the test
        </text>
      </g>

      <g className="at-compass" transform="translate(792 456)">
        <REllipse cx={0} cy={0} w={62} h={62} stroke="var(--ink)" sw={1.8} seed={21} />
        <RPoly points={[[0, -38], [7, -7], [38, 0], [7, 7], [0, 38], [-7, 7], [-38, 0], [-7, -7]]} stroke="var(--ink)" fill="var(--yellow-fill)" fillStyle="solid" sw={2} rough={0.6} seed={22} />
        <text textAnchor="middle" y={-42} fontSize={15} fontWeight={700}>
          N
        </text>
      </g>
    </g>
  );
}

// ---------- Flags, waving ----------

const RED = "#ce1126", WHITE = "#ffffff";
type Band = [u0: number, v0: number, u1: number, v1: number, color: string];
const rows = (...bands: [number, string][]): Band[] => {
  const total = bands.reduce((a, [n]) => a + n, 0);
  let v = 0;
  return bands.map(([n, color]) => [0, v / total, 1, (v += n) / total, color]);
};
const columns = (...colors: string[]): Band[] => colors.map((c, i) => [i / colors.length, 0, (i + 1) / colors.length, 1, c]);

const flags: Record<Code, { ratio: number; bands: Band[]; disc?: string }> = {
  JP: { ratio: 1.5, bands: [[0, 0, 1, 1, WHITE]], disc: "#bc002d" },
  TH: { ratio: 1.5, bands: rows([1, "#a51931"], [1, WHITE], [2, "#2d2a4a"], [1, WHITE], [1, "#a51931"]) },
  NG: { ratio: 2, bands: columns("#008751", WHITE, "#008751") },
  IE: { ratio: 2, bands: columns("#169b62", WHITE, "#ff883e") },
  CO: { ratio: 1.5, bands: rows([2, "#fcd116"], [1, "#003893"], [1, RED]) },
  FR: { ratio: 1.5, bands: columns("#0055a4", WHITE, "#ef4135") },
  IT: { ratio: 1.5, bands: columns("#009246", WHITE, "#ce2b37") },
  PL: { ratio: 1.6, bands: rows([1, WHITE], [1, "#dc143c"]) },
  SE: { ratio: 1.6, bands: [[0, 0, 1, 1, "#006aa7"], [5 / 16, 0, 7 / 16, 1, "#fecc00"], [0, 0.4, 1, 0.6, "#fecc00"]] },
  CH: { ratio: 1, bands: [[0, 0, 1, 1, "#da291c"], [6 / 32, 13 / 32, 26 / 32, 19 / 32, WHITE], [13 / 32, 6 / 32, 19 / 32, 26 / 32, WHITE]] },
  PE: { ratio: 1.5, bands: columns("#d91023", WHITE, "#d91023") },
  BW: { ratio: 1.5, bands: rows([9, "#75aadb"], [1, WHITE], [4, "#1e1e1e"], [1, WHITE], [9, "#75aadb"]) },
};

function Flag({ code }: { code: Code }) {
  const { ratio, bands, disc } = flags[code];
  const h = ratio === 2 ? 136 : 164, w = h * ratio;
  const at = (u: number, v: number): Pt => [34 + u * w, 26 + v * h + Math.sin(u * 6.6 + 0.4) * 9 * Math.min(1, u * 3) + u * 7];
  const patch = ([u0, v0, u1, v1]: Band | number[]): Pt[] => {
    const us = Array.from({ length: 11 }, (_, i) => u0 + ((u1 - u0) * i) / 10);
    return [...us.map((u) => at(u, v0)), ...us.reverse().map((u) => at(u, v1))];
  };
  const [dx, dy] = at(0.5, 0.5);
  return (
    <svg key={code} className="svg" viewBox="0 0 320 330" role="img" aria-label="The flag in question, drawn by hand">
      <g className="at-wave">
        {bands.map((b, i) => (
          <RPoly key={i} points={patch(b)} stroke="none" fill={b[4]} fillStyle="solid" />
        ))}
        {disc && <REllipse cx={dx} cy={dy} w={h * 0.6} h={h * 0.6} stroke={disc} fill={disc} fillStyle="solid" sw={2} seed={6} />}
        <RPoly points={patch([0, 0, 1, 1])} stroke="none" fill="#0000001c" sw={5} gap={15} angle={-62} seed={8} />
        <RPoly points={patch([0, 0, 1, 1])} stroke="#1e1e1e" sw={3.2} rough={0.7} seed={9} />
      </g>
      <RPoly points={[[22, 14], [32, 14], [35, 318], [24, 318]]} stroke="var(--ink)" fill="var(--orange-fill)" fillStyle="solid" sw={3} seed={2} />
      <REllipse cx={27} cy={9} w={19} h={18} stroke="var(--ink)" fill="var(--yellow-fill)" fillStyle="solid" sw={3} seed={3} />
      <RCurve points={[[2, 318], [14, 306], [30, 302], [46, 307], [62, 319]]} stroke="var(--ink)" fill="var(--green-fill)" fillStyle="solid" sw={3} seed={4} />
    </svg>
  );
}

// ---------- The passport ----------

const stampArt: Record<Code, string> = {
  JP: "M36 39Q60 33 84 39M41 46H79M47 40V66M73 40V66M60 39V46",
  TH: "M60 28V37M60 37Q56 50 47 57H73Q64 50 60 37M42 57H78V62H38V67H82V62",
  NG: "M36 67Q40 42 54 38Q76 33 84 67ZM52 45Q54 55 49 62M65 43Q70 53 67 61",
  IE: "M60 50Q46 54 46 45Q46 38 53 40Q50 31 58 31Q64 32 60 50M60 50Q58 34 66 33Q73 34 69 41Q77 42 74 48Q70 54 60 50M60 50Q58 60 65 67",
  CO: "M43 48H70V60Q70 67 62 67H51Q43 67 43 60ZM70 51Q79 51 79 56Q79 61 70 61M52 42Q49 38 53 33M61 42Q58 38 62 33",
  FR: "M60 28L57 47L47 67M60 28L63 47L73 67M55 49H65M52 58H68M53 67Q60 56 67 67",
  IT: "M38 66V43Q60 33 82 43V66ZM38 53H82M45 66V60Q48 56 51 60V66M57 66V60Q60 56 63 60V66M69 66V60Q72 56 75 60V66",
  PL: "M38 60Q42 34 60 33Q78 34 82 60Q60 68 38 60ZM44 55L48 58M52 57L55 61M65 61L68 57M72 58L76 55",
  SE: "M41 67V50Q42 44 50 44H63L68 33Q75 30 77 36L81 42L75 46V67H68V56H50V67Z",
  CH: "M36 67L53 43L60 31L66 41L65 48L84 67ZM54 43L59 49L62 44L65 48",
  PE: "M46 67V53H65V67M65 53V36L70 32L72 38L78 41L76 45H70V54M70 32L68 28M46 53Q41 51 42 46M52 67V60M59 60V67",
  BW: "M53 67V51Q44 47 42 38M57 50Q54 40 57 32M63 50Q74 46 78 36M67 67V52M47 43L38 44M72 45L82 46M50 67H71",
};
const stampInk = ["var(--red)", "var(--blue)", "var(--green)", "var(--orange)", "var(--teal)"];
const slots = [[20, 58, -8], [138, 40, 5], [256, 62, -4], [70, 158, 6], [204, 160, -7]];

function Passport({ stamps }: { stamps: Code[] }) {
  return (
    <div className="at-passport">
      <svg className="svg" viewBox="0 0 400 290" role="img" aria-label={stamps.length ? `A passport with stamps from ${stamps.map((s) => world[s].name).join(", ")}` : "An empty passport"}>
        <RPoly points={[[6, 12], [394, 8], [396, 276], [200, 284], [4, 278]]} stroke="var(--ink)" fill="var(--teal)" fillStyle="solid" sw={3} seed={31} />
        <RPoly points={[[14, 18], [198, 22], [200, 276], [12, 270]]} stroke="var(--ink)" fill="var(--paper)" fillStyle="solid" sw={2.4} seed={32} />
        <RPoly points={[[202, 22], [387, 16], [388, 268], [201, 276]]} stroke="var(--ink)" fill="var(--paper)" fillStyle="solid" sw={2.4} seed={33} />
        <text x={30} y={46} fontSize={19} fontWeight={700}>
          Passport
        </text>
        <text x={372} y={44} fontSize={15} textAnchor="end" className="at-label">
          {stamps.length} of 5
        </text>
        {slots.map(([x, y, r], i) => {
          const code = stamps[i];
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r} 60 50)`}>
              {code ? <Stamp code={code} i={i} /> : <REllipse cx={60} cy={50} w={84} h={84} stroke="var(--border-strong)" sw={1.8} dash="7 8" seed={40 + i} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Stamp({ code, i }: { code: Code; i: number }) {
  const c = world[code], ink = stampInk[i], size = Math.min(14, (i % 3 ? 126 : 90) / c.name.length);
  return (
    <g className="at-stamp" style={{ color: ink }}>
      {i % 3 === 0 && [118, 106].map((d) => <REllipse key={d} cx={60} cy={50} w={d} h={d - 14} stroke={ink} sw={d === 118 ? 3 : 1.6} seed={50 + d} />)}
      {i % 3 === 1 && [0, 6].map((d) => <RPoly key={d} points={[[2 + d, 6 + d], [118 - d, 4 + d], [120 - d, 96 - d], [d, 98 - d]]} stroke={ink} sw={d ? 1.6 : 3} seed={60 + d} />)}
      {i % 3 === 2 && [0, 6].map((d) => <RPoly key={d} points={[[22 + d / 2, d], [98 - d / 2, d], [122 - d, 50], [98 - d / 2, 100 - d], [22 + d / 2, 100 - d], [-2 + d, 50]]} stroke={ink} sw={d ? 1.6 : 3} seed={70 + d} />)}
      <text x={60} y={25} textAnchor="middle" fontSize={size} fontWeight={700}>
        {c.name.toUpperCase()}
      </text>
      <path d={stampArt[code]} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      <text x={60} y={83} textAnchor="middle" fontSize={13} fontWeight={600}>
        {c.capital}
      </text>
    </g>
  );
}

// The land, traced from the country outlines in the app and simplified for a thick marker. 1200 wide, Natural Earth projection.
const LAND =
  "525,0 502,1 487,4 467,4 461,2 436,1 401,4 399,5 400,7 399,8 392,6 382,9 387,14 396,15 394,17 391,18 389,16 387,19 382,19 377,17 381,15 376,13 374,14 377,17 373,19 375,21 380,20 379,24 381,25 406,25 409,24 409,22 405,21 390,22 388,21 390,19 412,20 430,11 448,8 451,11 433,14 434,18 439,21 455,20 462,24 464,29 462,34 466,36 462,39 462,41 464,42 470,41 469,44 465,44 461,48 460,53 463,61 469,70 480,74 496,55 509,52 518,46 534,43 545,38 546,30 553,25 553,21 550,19 553,18 555,19 556,18 552,14 552,13 572,6 572,5 568,4 554,5 551,2 544,1|726,5 721,8 731,8 729,5|811,6 807,7 806,9 807,10 827,12 825,10|644,8 634,10 626,10 624,11 625,13 638,19 645,13 653,17 654,15 648,12 657,11 660,9|363,11 359,12 360,14 368,15 371,14 369,12|831,11 829,13 830,15 840,13|345,13 337,16 343,16 347,14 347,13|839,16 831,20 824,19 807,24 805,25 806,27 796,28 797,32 791,31 787,35 784,31 781,35 784,37 786,42 789,43 790,47 786,51 785,50 786,45 778,35 778,32 771,28 765,36 768,41 773,43 773,44 748,39 747,39 752,42 752,44 748,43 738,45 735,43 724,47 721,50 716,48 718,46 717,45 713,44 712,48 714,51 709,51 705,53 704,57 696,56 698,59 692,57 689,52 702,52 706,50 705,48 691,42 677,40 674,37 661,36 647,39 641,43 638,43 636,45 637,47 631,55 625,60 613,67 614,75 616,79 621,80 629,77 634,85 634,87 630,89 628,82 623,84 622,87 624,95 614,98 610,104 605,106 603,109 599,112 595,111 594,114 586,115 586,117 592,120 595,124 594,134 576,133 572,136 573,144 570,152 572,158 578,159 581,164 578,170 571,176 567,189 558,195 553,201 544,218 547,233 543,245 544,254 554,265 557,273 573,285 585,283 593,284 605,279 612,278 615,279 619,285 628,285 632,289 632,294 629,306 639,322 643,334 643,338 645,345 638,364 638,372 646,389 648,407 657,426 656,431 658,435 661,437 679,434 688,430 703,413 706,401 714,396 715,389 713,380 722,371 731,366 734,360 734,344 731,336 730,322 734,313 759,286 769,262 768,256 747,262 743,258 743,254 760,248 770,243 773,239 780,237 788,229 789,225 791,223 794,217 790,211 784,209 781,202 775,208 768,209 766,203 765,202 763,203 756,194 754,189 754,187 759,186 764,194 772,199 776,200 782,198 784,202 787,204 799,206 814,205 818,210 826,215 825,217 829,222 832,222 836,220 841,240 854,268 857,271 864,262 865,242 870,239 879,227 882,225 884,220 898,216 909,232 910,241 914,241 919,238 920,239 925,252 926,271 933,279 938,292 947,299 944,283 934,274 929,265 931,252 932,251 943,262 947,264 948,269 960,259 962,253 959,245 946,230 946,226 952,220 957,220 959,224 956,228 956,230 960,232 962,227 961,224 961,220 977,214 981,211 986,204 986,201 989,192 990,187 986,185 987,182 986,179 974,167 981,158 974,156 971,158 964,152 966,151 971,145 973,145 975,152 980,149 985,150 987,156 993,158 996,169 998,170 1003,168 1005,165 1002,159 993,149 996,145 996,140 999,137 1005,137 1008,134 1012,115 1008,103 1012,106 1022,123 1023,124 1026,122 1020,117 1021,111 1008,96 1007,95 1005,98 996,94 993,96 989,94 989,91 984,92 990,77 1010,75 1017,77 1024,76 1022,73 1023,68 1030,67 1035,71 1039,65 1042,70 1036,81 1036,86 1054,106 1056,103 1055,94 1058,92 1056,89 1057,86 1052,81 1048,80 1047,74 1057,72 1064,73 1068,68 1073,65 1079,64 1069,58 1070,55 1064,50 1056,43 1051,41 1029,39 1028,40 1031,42 1030,43 1023,40 1019,41 1005,41 994,36 979,37 967,33 945,30 942,32 942,34 932,35 927,34 925,37 920,35 915,30 909,28 900,27 898,30 894,30 886,28 875,28 868,25 862,29 869,24 870,22 868,21|322,17 311,20 320,22 322,20 320,22 321,23 328,26 346,24 349,22 344,18 337,22 329,19 328,16|756,18 739,21 734,23 727,34 734,37 741,37 736,33 737,30 746,23 760,20 760,18|355,18 354,21 361,24 366,24 369,20 364,19 358,20|925,21 926,23 932,25 944,23 935,21|371,22 369,24 373,26 368,28 365,33 361,34 357,41 352,40 346,46 338,47 332,44 341,43 346,40 341,36 345,28 337,29 334,33 331,30 328,31 322,30 317,26 308,25 300,26 291,33 295,36 306,33 306,42 304,43 293,40 288,41 286,39 282,41 280,38 277,39 258,41 253,43 240,39 222,38 212,35 193,39 186,42 177,44 176,45 180,51 179,52 173,51 162,54 163,58 173,58 174,59 171,61 161,62 153,67 150,72 152,74 156,74 154,78 163,78 163,80 156,84 139,91 147,91 149,89 167,82 169,82 169,85 174,83 178,80 178,76 184,73 185,73 184,76 185,76 196,74 200,71 216,75 221,79 223,91 224,92 227,91 228,93 227,96 229,105 226,108 232,115 229,124 218,146 217,152 221,169 228,174 230,187 233,192 231,196 237,202 237,208 242,213 244,213 237,189 234,186 235,181 238,181 240,191 255,215 256,220 254,225 256,228 261,232 277,241 282,242 289,240 297,248 309,252 315,259 315,264 321,267 322,270 331,274 333,274 333,271 336,268 338,270 342,277 342,288 333,300 330,307 330,311 332,314 329,320 330,326 337,335 349,359 369,374 371,386 371,421 373,429 371,448 373,455 374,469 376,470 377,465 378,469 378,473 375,474 376,477 375,482 378,485 377,488 377,491 383,503 391,510 399,514 407,516 413,513 405,508 399,499 405,487 404,485 399,482 398,480 402,476 403,470 406,467 402,465 401,461 408,461 409,454 421,450 423,444 417,436 427,438 430,436 435,424 439,421 443,413 443,403 445,399 455,392 462,391 466,387 471,371 471,354 483,335 482,324 476,321 467,314 452,311 450,308 442,305 439,305 435,302 433,300 433,297 428,286 419,280 409,278 398,268 396,261 394,264 391,261 387,261 383,263 379,261 374,262 368,256 363,260 362,258 364,256 362,255 357,258 350,261 348,265 344,269 336,266 329,268 324,264 322,260 325,244 320,241 308,241 316,220 306,220 300,230 290,232 285,228 281,217 287,196 300,188 310,190 314,189 317,186 324,185 328,188 332,187 334,191 334,195 335,200 338,206 340,205 342,199 341,182 351,172 362,165 363,158 373,146 384,142 385,137 388,134 403,128 404,128 400,132 402,134 420,125 419,122 415,125 413,123 408,123 407,120 411,114 409,113 398,114 405,109 412,109 414,112 417,113 417,112 414,110 415,109 424,109 433,105 434,106 424,118 432,119 435,121 438,120 441,122 443,120 442,112 438,111 436,109 438,105 440,97 428,87 428,82 424,72 413,79 410,76 410,70 404,66 391,65 387,74 383,78 386,81 385,86 380,90 374,92 373,101 368,105 365,100 367,99 365,97 366,91 360,90 351,85 343,83 342,78 340,76 341,73 347,68 360,61 367,59 373,55 370,60 372,62 379,60 385,61 385,59 376,52 381,54 390,49 394,40 401,41 404,40 407,44 403,46 402,48 412,46 413,48 407,52 406,54 397,55 394,58 405,58 410,64 420,67 422,66 422,63 426,64 429,61 427,57 425,55 425,52 427,52 432,56 440,51 440,50 428,44 430,41 429,38 418,34 410,28 389,27 382,30 378,33 377,37 384,40 384,42 375,48 376,43 372,42 370,40 368,33 377,30 380,27 374,26 376,23 375,21|360,27 355,28 353,30 350,30 349,31 354,35 360,34 363,32 364,28 363,27|357,42 360,41 360,44 355,46|308,43 310,42 313,45 322,44 323,46 309,47 307,46 309,45|142,44 133,52 134,54 138,55 142,58 158,52 156,50 151,49 145,43|539,52 537,54 540,55 541,60 547,61 555,60 564,56 561,52 558,51 545,54 542,52|659,54 665,55 656,63 658,72 663,74 675,72 678,73 675,75 667,75 661,78 661,80 664,79 666,80 667,83 660,82 658,85 659,90 655,93 650,92 641,95 637,93 632,94 629,93 629,92 633,93 635,90 639,90 646,86 646,79 651,76 651,74 647,70 647,66 655,60 656,56|591,77 583,81 581,79 580,81 583,89 590,95 590,97 587,98 587,101 585,103 587,105 585,109 602,106 604,101 592,87 594,83 590,81|576,91 571,95 572,99 570,102 571,104 580,102 582,99 584,92 582,90|221,94 220,97 221,101 223,95|712,121 713,124 711,127 705,126 706,123|751,121 756,121 758,124 752,131 759,138 760,141 763,140 766,143 761,146 766,153 766,160 760,160 752,156 751,153 753,146 744,137 741,130 742,127|692,123 698,125 698,127 701,131 710,128 724,137 726,141 722,144 714,143 705,140 700,140 694,143 687,143 684,137 686,131|637,127 639,126 646,133 658,140 659,146 668,160 671,161 675,155 670,147 673,147 674,145 677,144 680,146 681,152 680,154 687,161 689,161 693,162 697,160 702,163 708,160 711,161 712,168 708,181 703,182 698,180 692,183 680,180 669,175 664,177 663,183 660,185 650,181 647,177 638,175 632,171 634,167 633,163 633,160 630,158 604,161 593,166 584,165 583,163 584,162 593,160 597,157 599,153 600,148 603,144 609,141 610,135 619,136 626,131 630,133 633,138 648,149 649,152 648,154 638,156 646,160 647,156 652,151 651,147 656,147 643,138 637,131|1025,127 1027,134 1025,138 1027,141 1029,141 1028,139 1030,138 1035,139 1039,136 1038,132 1032,131|628,142 625,145 626,152 629,149|1030,142 1029,145 1031,154 1030,158 1025,159 1024,164 1016,165 1009,173 1014,182 1017,181 1017,175 1020,175 1024,171 1028,172 1030,169 1039,166 1037,155 1037,150|708,195 713,195 721,208 724,211 728,222 733,227 740,239 742,253 729,241 726,233 722,229 721,221 715,213|991,206 989,212 993,216 994,207 993,205|332,213 326,215 325,218 332,215 342,219 346,223 347,226 356,225 345,216 338,213|360,226 361,230 356,231 357,232 362,232 365,234 375,231 368,226|996,231 994,241 998,247 998,252 1001,255 1001,250 1005,251 1009,256 1010,254 1009,249 1002,247 1000,244 1002,237 1000,232|1013,254 1011,255 1013,263 1011,263 1007,258 1004,258 1004,261 1006,262 1006,265 1008,267 1015,263 1015,256|1017,265 1013,269 1009,269 1005,273 1006,275 1011,273 1012,278 1016,280 1020,274|866,265 865,274 866,279 868,280 871,277 872,274|988,276 976,290 971,292 969,296 963,296 963,304 968,314 980,316 982,318 987,317 988,309 991,305 992,301 995,299 992,290 996,282|917,281 917,284 928,296 940,318 947,324 951,325 952,316 955,313 953,309 949,310 945,305 944,299 934,293 925,283|1025,296 1024,304 1025,305 1028,298|1016,297 1012,299 1003,298 1000,301 1013,301|1041,304 1036,305 1035,307 1042,312 1040,314 1042,317 1046,317 1059,324 1061,329 1058,333 1058,335 1064,334 1068,338 1073,338 1078,333 1081,333 1085,334 1090,341 1099,343 1089,331 1091,326 1085,323 1081,317 1059,308 1050,315 1047,311 1046,306|999,304 995,314 998,318 997,323 1000,324 1001,314 1002,313 1004,320 1008,324 1010,319 1005,310 1008,308 1011,308 1011,306 1009,305 1002,307|1027,314 1026,315 1027,316 1035,316 1033,314|1108,318 1105,319 1101,323 1094,324 1094,325 1098,327 1101,326 1109,320|952,326 951,329 958,332 978,336 984,335 976,332 977,330 976,329 969,328 963,329 957,326|986,335 984,336 988,337 994,336 995,335|998,335 997,336 999,337 1005,336|1020,335 1015,336 1011,339 1010,342 1021,336|1071,344 1066,361 1061,370 1059,370 1047,360 1049,357 1051,357 1050,355 1052,349 1045,349 1038,346 1037,346 1038,349 1033,349 1026,360 1023,359 1019,356 1016,357 1010,362 1009,364 1002,368 1000,373 996,378 980,383 970,389 967,396 967,402 965,404 966,426 962,435 965,438 969,438 978,434 989,434 999,428 1016,425 1023,428 1025,437 1032,433 1030,438 1034,437 1033,440 1035,443 1035,448 1037,451 1043,453 1048,451 1052,453 1058,450 1065,448 1086,423 1092,413 1094,401 1090,393 1090,390 1087,387 1086,381 1080,375 1079,360 1074,357 1073,345|762,350 756,359 746,365 744,370 745,379 740,389 742,398 745,401 753,398 764,364 766,362 764,352|1137,381 1136,382 1138,385 1141,388 1143,388|1143,437 1142,448 1136,454 1137,458 1133,462 1135,463 1153,449 1147,448 1146,439|1044,460 1042,462 1041,468 1043,471 1048,469 1053,461 1047,461|1128,460 1118,468 1101,477 1098,479 1098,481 1105,482 1116,474 1122,472 1133,462|426,500 424,501 424,503 429,504 432,502 431,500";

// The same outlines for the countries on the trips.
const SHAPES: Record<Code, string> = {
  JP: "1024.8,127.1 1024.4,127.9 1027.9,135.2 1025.2,135.6 1024.8,138.2 1027.8,142.5 1029.9,140.9 1026.8,138.5 1030.8,138.2 1036.2,140.2 1036.8,137 1040.6,135.6 1037.8,132 1036.2,132.9 1032.5,131.7|1030.5,142.3 1028.9,145.6 1031.7,152.2 1031.8,155.2 1030.3,158.2 1027.2,160.3 1026.5,157.9 1025.5,158 1025,164.9 1015.8,165.4 1008.5,173.9 1011.6,176.6 1013.9,181.9 1015.8,182.5 1017.1,180.9 1017.2,175.6 1013.1,171.6 1016.2,171.8 1016.5,170.4 1017.8,170.8 1017.5,173.6 1019.8,176.1 1021,173.6 1023.2,173.7 1024.2,171.9 1024.2,169.8 1022.5,170.1 1022.2,168.5 1024.9,168.9 1025.4,171.6 1027.8,173.2 1030.3,169.9 1028.8,168.1 1033.5,168.7 1034.8,167.1 1036.2,168.7 1036.5,166.4 1038.8,167.5 1039.9,166.6 1040.2,164.2 1036.8,155.2 1037.8,153.9 1037.6,149.9 1032,142.9",
  FR: "606.6,106.1 604.6,106.8 603.9,109.6 599.6,112.5 594.6,111.3 594.9,114.9 590.2,114.3 585.8,115.8 586.9,118 592.2,119.7 596,124.5 596.6,126.8 594.9,135.5 598.2,137.3 602.6,137.3 607.6,139 609.2,138.5 609.4,136.1 611.6,134.7 618.6,136.3 622.4,133.5 622.9,132.5 620.9,131.5 620.2,128.8 621.2,127.5 620.6,125.1 619.9,123.6 618.2,123.1 622.2,119.1 623.7,114.1 612.6,110.1|628.2,137 625.9,139.1 627.6,142.5 628.9,139.8",
  IT: "635.1,121.2 631.1,121.9 629.4,123.6 627.8,123.4 626.4,124.9 624.8,123.6 620.4,125.7 620.5,131.2 623.1,133.5 626.1,131.2 630.1,132.7 633.8,138.6 648,148.2 649.7,152.2 648.5,154.6 644.1,155.6 640.8,155 638.4,156.2 646.8,160.7 647.4,156.1 649.7,155.9 652.8,151.9 650.8,148.9 651.7,146.6 654.4,147.1 655.8,148.6 656.6,147.2 649.1,142.6 648.8,140.7 644.1,139.4 640.8,134.2 637.4,132 636.8,127.6 640.6,125.9 640.2,123.2|627.8,143.4 624.8,145.2 625.6,151.6 626.8,152.3 629.5,150.6 629.8,145.6 628.9,143.6",
  NG: "617.9,249.3 614.1,250.4 611.9,254.7 611.4,258.7 612.4,262 608.9,268.7 608.9,277.7 615,278.7 619.9,286.2 627.2,285.3 629.1,283 629.5,280.3 632.9,276.5 635.2,275.9 636.9,277.9 638,277.4 645,261.4 648.1,258.4 648.3,256 644.5,250 640.9,252.1 634.9,251.2 630.2,253.4 626.2,251.4 622.9,252.5 620.9,250.2",
  IE: "578.8,90.4 576,91.5 575.1,94 571.2,94.5 570.9,97.1 573,98.5 570,102.1 571.4,104.3 581.5,101.5 582.6,98.8 581.9,95.1 577.2,93.8 579.8,90.8",
  PL: "650.5,92.2 641,95.6 640.5,99.2 643.2,106.3 648.2,109.4 649.9,108.8 653.5,110.4 655.5,112.2 658.2,113 662.9,112.3 666.5,113.4 666.5,111.4 669.9,107.9 666.9,101.2 668.5,99.6 666.5,94.7 664.9,93.8 653.5,93.8",
  SE: "651.6,43 650.6,45.1 646.6,44.6 645.6,46.3 642.9,46.7 641.5,48.2 641.8,49.6 637.8,52.9 636.1,57.6 636.9,59.4 633.6,59.9 632,61.9 632.7,67.6 634.4,69.2 633.3,70.6 633.8,73.2 632.2,74.6 631.9,77 630.5,77.6 635.7,85.9 635.2,87.2 636.9,90.3 639.9,90 640.6,88 646.2,86.5 646.5,78.9 651.1,76.2 651.2,73.4 646.7,70.6 646.9,65.5 654.9,60.3 656.3,58.6 655.8,56.9 656.9,55.2 662.5,53.6 659.9,46.4",
  CH: "624.8,118.5 620.6,119.6 618.1,124.2 619.5,123.5 621.5,125.5 624.8,124 626.5,125.4 627.8,123.7 629.8,123.8 630.7,121.6 628.5,121 627.5,118.9",
  CO: "362.7,254.8 356.8,259.2 351.4,260.3 349.4,262.2 348.7,266.1 344.7,269.5 344.5,270.8 342.7,269.8 343,272.2 340.9,274.8 342.3,277.8 341.8,286.8 342.6,288.5 340.4,292.2 338.2,293.2 336.6,296.5 342,301.3 346,301.5 350.4,303.8 354.4,307.9 356.4,311.9 363.4,311.6 365.7,312.9 364.5,317.2 366.7,318.7 368.5,307.5 366.3,301.5 369.3,299.8 367.1,298.2 367.2,296.5 373.7,295.9 375,294.9 376.8,297.5 374.2,291.5 375.5,289.8 374,285.2 375.1,278.8 369,279.1 366.7,276.1 360.7,275.7 359,273.8 359.3,270.8 356.7,266.8 359.3,260.5 364.2,256.5",
  TH: "925.7,224.2 923.4,226.2 920.5,226.9 919.5,231.6 925.1,240.1 923.6,244.9 927.2,249.6 929.6,257.2 927.4,261.6 926.1,270.2 926.7,272.4 927.4,271.6 928.7,272.2 932.4,277.4 935.8,278.9 936.1,280.7 938.4,280.5 939.3,278.6 933.6,274.2 931.4,267.2 929.7,267 929.1,265.6 930.9,255.9 930.6,251.6 933.1,250.9 933.7,253.9 936.7,254.1 939.4,256.1 939.8,254.9 938.2,251.2 939.8,248.2 947.4,247.4 947.9,242.6 944.7,238.9 944.2,235.6 941.1,232.2 939.1,231.7 937.1,233.6 934.7,232.7 931.7,234.9 931.3,227.6 928.7,227 928.1,224.4",
  PE: "348.9,303.1 347.6,309.2 344.6,312.4 338.9,316 336.6,321.8 332.2,319.5 332.3,316.2 330.6,317.4 329,320.2 330.5,324.5 329.9,326.2 333.6,328.9 337.4,334.8 342.7,346.5 347.8,354.5 347.6,356.5 349.4,359.5 352.4,362.5 361.6,367.6 369.6,373.6 372.9,366.2 371.3,363.5 371.1,360.5 372.3,357.5 372.4,350.8 369.3,345.3 365.8,344.8 365.6,339.8 362.9,341.3 360.6,341.1 359.6,339.6 357.3,338.8 354.1,331.8 356.4,327.8 357.3,322.8 360.6,320.3 366.6,319.2 364.6,317.2 366.2,313.2 363.3,311.4 356.6,311.8 354.5,307.8",
  BW: "681.6,371.6 677.6,373.7 675.9,372.3 668.7,374 668.1,387 665.1,388 664.8,390 664.5,398.3 666.7,402.6 666.6,406.6 670.9,405.7 674.6,400.7 679.6,402.7 682.2,402.1 683.8,398.6 686.7,396.6 687.9,394.1 694.8,388.6 694.2,387 691.2,385.9 690.2,382.2 685.7,378.3 682.7,372",
};
const LAND_PATH = smooth(LAND);
