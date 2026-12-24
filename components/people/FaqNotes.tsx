"use client";

import { useState } from "react";

const colors = ["#fff3a3", "#ffc9dc", "#b8e4ff", "#c9f2bd"];
const tilts = [-2, 1.4, -0.8, 2.2, 1.6, -1.8, 2, -1.2];

// Sticky notes with the question on the front and the answer on the back.
export function FaqNotes({ faq }: { faq: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number[]>([]);
  const flip = (i: number) => {
    if (getSelection()?.toString()) return;
    setOpen((now) => (now.includes(i) ? now.filter((n) => n !== i) : [...now, i]));
  };
  return (
    <ul className="ab-faq">
      {faq.map(({ q, a }, i) => (
        <li key={q} className={open.includes(i) ? "is-open" : undefined} style={{ "--note": colors[(i + (i >> 2)) % 4], "--tilt": `${tilts[i % 8]}deg` } as React.CSSProperties} onClick={() => flip(i)}>
          <div className="ab-faq__q sticky">
            <h3>
              <button type="button" aria-expanded={open.includes(i)} aria-controls={`faq-${i}`}>
                {q}
              </button>
            </h3>
          </div>
          <div className="ab-faq__a sticky" data-q={q}>
            <p id={`faq-${i}`}>{a}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
