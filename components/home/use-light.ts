"use client";

import { useEffect, useRef } from "react";

// Tells the photo where the pointer is, so its shadow falls the other way. Only follows a mouse,
// and only while the photo is on screen.
export function useLight<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0, seen = false;
    const now = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
    const step = () => {
      now.x += (aim.x - now.x) * 0.14;
      now.y += (aim.y - now.y) * 0.14;
      el.style.setProperty("--lx", now.x.toFixed(3));
      el.style.setProperty("--ly", now.y.toFixed(3));
      frame = Math.hypot(aim.x - now.x, aim.y - now.y) > 0.004 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!seen || e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      aim.x = clamp((e.clientX - box.x - box.width / 2) / box.width);
      aim.y = clamp((e.clientY - box.y - box.height / 2) / box.height);
      frame ||= requestAnimationFrame(step);
    };
    const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
    watch.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return ref;
}
