"use client";

import { useRef } from "react";

type Move = { dx: number; dy: number; x: number; y: number; event: React.PointerEvent };
type End = Move & { vx: number; vy: number; moved: boolean };

// Pointer dragging with capture, a small threshold (so a tap stays a tap), and the speed at
// release in px/ms for throws. Spread the result on the element. A drag that moved swallows the
// click that follows it, so links can be both dragged and clicked.
export function useDrag({ onStart, onMove, onEnd, threshold = 5 }: { onStart?: (e: React.PointerEvent) => void; onMove: (m: Move) => void; onEnd?: (m: End) => void; threshold?: number }) {
  const s = useRef<{ id: number; x: number; y: number; moved: boolean; log: { t: number; x: number; y: number }[] } | null>(null);
  const swallow = useRef(false);
  const end = (e: React.PointerEvent) => {
    const d = s.current;
    if (!d || d.id !== e.pointerId) return;
    s.current = null;
    swallow.current = d.moved;
    const last = d.log[d.log.length - 1], first = d.log.find((l) => last.t - l.t < 80) ?? last;
    const dt = Math.max(1, last.t - first.t);
    onEnd?.({ dx: e.clientX - d.x, dy: e.clientY - d.y, x: e.clientX, y: e.clientY, event: e, moved: d.moved, vx: d.moved ? (last.x - first.x) / dt : 0, vy: d.moved ? (last.y - first.y) / dt : 0 });
  };
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      swallow.current = false;
      const id = e.pointerId, el = e.currentTarget, x = e.clientX, y = e.clientY;
      s.current = { id, x, y, moved: false, log: [{ t: e.timeStamp, x, y }] };
      // A fast drag can leave a thin shape before its first move arrives, so watch the whole
      // window until the drag is caught. Capturing on press instead would break links inside.
      const watch = new AbortController();
      const on = { capture: true, signal: watch.signal };
      addEventListener("pointermove", (m) => {
        if (m.pointerId !== id || Math.hypot(m.clientX - x, m.clientY - y) < threshold) return;
        if (el.isConnected && m.buttons) el.setPointerCapture(id);
        watch.abort();
      }, on);
      for (const done of ["pointerup", "pointercancel"] as const) addEventListener(done, (u) => u.pointerId === id && watch.abort(), on);
      onStart?.(e);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = s.current;
      if (!d || d.id !== e.pointerId) return;
      if (!e.buttons) {
        s.current = null;
        return;
      }
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < threshold) return;
        d.moved = true;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
      }
      d.log.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
      if (d.log.length > 12) d.log.shift();
      onMove({ dx, dy, x: e.clientX, y: e.clientY, event: e });
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClickCapture: (e: React.MouseEvent) => {
      if (swallow.current) {
        e.preventDefault();
        e.stopPropagation();
        swallow.current = false;
      }
    },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  };
}
