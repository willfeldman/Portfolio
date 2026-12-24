"use client";

import { useState } from "react";
import { noise, tone } from "@/lib/sound";
import { RLine, RPoly } from "@/components/ink/Rough";

const ink = "#1e1e1e";
const says = ["High five?", "Nice.", "One more.", "OK, now write to me."];
const hand =
  "M94 246C90 218 74 202 72 170L63 106C62 91 82 88 86 102L94 142L93 72C93 56 116 55 117 71L119 134L122 57C123 41 146 42 145 58L142 135L153 75C156 59 177 63 174 79L165 150C164 162 168 166 174 158L192 131C201 118 219 129 211 144L186 195C177 212 160 222 156 246Z";

// A reward for reaching the bottom of the board.
export function HighFive() {
  const [hits, setHits] = useState(0);
  const slap = () => {
    setHits(hits + 1);
    noise({ length: 0.09, gain: 0.4, from: 900 });
    tone([210], { length: 0.05, gain: 0.07, type: "triangle" });
  };
  return (
    <button className="ft-five" type="button" onClick={slap}>
      <span className="ft-five__says" aria-live="polite">
        {says[Math.min(hits, says.length - 1)]}
      </span>
      <svg viewBox="0 0 280 330" aria-hidden="true">
        <g className="ft-five__arm">
          <RPoly points={[[80, 268], [170, 268], [196, 430], [52, 430]]} fill="#1f7f8c" stroke={ink} fillStyle="solid" sw={3.5} seed={4} />
          <RPoly points={[[84, 288], [166, 288], [190, 430], [60, 430]]} fill="#0d4b55" stroke="none" sw={2} gap={13} seed={5} />
          <path d={hand} fill="#f5c39b" stroke={ink} strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M100 172C116 160 134 160 150 168M102 196C118 190 130 200 132 222" fill="none" stroke="#b9754b" strokeWidth="3" strokeLinecap="round" />
          <RPoly points={[[82, 238], [168, 238], [176, 274], [74, 274]]} fill="#d6322d" fillStyle="solid" stroke={ink} sw={3.5} seed={6} />
          <path d="M84 262L95 250L106 262L117 250L128 262L139 250L150 262L161 250L170 260" fill="none" stroke="#ffd43b" strokeWidth="4" strokeLinejoin="round" />
        </g>
        {hits > 0 && (
          <g key={hits} className="ft-five__burst">
            {[[48, 78, 16, 62], [66, 40, 42, 8], [120, 28, 118, 0], [176, 36, 196, 6], [216, 74, 252, 54], [226, 116, 264, 116]].map(([x1, y1, x2, y2]) => (
              <RLine key={x1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--red)" sw={5} seed={x1} />
            ))}
          </g>
        )}
      </svg>
    </button>
  );
}
