"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as rough from "@/lib/rough";
import type { Pt } from "@/lib/rough";
import { audio, noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import { RArrow, RCurve, REllipse, RLine, RPoly, RRect } from "../ink/Rough";
import "./calls.css";

/* ---------- Four made-up calls, laid end to end on one tape ---------- */

const scripts = [
  { name: "The router", said: "My internet is down and the cat is on the router", note: "I got every word right. The cat’s still on the router.", voice: 190 },
  { name: "The chairs", said: "I need to return |forty| folding chairs", heard: "for tea", note: "Forty chairs turned into chairs for tea. Nice idea, wrong order.", voice: 120 },
  { name: "The person", said: "I would love to talk to a human |being|", heard: "bean", note: "They asked for a human being. I went looking for a human bean.", voice: 230 },
  { name: "The parrot", said: "If a parrot picks up, just ask for Dana", note: "Sounds silly, but it’s exactly what they said.", voice: 150 },
];

const GAP = 420, MID = 185, STEP = 8;
let cursor = 90;
const calls = scripts.map((s) => {
  const x = cursor;
  const words = s.said.split(" ").map((raw) => {
    const said = raw.replaceAll("|", ""), heard = raw === said ? said : s.heard!;
    const word = { said, heard, x: cursor, w: 46 + Math.max(said.length, heard.length) * 17 };
    cursor += word.w;
    return word;
  });
  const end = cursor;
  cursor += GAP;
  return { ...s, x, end, words, ok: !s.heard, right: words.filter((w) => w.said === w.heard).length };
});
type Call = (typeof calls)[number];
const LENGTH = calls[calls.length - 1].end + 150;
const total = calls.reduce((n, c) => n + c.words.length, 0);

// The wave: a marker scribbled up and down, taller where the voice is louder.
const wave = (() => {
  const r = rough.rng(18), all = calls.flatMap((c) => c.words);
  let d = `M0 ${MID}`;
  for (let x = STEP, i = 0; x <= LENGTH; x += STEP, i++) {
    const w = all.find((w) => x >= w.x && x < w.x + w.w);
    const t = w ? (x - w.x) / w.w : 0, bumps = w ? Math.max(1, Math.round(w.said.length / 3)) : 1;
    const loud = w ? 14 + 84 * Math.sin(Math.PI * t) ** 0.6 * (0.45 + 0.55 * Math.abs(Math.sin(Math.PI * bumps * t))) : 3;
    d += `L${x} ${Math.round(MID + (i % 2 ? 1 : -1) * loud * (0.62 + 0.38 * r()))}`;
  }
  return d;
})();

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// A grown-up on the phone in an old cartoon: all tune, no words.
function mumble(pitch: number, letters: number) {
  const a = audio(), n = Math.max(1, Math.round(letters / 3)), each = 0.13;
  for (let i = 0; i < n; i++) {
    const t = a.currentTime + i * each, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(pitch * (0.94 + Math.random() * 0.2), t);
    o.frequency.linearRampToValueAtTime(pitch * (0.86 + Math.random() * 0.2), t + each);
    f.type = "bandpass";
    f.Q.value = 2.4;
    f.frequency.setValueAtTime(330, t);
    f.frequency.linearRampToValueAtTime(1150, t + each * 0.45);
    f.frequency.linearRampToValueAtTime(380, t + each);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.025);
    g.gain.linearRampToValueAtTime(0, t + each * 0.96);
    o.connect(f).connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + each);
  }
}

/* ---------- Drawings ---------- */

const cord: Pt[] = Array.from({ length: 98 }, (_, i) => {
  const t = i / 97, a = t * Math.PI * 2 * 15, r = 1 - t * 0.5;
  return [128 + t * 386 + Math.sin(a) * 15 * r, 280 + Math.sin(t * Math.PI) * 56 - t * 95 + Math.cos(a) * 17 * r];
});
const receiver: Pt[] = [[22, 72], [24, 44], [70, 26], [120, 22], [170, 26], [216, 44], [218, 72], [178, 74], [172, 56], [120, 50], [68, 56], [62, 74], [22, 72]];
const phone = (
  <svg className="ct-phone" viewBox="0 0 540 400" aria-hidden="true">
    <path d={`${rough.curve(cord, { seed: 3, passes: 1, rough: 0.4 })}L540 185`} fill="none" stroke="var(--orange)" strokeWidth={5} strokeLinecap="round" />
    <g transform="translate(34 262) rotate(-58) scale(1.28)">
      <RCurve points={receiver} fill="var(--orange)" fillStyle="solid" stroke="var(--ink)" sw={3} seed={5} />
      <RCurve points={[[60, 38], [92, 31], [128, 29]]} stroke="#ffffff" sw={4} seed={6} />
    </g>
    <path d={[[230, 24, 262, 8], [246, 48, 284, 44], [278, 82, 308, 92]].map(([x1, y1, x2, y2], i) => rough.line(x1, y1, x2, y2, { seed: i + 2 })).join("")} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const hangup = (
  <svg className="ct-hangup" viewBox="0 0 240 170" aria-hidden="true">
    <RPoly points={[[50, 84], [190, 84], [216, 156], [24, 156]]} fill="var(--orange)" fillStyle="solid" stroke="var(--ink)" sw={3.5} seed={2} />
    <REllipse cx={120} cy={120} w={62} h={54} fill="var(--paper)" fillStyle="solid" stroke="var(--ink)" sw={3} seed={3} />
    <REllipse cx={120} cy={120} w={20} h={18} stroke="var(--ink)" sw={2.5} seed={4} />
    <RCurve points={receiver} fill="var(--orange)" fillStyle="solid" stroke="var(--ink)" sw={3.5} seed={5} />
  </svg>
);

type Mood = "wait" | "listen" | "ask" | "happy" | "oops";
// The model: headphones, an antenna up to the wave, and a pencil hand on the paper.
function Model({ mood }: { mood: Mood }) {
  const ink = { stroke: "var(--ink)", sw: 3.5 };
  return (
    <svg className="ct-model" data-mood={mood} viewBox="0 0 220 214" aria-hidden="true">
      <RLine x1={64} y1={196} x2={56} y2={212} {...ink} sw={9} />
      <RLine x1={156} y1={196} x2={164} y2={212} {...ink} sw={9} seed={2} />
      <rect x={36} y={44} width={148} height={152} rx={26} fill="var(--paper)" />
      <RRect x={36} y={44} w={148} h={152} r={26} {...ink} seed={5} />
      <RRect x={54} y={64} w={112} h={76} r={14} fill="var(--ink)" fillStyle="solid" {...ink} seed={6} />
      <RCurve points={[[24, 96], [30, 34], [110, 12], [190, 34], [196, 96]]} stroke="var(--orange)" sw={9} seed={7} />
      <RRect x={8} y={82} w={28} h={54} r={10} fill="var(--orange)" fillStyle="solid" {...ink} seed={8} />
      <RRect x={184} y={82} w={28} h={54} r={10} fill="var(--orange)" fillStyle="solid" {...ink} seed={9} />
      <g className="ct-face" fill="none" stroke="var(--board)" strokeWidth={6} strokeLinecap="round">
        {mood === "happy" ? <path d="M78 98q9 -14 18 0M124 98q9 -14 18 0" /> : mood === "listen" ? <path d="M78 94q9 9 18 0M124 94q9 9 18 0" /> : <path d="M87 88v11M133 88v11" />}
        {mood === "happy" ? <path d="M94 114Q110 132 126 114" /> : mood === "oops" ? <path d="M96 122q7 -9 14 0t14 0" /> : mood === "ask" ? <path d="M102 121h18" /> : <path d="M98 117Q110 126 122 117" />}
      </g>
      {[74, 98, 122, 146].map((x, i) => (
        <REllipse key={x} cx={x} cy={168} w={13} h={13} fill={["var(--red)", "var(--yellow)", "var(--green)", "var(--blue)"][i]} fillStyle="solid" {...ink} sw={2.5} seed={x} />
      ))}
    </svg>
  );
}

const ring = (w: number) => (
  <svg className="ct-ring" viewBox={`0 0 ${w} 74`} preserveAspectRatio="none" aria-hidden="true">
    <path className="ink-draw" pathLength={1} d={rough.ellipse(w / 2, 37, w - 10, 62, { seed: w, passes: 1 })} fill="none" stroke="var(--red)" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/* ---------- The results, the way I kept them ---------- */

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

function Column({ x, value, color, label, seed }: { x: number; value: number; color: string; label: string; seed: number }) {
  return (
    <g>
      <RRect x={x} y={46} w={120} h={250} stroke="var(--ink)" sw={2} dash="7 9" seed={seed} />
      <g className="ct-column" style={{ clipPath: `inset(${100 - value}% 0 0 0)` }}>
        <RRect x={x} y={46} w={120} h={250} fill={color} stroke={color} sw={5} gap={9} seed={seed + 1} />
      </g>
      <text x={x + 60} y={34} textAnchor="middle" className="ct-value">
        {value ? `${value}%` : "?"}
      </text>
      <text x={x + 60} y={332} textAnchor="middle" className="ct-label">
        {label}
      </text>
    </g>
  );
}

export function Calls() {
  const [seen, setSeen] = useState({ now: 0, heard: calls.map(() => 0) });
  const [marks, setMarks] = useState<(boolean | null)[]>(calls.map(() => null));
  const [playing, setPlaying] = useState(false);
  const tape = useRef<HTMLDivElement>(null);
  const run = useRef({ raf: 0, last: 0, at: 0, v: 0, stop: null as number | null, from: 0, hold: false, word: "" });

  const { now, heard } = seen;
  const call = calls[now], mark = marks[now], done = heard[now] === call.words.length;
  const marked = marks.flatMap((m, i) => (m === null ? [] : [calls[i]]));
  const finished = marked.length === calls.length;
  const next = marks.findIndex((m, i) => m === null && i > now);

  const halt = () => {
    cancelAnimationFrame(run.current.raf);
    Object.assign(run.current, { raf: 0, v: 0, stop: null });
    setPlaying(false);
  };
  useEffect(() => {
    const s = run.current, hide = () => document.hidden && halt();
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      cancelAnimationFrame(s.raf);
    };
  }, []);

  const onScroll = () => {
    const x = tape.current!.scrollLeft, s = run.current;
    const i = Math.max(0, calls.findLastIndex((c) => x >= c.x - GAP * 0.45));
    const n = calls[i].words.filter((w) => x > w.x + w.w * 0.55).length;
    const word = calls[i].words.find((w) => x > w.x + 8 && x < w.x + w.w);
    const id = word ? `${i} ${word.x}` : "";
    if (id !== s.word) {
      s.word = id;
      if (word && (s.stop !== null || s.hold)) mumble(calls[i].voice, word.said.length);
    }
    setSeen((was) => (was.now === i && was.heard[i] >= n ? was : { now: i, heard: was.heard.map((h, k) => (k === i ? Math.max(h, n) : h)) }));
  };

  // One loop moves the tape, either playing at talking speed or coasting after a throw.
  const roll = () => {
    const s = run.current, el = tape.current!;
    cancelAnimationFrame(s.raf);
    s.last = performance.now();
    s.at = el.scrollLeft;
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - s.last) / 1000);
      s.last = t;
      if (s.stop !== null) {
        const talking = calls.some((c) => s.at >= c.x - 30 && s.at < c.end);
        s.at = Math.min(s.stop, s.at + dt * (talking ? 330 : 900));
        if (s.at >= s.stop) {
          el.scrollLeft = s.at;
          return halt();
        }
      } else {
        s.at += s.v * dt;
        s.v *= Math.exp(-dt * 3.4);
        if (Math.abs(s.v) < 12) return halt();
      }
      el.scrollLeft = s.at;
      s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };

  const play = (c: Call) => {
    if (playing) return halt();
    const s = run.current, el = tape.current!;
    if (el.scrollLeft >= c.end - 4 || el.scrollLeft < c.x - GAP * 1.2) el.scrollLeft = c.x - 40;
    if (still()) return void (el.scrollLeft = c.end + 6);
    noise({ length: 0.05, gain: 0.05, from: 2200 });
    s.stop = c.end + 6;
    setPlaying(true);
    roll();
  };

  const drag = useDrag({
    onStart: () => {
      halt();
      Object.assign(run.current, { from: tape.current!.scrollLeft, hold: true });
    },
    onMove: ({ dx, event }) => {
      if (event.pointerType === "mouse") tape.current!.scrollLeft = run.current.from - dx;
    },
    onEnd: ({ vx, event }) => {
      run.current.hold = false;
      if (event.pointerType !== "mouse" || still()) return;
      run.current.v = -vx * 1000;
      roll();
    },
  });

  const judge = (right: boolean) => {
    setMarks((m) => m.map((v, i) => (i === now ? right : v)));
    if (right === call.ok) tone([660, 880], { length: 0.16, gain: 0.05, type: "triangle" });
    else tone([240, 252], { length: 0.22, gain: 0.05, type: "triangle" });
  };
  const again = () => {
    halt();
    setMarks(calls.map(() => null));
    tape.current!.scrollTo({ left: 0, behavior: still() ? "auto" : "smooth" });
    setSeen({ now: 0, heard: calls.map(() => 0) });
  };

  const mood: Mood = mark !== null ? (call.ok ? "happy" : "oops") : done ? "ask" : heard[now] || playing ? "listen" : "wait";
  const line =
    mark !== null
      ? `${mark === call.ok ? (call.ok ? "Thank you!" : "Good catch.") : call.ok ? "Hey, listen again." : "You’re kind, but no."} ${call.note}`
      : done
        ? "Did I hear that right?"
        : heard[now] || playing
          ? "Shh, I’m listening…"
          : now === 0
            ? "Drag the wave or hit play. I’ll type what I hear."
            : "Ready for the next one.";

  // The tape holds hundreds of words of drawing, so it only redraws when a word or a mark changes.
  const strip = useMemo(
    () =>
      calls.map((c, i) => (
        <div key={c.name} className="ct-call" style={{ left: c.x }}>
          {i > 0 && (
            <p className="ct-title note">
              call {i + 1}: {c.name.toLowerCase()}
            </p>
          )}
          <p className="ct-said">
            <span className="sr-only">The caller said: </span>
            {c.words.map((w, k) => (
              <span key={k} style={{ width: w.w }}>
                {w.said}{" "}
              </span>
            ))}
          </p>
          <p className="ct-heard">
            <span className="sr-only">The model heard: </span>
            {c.words.map((w, k) => (
              <span key={k} style={{ width: w.w }} data-on={k < seen.heard[i]}>
                {w.heard}{" "}
                {marks[i] !== null && w.said !== w.heard && ring(w.w)}
              </span>
            ))}
          </p>
        </div>
      )),
    [seen.heard, marks],
  );

  return (
    <>
      <section className="ct" aria-labelledby="ct-title">
        <div className="ct-head">
          <h2 id="ct-title" className="heading">
            Did the AI hear it right?
          </h2>
          <p className="note">
            These calls are pretend. Listen, compare and mark each one.
            <svg viewBox="0 0 90 60" aria-hidden="true">
              <RArrow points={[[6, 10], [52, 8], [74, 50]]} stroke="var(--accent)" sw={3} seed={3} />
            </svg>
          </p>
        </div>
        <div className="ct-stage">
          <div ref={tape} className="ct-tape" role="group" tabIndex={0} aria-label="Sound wave of four made-up calls. Scroll sideways or use the arrow keys to listen." onScroll={onScroll} onWheel={() => playing && halt()} onKeyDown={(e) => e.key.startsWith("Arrow") && playing && halt()} {...drag}>
            <div className="ct-inner" style={{ width: LENGTH }}>
              <svg className="ct-wave" viewBox={`0 0 ${LENGTH} 370`} width={LENGTH} height={370} aria-hidden="true">
                <path d={wave} fill="none" stroke="var(--ink)" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <div className="ct-played" aria-hidden="true" />
              {phone}
              <div className="ct-paper" aria-hidden="true" />
              {strip}
              <div className="ct-end">
                {hangup}
                <p className="note">click. That’s everyone!</p>
              </div>
            </div>
          </div>
          <svg className="ct-needle" viewBox="0 0 40 330" aria-hidden="true">
            <RLine x1={20} y1={22} x2={20} y2={330} stroke="var(--red)" sw={5} seed={3} />
            <REllipse cx={20} cy={18} w={26} h={26} fill="var(--red)" fillStyle="solid" stroke="var(--ink)" sw={3} seed={4} />
          </svg>
        </div>
        <div className="ct-desk">
          <Model mood={mood} />
          <div className="ct-talk">
            <p className="ct-bubble" role="status">
              {line}
            </p>
            <div className="ct-buttons">
              {mark === null || next < 0 ? (
                <button type="button" className={`gr-btn gr-btn--lg ${done ? "gr-btn--ghost" : "gr-btn--primary"}`} onClick={() => play(call)}>
                  <span>{playing ? "Pause" : done ? "Play it again" : heard[now] ? "Keep playing" : "Play the call"}</span>
                </button>
              ) : (
                <button type="button" className="gr-btn gr-btn--lg gr-btn--primary" onClick={() => play(calls[next])}>
                  <span>{playing ? "Pause" : "Next call"}</span>
                </button>
              )}
              {finished && (
                <a className="gr-btn gr-btn--lg gr-btn--primary" href="#ct-results-title">
                  <span>See my score</span>
                </a>
              )}
              {mark === null && (
                <>
                  <button type="button" className="ct-stamp ct-stamp--right" disabled={!done} onClick={() => judge(true)}>
                    Right
                  </button>
                  <button type="button" className="ct-stamp ct-stamp--wrong" disabled={!done} onClick={() => judge(false)}>
                    Wrong
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="ct-results" aria-labelledby="ct-results-title">
        <div>
          <h2 id="ct-results-title" className="display-lg">
            Then into the spreadsheet it goes
          </h2>
          <p className="subhead">In 2018 my job was to build spreadsheets showing how often the AI got it right.</p>
          <div className="ct-sheet">
            <table>
              <caption className="sr-only">Your check of the pretend calls</caption>
              <thead>
                <tr>
                  <th scope="col">Call</th>
                  <th scope="col">Words right</th>
                  <th scope="col">The model was</th>
                  <th scope="col">You said</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((c, i) => (
                  <tr key={c.name} data-on={marks[i] !== null}>
                    <th scope="row">{c.name}</th>
                    <td>{marks[i] !== null && `${c.right} of ${c.words.length}`}</td>
                    <td>{marks[i] !== null && <b data-ok={c.ok}>{c.ok ? "right" : "wrong"}</b>}</td>
                    <td>{marks[i] !== null && (marks[i] ? "right" : "wrong")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="ct-chart">
          <svg className="svg" viewBox="0 0 400 350" role="img" aria-label={marked.length ? `So far the model has ${pct(marked.reduce((n, c) => n + c.right, 0), marked.reduce((n, c) => n + c.words.length, 0))}% of the words right and ${pct(marked.filter((c) => c.ok).length, marked.length)}% of the calls right.` : "An empty chart. Mark a call to get it going."}>
            <Column x={50} value={pct(marked.reduce((n, c) => n + c.right, 0), marked.reduce((n, c) => n + c.words.length, 0))} color="var(--orange)" label="words right" seed={4} />
            <Column x={230} value={pct(marked.filter((c) => c.ok).length, marked.length)} color="var(--blue)" label="calls right" seed={9} />
            <RLine x1={16} y1={298} x2={386} y2={296} stroke="var(--ink)" sw={4} seed={2} />
          </svg>
          <p className="note" role="status">
            {finished
              ? `${pct(calls.reduce((n, c) => n + c.right, 0), total)}% of the words, but only ${calls.filter((c) => c.ok).length} of ${calls.length} calls. One wrong word can change the whole call.`
              : marked.length
                ? `${calls.length - marked.length} to go. Watch the two bars split.`
                : "Mark a call and the chart begins to fill up."}
          </p>
          {finished && (
            <button type="button" className="gr-btn gr-btn--outline" onClick={again}>
              <span>Start over</span>
            </button>
          )}
        </div>
      </section>
    </>
  );
}
