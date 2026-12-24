"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { noise, tone } from "@/lib/sound";

type Dab = [x: number, y: number, gap?: boolean];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The strip that is already wiped when the page opens, so people see what the eraser does.
const start: Dab[] = [[0.03, 0.8], [0.13, 0.72], [0.05, 0.9], [0.17, 0.84]];

// A 404 in big marker digits over a nearly wiped board. Rubbing it out clears the canvas, and each
// drawing underneath pops up once most of it shows. Without JavaScript nothing is covered.
export function Eraser({ children, art }: { children: React.ReactNode; art: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const eraser = useRef<HTMLDivElement>(null);
  const dabs = useRef<Dab[]>(start);
  const rubbing = useRef<number | null>(null);
  const squeaked = useRef(0);
  const [found, setFound] = useState(0);
  const [total, setTotal] = useState(5);
  const [ready, setReady] = useState(false);
  const done = found >= total;

  const wipe = useCallback((from: Dab, to: Dab) => {
    const el = canvas.current!, ctx = el.getContext("2d")!, w = el.clientWidth, h = el.clientHeight;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.min(110, w * 0.17);
    ctx.beginPath();
    ctx.moveTo(from[0] * w, from[1] * h);
    ctx.lineTo(to[0] * w + 0.1, to[1] * h);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  }, []);

  const place = (x: number, y: number) => {
    eraser.current!.style.left = `${x * 100}%`;
    eraser.current!.style.top = `${y * 100}%`;
  };

  const cover = useCallback(() => {
    const el = canvas.current!, w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, devicePixelRatio);
    el.width = w * dpr;
    el.height = h * dpr;
    const ctx = el.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const css = getComputedStyle(box.current!), ink = css.color;
    ctx.globalAlpha = 0.93;
    ctx.fillStyle = css.backgroundColor;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;

    // Three fat outlined digits with marker hatching inside.
    const s = Math.min(w / 330, h / 190), thick = 26 * s;
    const four = new Path2D("M58 8L8 88H84M62 44V136"), zero = new Path2D("M45 8C14 8 6 40 6 72S14 136 45 136 84 104 84 72 76 8 45 8Z");
    const probe = document.createElement("i");
    box.current!.append(probe);
    ["red", "blue", "green"].forEach((name, i) => {
      const fill = (v: string) => ((probe.style.color = `var(--${v})`), getComputedStyle(probe).color);
      const tile = document.createElement("canvas");
      tile.width = tile.height = 16;
      const t = tile.getContext("2d")!;
      t.fillStyle = fill(`${name}-fill`);
      t.fillRect(0, 0, 16, 16);
      t.strokeStyle = fill(name);
      t.lineWidth = 4;
      t.beginPath();
      for (const o of [-16, 0, 16]) {
        t.moveTo(o - 2, 18);
        t.lineTo(o + 18, -2);
      }
      t.stroke();
      ctx.save();
      ctx.translate(w / 2 + (i - 1) * 104 * s, h / 2 + [4, -5, 7][i] * s);
      ctx.rotate([-0.06, 0.04, -0.03][i]);
      ctx.scale(s, s);
      ctx.translate(-45, -72);
      ctx.lineCap = ctx.lineJoin = "round";
      const d = i === 1 ? zero : four;
      ctx.lineWidth = thick / s + 9;
      ctx.strokeStyle = ink;
      ctx.stroke(d);
      ctx.lineWidth = thick / s;
      ctx.strokeStyle = ctx.createPattern(tile, "repeat")!;
      ctx.stroke(d);
      ctx.restore();
    });
    probe.remove();
    dabs.current.forEach((d, i) => wipe(i && !d[2] ? dabs.current[i - 1] : d, d));
  }, [wipe]);

  const reveal = useCallback((li: Element, sound = true) => {
    if (li.classList.contains("is-clear")) return;
    li.classList.add("is-clear");
    const n = box.current!.querySelectorAll(".place.is-clear").length;
    if (sound) tone([[392, 440, 523, 587, 784][n - 1] ?? 784], { length: 0.16, type: "triangle" });
    setFound(n);
  }, []);

  const rub = useCallback((x: number, y: number, fresh: boolean) => {
    const el = canvas.current!, last = dabs.current[dabs.current.length - 1], now: Dab = [x, y, fresh];
    wipe(fresh ? now : last, now);
    dabs.current.push(now);
    place(x, y);
    const at = el.getBoundingClientRect(), t = performance.now();
    if (t - squeaked.current > 110) {
      squeaked.current = t;
      noise({ length: 0.07, gain: 0.05, from: 1500 + Math.random() * 1400, type: "bandpass" });
    }
    // A drawing is found once the eraser has crossed the middle of it.
    for (const li of box.current!.querySelectorAll(".place:not(.is-clear)")) {
      const r = li.getBoundingClientRect();
      if (Math.abs(r.left + r.width / 2 - at.left - x * at.width) < r.width * 0.34 && Math.abs(r.top + r.height / 2 - at.top - y * at.height) < r.height * 0.34) reveal(li);
    }
  }, [reveal, wipe]);

  useEffect(() => {
    setTotal(box.current!.querySelectorAll(".place").length);
    const size = new ResizeObserver(() => {
      cover();
      setReady(true);
    });
    size.observe(canvas.current!);
    const dark = matchMedia("(prefers-color-scheme: dark)");
    dark.addEventListener("change", cover);
    return () => {
      size.disconnect();
      dark.removeEventListener("change", cover);
    };
  }, [cover]);

  // The button does the rubbing for you, in one big zigzag.
  const auto = () => {
    const all = () => box.current!.querySelectorAll(".place").forEach((li) => reveal(li, false));
    if (calm()) return all();
    const from = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - from) / 1900), turn = (t * 7) % 2;
      rub(turn < 1 ? 0.04 + turn * 0.92 : 1.88 - turn * 0.92, 0.06 + t * 0.88, now - from < 30);
      if (t < 1 && box.current) requestAnimationFrame(step);
      else if (box.current) all();
    };
    requestAnimationFrame(step);
  };

  const again = () => {
    box.current!.querySelectorAll(".is-clear").forEach((li) => li.classList.remove("is-clear"));
    dabs.current = [...start];
    cover();
    eraser.current!.removeAttribute("style");
    setFound(0);
  };

  const at = (e: React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };

  return (
    <>
      <div className="row-wrap wipe__tools">
        <button type="button" className="gr-btn gr-btn--outline" onClick={done ? again : auto}>
          {done ? "Put the 404 back" : "Wipe it for me"}
        </button>
        <p role="status">{done ? "There it is. Choose where to go." : found ? `${found} of ${total} found.` : "Erase the 404 to find your way home."}</p>
      </div>
      <div ref={box} className={`wipe ${ready ? "is-ready" : ""} ${done ? "is-done" : ""}`} onFocus={(e) => e.target.matches(":focus-visible") && e.target.closest(".place") && reveal(e.target.closest(".place")!, false)}>
        <nav aria-label="The way home" className="wipe__scene">
          {children}
        </nav>
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            rubbing.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            rub(...at(e), true);
          }}
          onPointerMove={(e) => {
            if (rubbing.current === e.pointerId) rub(...at(e), false);
            else if (e.pointerType === "mouse") place(...at(e));
          }}
          onPointerUp={() => (rubbing.current = null)}
          onPointerCancel={() => (rubbing.current = null)}
        />
        <div ref={eraser} className="wipe__eraser" aria-hidden="true">
          {art}
        </div>
      </div>
    </>
  );
}
