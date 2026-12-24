"use client";

import Link from "next/link";
import { useRef } from "react";
import { useDrag } from "@/lib/use-drag";
import "./polaroids.css";

export type Shot = { src: string; alt: string };

// A print held up by a magnet. Drag it anywhere, or throw it; it slides to a stop on the board.
function Polaroid({ src, alt }: Shot) {
  const el = useRef<HTMLAnchorElement>(null);
  const at = useRef({ x: 0, y: 0, fromX: 0, fromY: 0, frame: 0 });

  const move = (x: number, y: number) => {
    const p = at.current, box = el.current!.getBoundingClientRect(), wide = document.documentElement.clientWidth;
    const left = box.left - p.x, right = box.right - p.x;
    p.x = Math.min(wide - right, Math.max(-left, x));
    p.y = Math.min(260, Math.max(-260, y));
    el.current!.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    return p.x === x && p.y === y;
  };
  const slide = (vx: number, vy: number) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const step = () => {
      vx *= 0.93;
      vy *= 0.93;
      if (!move(at.current.x + vx, at.current.y + vy)) [vx, vy] = [-vx * 0.5, -vy * 0.5];
      if (Math.hypot(vx, vy) > 0.2) at.current.frame = requestAnimationFrame(step);
    };
    at.current.frame = requestAnimationFrame(step);
  };
  const drag = useDrag({
    onStart: () => {
      const p = at.current;
      cancelAnimationFrame(p.frame);
      [p.fromX, p.fromY] = [p.x, p.y];
    },
    onMove: ({ dx, dy }) => void move(at.current.fromX + dx, at.current.fromY + dy),
    onEnd: ({ moved, vx, vy }) => moved && slide(vx * 16, vy * 16),
  });
  const onKeyDown = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!by || !e.shiftKey) return;
    e.preventDefault();
    move(at.current.x + by[0] * 40, at.current.y + by[1] * 40);
  };

  return (
    <Link ref={el} className="print" href="/photos" onKeyDown={onKeyDown} {...drag}>
      <img src={src} alt={alt} width={216} height={216} loading="lazy" draggable={false} />
    </Link>
  );
}

export const Polaroids = ({ shots }: { shots: Shot[] }) => (
  <div className="prints">
    {shots.map((s) => (
      <Polaroid key={s.src} {...s} />
    ))}
  </div>
);
