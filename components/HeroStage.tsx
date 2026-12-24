"use client";

import { useRef, useState } from "react";
import { education, experiences } from "@/content/site";
import { tone } from "@/lib/sound";
import { AskPanel } from "./AskPanel";
import { useLight } from "./home/use-light";
import { WillPhoto } from "./home/WillPhoto";
import "./home/hero.css";

const [settle, toast] = experiences;
const facts = [
  { label: "Now", text: `${settle.positions[0].title} of ${settle.company}`, color: "var(--blue)" },
  { label: "Before", text: `${toast.positions[0].title} at ${toast.company}`, color: "var(--orange)" },
  { label: "Studied", text: `${education[0].degree.replace("BS in ", "")} at ${education[0].school}`, color: "var(--red)" },
];

// What a poke does: a move, a word, and the notes of its little sound.
const pokes = [
  { move: "duck", say: "Oh! Hi.", notes: [330, 660] },
  { move: "laugh", say: "That tickles!", notes: [523, 659, 784] },
  { move: "hop", say: "Hey hey!", notes: [440, 554] },
  { move: "hide", say: "Peekaboo!", notes: [784, 1047] },
];

// Will, with Ask about Will as the speech bubble. When Ask runs out of credit, or refuses a
// question mid-visit, the bubble says three facts instead, with no error message.
export function HeroStage({ askAvailable }: { askAvailable: boolean }) {
  const [ask, setAsk] = useState(askAvailable);
  const [poke, setPoke] = useState({ n: 0, on: false });
  const light = useLight<HTMLButtonElement>();
  const timer = useRef(0);
  const { move, say } = pokes[(poke.n + pokes.length - 1) % pokes.length];

  const react = () => {
    pokes[poke.n % pokes.length].notes.forEach((f, i) => tone([f], { at: i * 0.07, length: 0.1, gain: 0.05, type: "triangle" }));
    clearTimeout(timer.current);
    setPoke({ n: poke.n + 1, on: true });
    timer.current = window.setTimeout(() => setPoke((p) => ({ ...p, on: false })), 1500);
  };

  return (
    <div className="stage">
      <button className="stage__will" type="button" aria-label="Poke Will" data-react={poke.on ? move : undefined} onClick={react} ref={light}>
        <WillPhoto />
        {poke.on && (
          <span key={poke.n} className="stage__say" role="status">
            {say}
          </span>
        )}
      </button>
      <div className="bubble">
        <svg className="bubble__edge" viewBox="0 0 400 420" preserveAspectRatio="none" aria-hidden="true">
          <path d="M34 5C150 -2 300 2 370 7C392 10 397 28 396 60C400 180 398 300 394 372C392 402 380 413 350 414C240 420 120 417 40 414C14 412 5 400 5 372C0 250 2 140 5 44C6 16 14 7 34 5Z" />
          <path d="M40 3C170 6 290 -1 366 5C390 8 394 22 395 52C397 170 401 290 396 366C393 398 384 415 352 416C250 413 130 420 44 416C18 414 7 402 4 368C5 240 -1 150 3 50C4 20 16 5 40 3Z" />
        </svg>
        {ask ? (
          <AskPanel onUnavailable={() => setAsk(false)} />
        ) : (
          <dl className="bubble__facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="note" style={{ color: f.color }}>
                  {f.label}
                </dt>
                <dd>{f.text}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <svg className="stage__tail" viewBox="0 0 90 70" aria-hidden="true">
        <path d="M88 4C62 16 34 36 6 60C36 60 64 54 88 44" />
        <path d="M86 6C64 14 32 38 8 58C34 57 66 52 88 46" />
      </svg>
    </div>
  );
}
