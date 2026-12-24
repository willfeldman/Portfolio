"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { photo, photoCount } from "@/content/site";

// Newest first: the files are numbered in the order they were taken.
const numbers = Array.from({ length: photoCount }, (_, i) => photoCount - i);
const alt = (n: number) => `Photo ${n} by Will Feldman`;

export function Gallery() {
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const from = useRef<[number, number] | null>(null);
  const open = at !== null;

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  useEffect(() => {
    if (at === null) return;
    for (const i of [at + 1, at - 1]) if (numbers[i]) new Image().src = photo(numbers[i]);
  }, [at]);

  const step = (by: number) => setAt((now) => (now === null ? now : Math.min(numbers.length - 1, Math.max(0, now + by))));

  return (
    <>
      <ul className="ph-grid">
        {numbers.map((n, i) => (
          <li key={n}>
            <a
              href={photo(n)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                setAt(i);
              }}
            >
              <img src={photo(n)} alt={alt(n)} loading={i < 8 ? "eager" : "lazy"} decoding="async" width={300} height={300} />
            </a>
          </li>
        ))}
      </ul>
      {open && (
        <dialog
          ref={dialog}
          className="ph-view"
          aria-label="Large photo"
          onClose={() => setAt(null)}
          onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
          onPointerDown={(e) => (from.current = [e.clientX, e.clientY])}
          onPointerUp={(e) => {
            const [x, y] = from.current ?? [e.clientX, e.clientY], dx = e.clientX - x;
            from.current = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - y)) step(dx < 0 ? 1 : -1);
          }}
        >
          <img src={photo(numbers[at])} alt={alt(numbers[at])} draggable={false} />
          <div className="ph-bar">
            <button className="gr-btn gr-btn--secondary" type="button" disabled={at === 0} onClick={() => step(-1)}>
              <Icon name="arrowLeft" size={16} />
              <span>Previous</span>
            </button>
            <span aria-live="polite">
              {at + 1} of {numbers.length}
            </span>
            <button className="gr-btn gr-btn--secondary" type="button" disabled={at === numbers.length - 1} onClick={() => step(1)}>
              <span>Next</span>
            </button>
            <button className="gr-btn gr-btn--primary" type="button" onClick={() => dialog.current?.close()}>
              <span>Close</span>
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
