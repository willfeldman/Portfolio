"use client";

import { useEffect, useRef, useState } from "react";
import { curve, ellipsePoints, type Pt } from "@/lib/rough";
import { noise, tone } from "@/lib/sound";
import { site } from "@/content/site";

type Stroke = { c: string; p: Pt[] };
const W = 100, H = 120;
const colors = [["Red", "#e03131"], ["Blue", "#1971c2"], ["Green", "#2f9e44"], ["Black", "#1e1e1e"]];

const ring = (cx: number, cy: number, w: number, h = w): Pt[] => [...ellipsePoints(cx, cy, w, h), [cx + w / 2, cy]];
const readymade: Stroke[][] = [
  [
    { c: "#e03131", p: [[50, 98], [24, 72], [14, 48], [26, 30], [42, 34], [50, 50], [58, 34], [74, 30], [86, 48], [76, 72], [50, 98]] },
    { c: "#e03131", p: [[26, 54], [28, 44], [35, 41]] },
  ],
  [
    { c: "#1e1e1e", p: ring(50, 60, 70) },
    { c: "#1971c2", p: [[38, 46], [38, 54]] },
    { c: "#1971c2", p: [[62, 46], [62, 54]] },
    { c: "#e03131", p: [[32, 68], [42, 80], [58, 80], [68, 68]] },
  ],
  [
    { c: "#1971c2", p: [[8, 92], [22, 86], [36, 92], [50, 86], [64, 92], [78, 86], [92, 92]] },
    { c: "#1e1e1e", p: [[20, 74], [30, 84], [66, 84], [80, 74], [20, 74]] },
    { c: "#1e1e1e", p: [[48, 74], [48, 20]] },
    { c: "#e03131", p: [[52, 24], [66, 44], [78, 66], [52, 66], [52, 24]] },
    { c: "#e03131", p: [[44, 34], [32, 50], [24, 66], [44, 66], [44, 34]] },
  ],
  [
    { c: "#e03131", p: ring(50, 42, 20) },
    ...[0, 1, 2, 3, 4].map((i) => ({ c: "#e03131", p: ring(50 + Math.cos(i * 1.257 - 1.57) * 21, 42 + Math.sin(i * 1.257 - 1.57) * 21, 20) })),
    { c: "#2f9e44", p: [[50, 64], [52, 84], [48, 108]] },
    { c: "#2f9e44", p: [[50, 94], [64, 80], [76, 82], [66, 94], [50, 96]] },
  ],
];

// An email can't carry a drawing, so the stamp goes along as a picture made of Braille dots.
function dots(strokes: Stroke[]) {
  const cols = 28, rows = 32, on = new Set<number>();
  for (const { p } of strokes)
    p.forEach(([x, y], i) => {
      const [u, v] = p[i + 1] ?? [x, y], n = Math.ceil(Math.hypot(u - x, v - y)) + 1;
      for (let k = 0; k <= n; k++) {
        const cx = Math.floor(((x + ((u - x) * k) / n) / W) * cols), cy = Math.floor(((y + ((v - y) * k) / n) / H) * rows);
        if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) on.add(cy * cols + cx);
      }
    });
  const bits = [[1, 8], [2, 16], [4, 32], [64, 128]];
  const lines = Array.from({ length: rows / 4 }, (_, r) =>
    Array.from({ length: cols / 2 }, (_, c) => String.fromCharCode(0x2800 + bits.flatMap((b, y) => b.map((v, x) => (on.has((r * 4 + y) * cols + c * 2 + x) ? v : 0))).reduce((a, b) => a + b, 0)))
      .join("")
      .replace(/\u2800+$/, ""),
  );
  return lines.join("\r\n").trim();
}

export function Postcard({ to }: { to: string }) {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState(colors[0][1]);
  const [sent, setSent] = useState(false);
  const live = useRef(false);
  const pick = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const body = [text.trim(), name.trim(), strokes.length > 0 && `P.S. I drew you a stamp:\r\n\r\n${dots(strokes)}`].filter(Boolean).join("\r\n\r\n");
  const subject = name.trim() ? `A postcard from ${name.trim()}` : "A postcard from your website";
  const href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body && `&body=${encodeURIComponent(body)}`}`;

  const at = (e: React.PointerEvent): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = true;
    const p = at(e);
    setSent(false);
    setStrokes((now) => [...now, { c: color, p: [p, p] }]);
  };
  const move = (e: React.PointerEvent) => {
    if (!live.current) return;
    const p = at(e);
    setStrokes((now) => {
      const s = now[now.length - 1], q = s.p[s.p.length - 1];
      return Math.hypot(p[0] - q[0], p[1] - q[1]) < 2 ? now : [...now.slice(0, -1), { ...s, p: [...s.p, p] }];
    });
  };

  const send = (e: React.MouseEvent) => {
    e.preventDefault();
    setSent(true);
    noise({ length: 0.12, gain: 0.3, from: 700, type: "lowpass" });
    tone([92], { length: 0.11, gain: 0.16 });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => (location.href = href), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 750);
  };

  return (
    <div className={`pc-card ${sent ? "is-sent" : ""}`} role="group" aria-label={`A postcard to ${site.name}`}>
      <div className="pc-write">
        <label htmlFor="pc-text">Dear Will,</label>
        <textarea id="pc-text" maxLength={600} value={text} placeholder="Say who you are and what you have in mind." onChange={(e) => setText(e.target.value)} />
        <p className="pc-from">
          <label htmlFor="pc-name">From</label>
          <input id="pc-name" type="text" autoComplete="name" maxLength={60} value={name} placeholder="your name" onChange={(e) => setName(e.target.value)} />
        </p>
      </div>
      <div className="pc-side">
        <div className="pc-corner">
          <div className="pc-tools" role="group" aria-label="Stamp markers">
            {colors.map(([label, c]) => (
              <button key={c} className="pc-ink" type="button" aria-label={`${label} marker`} aria-pressed={c === color} style={{ background: c }} onClick={() => setColor(c)} />
            ))}
            <button className="pc-link" type="button" onClick={() => setStrokes(readymade[pick.current++ % readymade.length])}>
              Draw one for me
            </button>
            {strokes.length > 0 && (
              <button className="pc-link" type="button" onClick={() => setStrokes([])}>
                Clear
              </button>
            )}
          </div>
          <div className="pc-stamp">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={strokes.length ? "Your stamp" : "A blank stamp to draw on"} onPointerDown={down} onPointerMove={move} onPointerUp={() => (live.current = false)} onPointerCancel={() => (live.current = false)}>
              {!strokes.length && (
                <g aria-hidden="true">
                  <text x="50" y="56" textAnchor="middle">draw a</text>
                  <text x="50" y="72" textAnchor="middle">stamp</text>
                </g>
              )}
              {strokes.map((s, i) => (
                <path key={i} d={curve(s.p, { rough: 0, passes: 1 })} stroke={s.c} />
              ))}
            </svg>
            <svg className="pc-postmark" viewBox="0 0 220 110" aria-hidden="true">
              <circle cx="56" cy="55" r="44" />
              <circle cx="56" cy="55" r="33" />
              <text x="56" y="52" textAnchor="middle">SENT</text>
              <text x="56" y="66" textAnchor="middle">BY YOU</text>
              {[28, 46, 64, 82].map((y) => (
                <path key={y} d={`M104 ${y}q14 -10 28 0t28 0t28 0t28 0`} />
              ))}
            </svg>
          </div>
        </div>
        <address className="pc-to">
          <span>{site.name}</span>
          <span>{site.email}</span>
          <span>{to}</span>
        </address>
        <a className="gr-btn gr-btn--primary gr-btn--lg" href={href} onClick={send}>
          <span>Send it</span>
        </a>
        <p className="pc-status" role="status">
          {sent ? "Opening your email app with the card inside. You hit send there." : "Opens your own email app. This page sends nothing."}
        </p>
      </div>
    </div>
  );
}
