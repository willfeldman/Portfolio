"use client";

import { useEffect, useRef, useState } from "react";
import { noise, tone } from "@/lib/sound";

type At = { x: number; y: number };

// The car follows the road as the page scrolls, and turns around when you scroll back up.
// Press it to honk and hear a line about the stop you are next to.
export function Driver({ stories, children }: { stories: string[][]; children: React.ReactNode }) {
  const car = useRef<HTMLDivElement>(null);
  const told = useRef<number[]>([]);
  const [say, setSay] = useState<{ text: string; left: boolean } | null>(null);

  useEffect(() => {
    const el = car.current!, road = el.parentElement!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let points: At[] = [], y = -1, angle = 0, down = false, frame = 0, last = 0;

    const measure = () => {
      const box = road.getBoundingClientRect();
      points = [...road.querySelectorAll<SVGPathElement>("path[data-road]")]
        .filter((p) => p.getClientRects().length)
        .flatMap((p) => {
          const m = p.getScreenCTM()!, length = p.getTotalLength();
          return Array.from({ length: 40 }, (_, i) => {
            const at = p.getPointAtLength((length * i) / 39).matrixTransform(m);
            return { x: at.x - box.left, y: at.y - box.top };
          });
        });
      wake();
    };
    const target = () => {
      const top = -road.getBoundingClientRect().top + innerHeight * 0.55;
      return Math.min(points[points.length - 1].y - 60, Math.max(60, top));
    };
    const place = () => {
      let i = points.findIndex((p) => p.y >= y);
      i = Math.max(1, i);
      const a = points[i - 1], b = points[i], t = (y - a.y) / (b.y - a.y || 1);
      // Look a little ahead and behind, so the car leans into a bend instead of snapping round it.
      const before = points[Math.max(0, i - 2)], after = points[Math.min(points.length - 1, i + 1)];
      const goal = (Math.atan2(after.x - before.x, before.y - after.y) * 180) / Math.PI + (down ? 0 : 180);
      const turn = ((((goal - angle) % 360) + 540) % 360) - 180;
      angle += still.matches ? turn : turn * 0.16;
      el.style.transform = `translate(${a.x + (b.x - a.x) * t}px, ${y}px)`;
      el.style.setProperty("--turn", `${angle}deg`);
      return Math.abs(turn);
    };
    const step = (now: number) => {
      const dt = Math.min(50, now - last), to = target(), gap = to - y;
      last = now;
      if (Math.abs(gap) > 3) down = gap > 0;
      y += still.matches ? gap : gap * (1 - Math.exp(-dt / 130));
      const turning = place();
      el.classList.toggle("is-driving", Math.abs(gap) > 6);
      el.classList.toggle("is-parked", scrollY < 40 || to === 60);
      frame = Math.abs(gap) > 0.5 || turning > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame || !points.length) return;
      if (y < 0) y = target();
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const jump = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('.trip-map a[href^="#"]');
      const stop = link && document.getElementById(link.hash.slice(1));
      if (!stop) return;
      e.preventDefault();
      stop.scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
      stop.focus({ preventScroll: true });
    };

    const resized = new ResizeObserver(measure);
    resized.observe(road);
    window.addEventListener("scroll", wake, { passive: true });
    document.addEventListener("click", jump);
    return () => {
      resized.disconnect();
      window.removeEventListener("scroll", wake);
      document.removeEventListener("click", jump);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!say) return;
    const from = scrollY;
    const close = () => Math.abs(scrollY - from) > 260 && setSay(null);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [say]);

  const honk = () => {
    tone([349, 440], { length: 0.12, gain: 0.07, type: "square" });
    tone([349, 440], { at: 0.18, length: 0.3, gain: 0.07, type: "square" });
    noise({ length: 0.05, gain: 0.02 });
    const at = car.current!.getBoundingClientRect(), stops = [...car.current!.parentElement!.querySelectorAll("[data-stop]")];
    const i = Math.max(0, stops.findIndex((s) => s.getBoundingClientRect().bottom > at.top));
    const n = told.current[i] ?? 0;
    told.current[i] = n + 1;
    setSay({ text: stories[i][n % stories[i].length], left: at.left > 300 && at.left < innerWidth / 2 });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      car.current!.querySelector("button")!.animate([{ scale: 1 }, { scale: "1.22 0.9" }, { scale: "0.92 1.12" }, { scale: 1 }], { duration: 380, easing: "ease-out" });
  };

  return (
    <div ref={car} className="car is-parked">
      <button type="button" className="car__body" aria-label="Honk for a story about this stop" onClick={honk}>
        <i className="car__puff" />
        <i className="car__puff" />
        {children}
      </button>
      <span className="car__hint note" aria-hidden="true" hidden={!!say}>
        Honk for a story
      </span>
      <p role="status" className={`car__say sticky ${say?.left ? "is-left" : ""}`} hidden={!say}>
        {say?.text}
      </p>
    </div>
  );
}
