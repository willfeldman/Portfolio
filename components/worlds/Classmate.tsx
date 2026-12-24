"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Frame, RCurve, REllipse, RLine, RPoly } from "@/components/ink/Rough";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import "./classmate.css";

const classes = {
  BI: { name: "Biology", ink: "var(--green)", fill: "var(--green-fill)" },
  ST: { name: "Statistics", ink: "var(--violet)", fill: "var(--violet-fill)" },
  AR: { name: "Art history", ink: "var(--orange)", fill: "var(--orange-fill)" },
  WR: { name: "Writing", ink: "var(--blue)", fill: "var(--blue-fill)" },
};
type Note = { id: string; text: string; tag: keyof typeof classes; day: number; done?: boolean };

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Weekend"];
const clear = ["Easy Monday", "Nothing due", "All yours", "Breathe", "Start early", "Keep it this way"];
const week: Note[] = [
  { id: "lab", text: "Lab report", tag: "BI", day: 0 },
  { id: "museum", text: "Museum notes", tag: "AR", day: 1 },
  { id: "quiz", text: "Quiz prep", tag: "ST", day: 2 },
  { id: "essay", text: "Essay draft", tag: "WR", day: 3 },
  { id: "problems", text: "Problem set 6", tag: "ST", day: 3 },
  { id: "chapter", text: "Read chapter 9", tag: "BI", day: 3 },
  { id: "review", text: "Peer review", tag: "WR", day: 3 },
  { id: "slides", text: "Slides", tag: "AR", day: 4 },
];
const tilts = [-3.5, 2.6, -2.2, 3.4, -4, 2.8, -3, 4];

export function Week({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState(week);
  const [over, setOver] = useState<number>();
  const [moved, setMoved] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const open = notes.filter((n) => !n.done);
  const load = days.map((_, d) => open.filter((n) => n.day === d).length);
  const busiest = Math.max(...load);
  const stress = Math.min(1, (open.length / week.length) * 0.6 + (Math.max(0, busiest - 1) / 3) * 0.4);

  // Change the week, then slide every note from where it was to where it is now.
  const shift = (change: () => void) => {
    const all = () => [...root.current!.querySelectorAll<HTMLElement>("[data-note]")];
    const before = new Map(all().map((el) => [el.dataset.note, el.getBoundingClientRect()]));
    all().forEach((el) => el.style.removeProperty("translate"));
    flushSync(change);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const el of all()) {
      const a = before.get(el.dataset.note)!, b = el.getBoundingClientRect();
      if (Math.hypot(a.x - b.x, a.y - b.y) > 1) el.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(0.3, 1.35, 0.5, 1)" });
    }
  };
  const move = (id: string, day: number, keepFocus?: boolean) => {
    const note = notes.find((n) => n.id === id)!;
    shift(() => {
      setOver(undefined);
      if (note.day === day) return;
      setNotes([...notes.filter((n) => n !== note), { ...note, day }]);
      setMoved(`${note.text} moved to ${days[day]}.`);
    });
    if (note.day !== day) noise({ from: 900, type: "bandpass", length: 0.09, gain: 0.25 });
    if (keepFocus) root.current!.querySelector<HTMLElement>(`[data-note="${id}"] .cm-grip`)?.focus();
  };
  const tick = (id: string) => {
    const done = !notes.find((n) => n.id === id)!.done;
    setNotes((all) => all.map((n) => (n.id === id ? { ...n, done } : n)));
    if (done) tone(open.length === 1 ? [523, 659, 784] : [587 + (week.length - open.length) * 42], { length: 0.16, gain: 0.05, type: "triangle" });
  };

  const says =
    !open.length ? "All done. Go outside."
    : busiest > 2 ? `${days[load.indexOf(busiest)]} is a lot. Drag something to another day.`
    : open.length > 4 ? "All even. Now check a few off."
    : `${open.length} to go. Feels better already.`;

  return (
    <div ref={root} className="cm-week" style={{ "--s": stress.toFixed(2) } as React.CSSProperties}>
      <div className="cm-top">
        <div className="cm-head">{children}</div>
        <Desk open={open.length} stress={stress} />
      </div>

      <section className="cm-planner" aria-labelledby="week-title">
        <svg className="cm-rings" aria-hidden="true">
          <defs>
            <pattern id="cm-ring" width="46" height="46" patternUnits="userSpaceOnUse">
              <circle cx="23" cy="36" r="6.5" fill="var(--board)" stroke="var(--ink)" strokeWidth="2.2" />
              <path d="M21 36C12 26 13 5 23 4C33 4 34 22 25 35" fill="none" stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" />
            </pattern>
          </defs>
          <rect width="100%" height="46" fill="url(#cm-ring)" />
        </svg>
        <div className="cm-lines" aria-hidden="true">
          <svg viewBox="0 0 1000 680" preserveAspectRatio="none">
            {Array.from({ length: 19 }, (_, i) => (
              <path key={i} d={`M0 ${40 + i * 34}${"q12.5 -9 25 0t25 0".repeat(20)}`} />
            ))}
          </svg>
        </div>
        <header className="cm-bar">
          <h2 id="week-title" className="heading">
            An example week
          </h2>
          <p className="cm-says" aria-live="polite">
            {says}
          </p>
          <button className="gr-btn gr-btn--outline" onClick={() => setNotes(week)} disabled={notes === week}>
            Fill it back up
          </button>
        </header>
        <p className="sr-only" aria-live="polite">
          {moved}
        </p>
        <ol className="cm-days">
          {days.map((day, d) => (
            <li key={day} className="cm-day" data-day={d} data-over={over === d || undefined}>
              <h3>
                {day}
                {load[d] > 2 && (
                  <svg className="cm-panic" viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M150 8C90 -4 12 8 8 36C6 62 90 68 140 62C190 56 204 34 184 18C160 0 70 2 30 16C2 28 10 58 60 64C120 70 186 60 194 40" />
                  </svg>
                )}
              </h3>
              <p className="cm-count">{load[d] ? `${load[d]} due` : clear[d]}</p>
              <ul>
                {notes
                  .filter((n) => n.day === d)
                  .map((n) => (
                    <Slip key={n.id} note={n} tilt={tilts[week.findIndex((w) => w.id === n.id)]} onTick={() => tick(n.id)} onMove={(to, keep) => move(n.id, to, keep)} onOver={setOver} />
                  ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

type SlipProps = { note: Note; tilt: number; onTick: () => void; onMove: (day: number, keepFocus?: boolean) => void; onOver: (day?: number) => void };

function Slip({ note, tilt, onTick, onMove, onOver }: SlipProps) {
  const ref = useRef<HTMLLIElement>(null);
  const [held, setHeld] = useState(false);
  const c = classes[note.tag];
  const dayAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((e) => e.closest("[data-day]") && !ref.current!.contains(e));
    const day = el?.closest<HTMLElement>("[data-day]")!.dataset.day;
    return day === undefined ? undefined : +day;
  };
  const drag = useDrag({
    onMove: ({ dx, dy, x, y }) => {
      setHeld(true);
      ref.current!.style.translate = `${dx}px ${dy}px`;
      onOver(dayAt(x, y));
    },
    onEnd: ({ x, y, moved, event }) => {
      setHeld(false);
      if (moved) onMove(event.type === "pointercancel" ? note.day : (dayAt(x, y) ?? note.day));
    },
  });
  const step = (by: number) => onMove((note.day + by + days.length) % days.length, true);

  return (
    <li ref={ref} className="cm-slip boxed" data-note={note.id} data-held={held || undefined} data-done={note.done || undefined} style={{ "--t": `${tilt}deg`, "--tag": c.ink } as React.CSSProperties} {...drag}>
      <Frame w={170} h={96} r={9} seed={tilts.indexOf(tilt) + 3} fill={note.done ? undefined : c.fill} fillStyle="solid" />
      <button className="cm-check" role="checkbox" aria-checked={!!note.done} aria-label={`${note.text}, done`} onClick={onTick}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <RPoly points={[[8, 9], [32, 8], [33, 32], [7, 33]]} stroke="var(--ink)" fill="var(--paper)" fillStyle="solid" sw={2.6} seed={4} />
          {note.done && <path className="cm-tick" d="M10 20C13 23 16 27 18 31C22 20 29 9 38 2" pathLength={1} />}
        </svg>
      </button>
      <span className="cm-tag" title={c.name}>
        {note.tag}
      </span>
      <span className="cm-text">{note.text}</span>
      <button
        className="cm-grip"
        aria-label={`Move ${note.text}, due ${days[note.day]}. Arrow keys change the day.`}
        onClick={() => step(1)}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          step(by);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5h.01M16 5.5h.01M8.4 12h.01M15.7 12.2h.01M8 19h.01M16.2 18.8h.01" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  );
}

// ---------- The desk ----------

const paperTilt = [0, -6, 5, -3, 7, -8, 3, -5];
const tangle = "M292 84C262 86 254 62 274 50C300 36 330 54 320 74C308 94 262 90 252 66C246 40 286 22 316 32C346 42 344 82 312 90C276 96 236 84 240 52C246 24 296 12 328 24C356 38 352 76 324 84C290 92 262 74 276 54C290 40 316 48 310 66";

function Desk({ open, stress }: { open: number; stress: number }) {
  const mood = open === 0 ? "calm" : stress > 0.72 ? "frazzled" : stress > 0.36 ? "worried" : "fine";
  return (
    <svg className="svg cm-desk" viewBox="0 0 500 390" role="img" aria-label={`A student at a desk looking ${mood}, next to a pile of ${open} ${open === 1 ? "paper" : "papers"}`}>
      <RCurve points={[[226, 310], [232, 262], [262, 240], [296, 236], [330, 240], [360, 262], [368, 310]]} stroke="var(--ink)" fill="var(--teal-fill)" sw={3} seed={3} />
      <path d="M284 218L283 240Q296 250 309 240L308 218Z" fill="var(--skin)" stroke="var(--ink)" strokeWidth={2.8} />
      <REllipse cx={296} cy={176} w={92} h={98} stroke="var(--ink)" fill="var(--skin)" fillStyle="solid" sw={3} seed={5} />
      <RCurve points={[[250, 182], [246, 142], [268, 122], [300, 116], [332, 124], [346, 148], [342, 184], [334, 156], [312, 146], [286, 152], [262, 150]]} stroke="var(--ink)" fill="var(--hair)" fillStyle="solid" sw={3} seed={6} />
      <REllipse cx={300} cy={112} w={36} h={28} stroke="var(--ink)" fill="var(--hair)" fillStyle="solid" sw={3} seed={7} />
      {stress > 0.5 && <path d="M254 142Q240 134 236 122M262 128Q252 114 254 104M340 140Q354 132 358 120M330 124Q340 112 338 102M250 162Q236 160 230 152M346 160Q360 158 364 150" className="cm-ink" />}

      {mood === "frazzled" && (
        <g className="cm-ink">
          <circle cx={279} cy={178} r={9} fill="#fff" />
          <circle cx={315} cy={178} r={9} fill="#fff" />
          <circle cx={280} cy={179} r={2} fill="#1e1e1e" stroke="#1e1e1e" />
          <circle cx={314} cy={179} r={2} fill="#1e1e1e" stroke="#1e1e1e" />
          <path d="M268 164L286 160M326 164L308 160M282 206Q286 199 290 206T298 206T306 206T312 205" />
          <path d="M351 168Q360 182 351 185Q343 182 351 168Z" fill="var(--blue-fill)" stroke="var(--blue)" />
        </g>
      )}
      {mood === "worried" && (
        <g className="cm-ink">
          <circle cx={280} cy={180} r={3} fill="var(--ink)" />
          <circle cx={314} cy={180} r={3} fill="var(--ink)" />
          <path d="M270 168L286 163M324 168L308 163M285 207Q297 200 309 206" />
        </g>
      )}
      {mood === "fine" && (
        <g className="cm-ink">
          <circle cx={280} cy={179} r={3} fill="var(--ink)" />
          <circle cx={314} cy={179} r={3} fill="var(--ink)" />
          <path d="M271 166Q279 161 287 165M307 165Q315 161 323 166M284 202Q297 211 310 201" />
        </g>
      )}
      {mood === "calm" && (
        <g className="cm-ink">
          <path d="M271 181Q279 171 287 181M307 181Q315 171 323 181" />
          <path d="M280 197Q297 218 314 197Q297 202 280 197Z" fill="var(--paper)" />
          <path d="M262 196L270 193M326 193L334 196" stroke="var(--red)" />
        </g>
      )}

      <path className="cm-tangle" d={tangle} pathLength={1} style={{ strokeDashoffset: 1 - stress }} />
      <g className="cm-sun" data-on={!open}>
        <REllipse cx={296} cy={50} w={44} h={44} stroke="var(--ink)" fill="var(--yellow-fill)" fillStyle="solid" sw={3} seed={8} />
        <path d="M296 14V4M322 25L330 17M333 50H344M322 76L329 83M270 76L263 83M259 50H248M270 25L262 17" className="cm-ink" />
      </g>

      <RPoly points={[[14, 306], [486, 302], [490, 326], [10, 330]]} stroke="var(--ink)" fill="var(--orange-fill)" sw={3.2} seed={9} />
      <RLine x1={44} y1={330} x2={36} y2={384} stroke="var(--ink)" sw={3.4} seed={10} />
      <RLine x1={458} y1={328} x2={466} y2={384} stroke="var(--ink)" sw={3.4} seed={11} />
      <RLine x1={4} y1={385} x2={496} y2={385} stroke="var(--ink)" sw={2} seed={12} />
      <RPoly points={[[254, 300], [340, 298], [346, 306], [248, 308]]} stroke="var(--ink)" fill="var(--paper)" fillStyle="solid" sw={2.4} seed={13} />
      <RCurve points={[[232, 280], [240, 302], [262, 304], [280, 298]]} stroke="var(--ink)" sw={12} rough={0.3} seed={14} />
      <RCurve points={[[232, 280], [240, 302], [262, 304], [280, 298]]} stroke="var(--teal-fill)" sw={7} rough={0.3} seed={14} />
      <RCurve points={[[362, 280], [354, 302], [334, 304], [316, 297]]} stroke="var(--ink)" sw={12} rough={0.3} seed={15} />
      <RCurve points={[[362, 280], [354, 302], [334, 304], [316, 297]]} stroke="var(--teal-fill)" sw={7} rough={0.3} seed={15} />

      <RPoly points={[[412, 268], [446, 267], [443, 303], [416, 304]]} stroke="var(--ink)" fill="var(--red-fill)" fillStyle="solid" sw={3} seed={16} />
      <path d="M446 274Q462 274 460 285Q458 295 444 293" className="cm-ink" />
      <path d="M422 256Q416 248 423 241T422 226M436 256Q430 248 437 241T436 228" className="cm-ink cm-steam" data-on={stress < 0.5} />

      {paperTilt.map((tilt, i) => (
        <g key={i} className="cm-paper" data-gone={i >= open || undefined} style={{ transitionDelay: `${(i - open) * 20}ms` }}>
          <g transform={`translate(${64 + tilt} ${289 - i * 15}) rotate(${tilt * 0.35} 60 8)`}>
            <RPoly points={[[0, 2], [112, 0], [122, 14], [8, 16]]} stroke="var(--ink)" fill="var(--paper)" fillStyle="solid" sw={2.6} seed={20 + i} />
            <path d="M22 6L70 5M26 10.5L92 9.5" stroke={["var(--blue)", "var(--red)", "var(--green)", "var(--violet)"][i % 4]} strokeWidth={1.8} strokeLinecap="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}
