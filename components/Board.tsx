"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { EraserBlock, Ledge, Marker, NotePad } from "@/components/ink/markers";
import { useDrag } from "@/lib/use-drag";

type Stroke = { id: number; c: string; p: number[] };
type Note = { id: number; x: number; y: number; t: string };
type Ink = { strokes: Stroke[]; notes: Note[] };
type Tool = "pen" | "eraser" | "note";

const empty: Ink = { strokes: [], notes: [] };
const colors = [["Black", "var(--ink)"], ["Red", "var(--red)"], ["Green", "var(--green)"], ["Blue", "var(--blue)"]] as const;
const key = (path: string) => `board:${path}`;

function toPath(p: number[]) {
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  return d + `L${p[p.length - 2]} ${p[p.length - 1]}`;
}

function Sticky({ note, onChange, onRemove, fresh }: { note: Note; onChange: (n: Note) => void; onRemove: () => void; fresh: boolean }) {
  const from = useRef({ x: 0, y: 0 });
  const drag = useDrag({
    onStart: () => (from.current = { x: note.x, y: note.y }),
    onMove: ({ dx, dy }) => onChange({ ...note, x: from.current.x + dx, y: Math.max(20, from.current.y + dy) }),
  });
  return (
    <div className="board-note sticky" style={{ left: `calc(50% + ${note.x}px)`, top: note.y }} {...drag}>
      <button type="button" aria-label="Remove note" onClick={onRemove}>
        ×
      </button>
      <textarea aria-label="Sticky note" maxLength={140} autoFocus={fresh} value={note.t} placeholder="Leave a note" onPointerDown={(e) => e.stopPropagation()} onChange={(e) => onChange({ ...note, t: e.target.value })} />
    </div>
  );
}

// Visitors can draw on every page. The markers sit in a tray at the bottom of the window, and
// each page's drawing is kept in this browser only.
export function Board() {
  const path = usePathname() ?? "/";
  const [ink, setInk] = useState<Ink>(empty);
  const [tool, setTool] = useState<Tool | null>(null);
  const [color, setColor] = useState<string>(colors[1][1]);
  const [fresh, setFresh] = useState(0);
  const history = useRef<Ink[]>([]);
  const live = useRef<Stroke | null>(null);
  const [loadedPath, setLoadedPath] = useState("");
  const persisted = useRef<Ink>(empty);
  const held = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let saved = empty;
    try {
      saved = JSON.parse(localStorage.getItem(key(path)) ?? "null") ?? empty;
    } catch {}
    history.current = [];
    persisted.current = saved;
    setLoadedPath(path);
    setInk(saved);
    setTool(null);
  }, [path]);

  useEffect(() => {
    // Wait for this page's ink to load before writing, and leave restored drawings alone.
    if (loadedPath !== path || persisted.current === ink) return;
    try {
      if (ink.strokes.length || ink.notes.length) localStorage.setItem(key(path), JSON.stringify(ink));
      else localStorage.removeItem(key(path));
      persisted.current = ink;
    } catch {}
  }, [ink, loadedPath, path]);

  const remember = () => (history.current = [...history.current.slice(-30), ink]);
  const undo = useCallback(() => {
    const last = history.current.pop();
    if (last) setInk(last);
  }, []);

  useEffect(() => {
    if (!tool) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTool(null);
      if ((e.metaKey || e.ctrlKey) && e.key === "z" && !(e.target as Element).closest("input, textarea")) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tool, undo]);

  // Positions are measured from the middle of the page, so a drawing stays put when the window changes width.
  const at = (e: React.PointerEvent) => [Math.round(e.pageX - document.body.clientWidth / 2), Math.round(e.pageY)];
  const erase = (x: number, y: number) =>
    setInk((now) => {
      const strokes = now.strokes.filter(({ p }) => {
        for (let i = 0; i < p.length; i += 2) {
          const dx = p[i] - x;
          const dy = p[i + 1] - y;
          if (dx * dx + dy * dy < 18 * 18) return false;
        }
        return true;
      });
      return strokes.length === now.strokes.length ? now : { ...now, strokes };
    });

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = at(e);
    remember();
    if (tool === "note") {
      const id = Date.now();
      setInk((now) => ({ ...now, notes: [...now.notes, { id, x, y, t: "" }] }));
      setFresh(id);
      return setTool(null);
    }
    live.current = { id: Date.now(), c: color, p: [x, y, x, y] };
    if (tool === "eraser") return erase(x, y);
    const stroke = live.current;
    setInk((now) => ({ ...now, strokes: [...now.strokes, stroke] }));
  };
  // With a mouse, whatever was picked follows the pointer.
  const carry = (e: React.PointerEvent, show = true) => {
    const el = held.current;
    if (!el || e.pointerType !== "mouse") return;
    el.style.translate = `${e.clientX}px ${e.clientY}px`;
    el.style.opacity = show ? "1" : "0";
  };
  const move = (e: React.PointerEvent) => {
    carry(e);
    const s = live.current;
    if (!s) return;
    const [x, y] = at(e);
    if (tool === "eraser") return erase(x, y);
    if (Math.hypot(x - s.p[s.p.length - 2], y - s.p[s.p.length - 1]) < 3) return;
    const next = (live.current = { ...s, p: [...s.p, x, y] });
    setInk((now) => ({ ...now, strokes: now.strokes.map((o) => (o.id === s.id ? next : o)) }));
  };
  const up = () => (live.current = null);

  const pick = (t: Tool, c?: string) => {
    if (c) setColor(c);
    setTool(tool === t && (!c || c === color) ? null : t);
  };
  const marked = ink.strokes.length + ink.notes.length > 0;

  return (
    <>
      <svg className="board-ink" aria-hidden="true">
        {ink.strokes.map((s) => (
          <path key={s.id} d={toPath(s.p)} style={{ stroke: s.c }} />
        ))}
      </svg>
      {tool && <div className="board-catch" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={(e) => carry(e, false)} />}
      {tool && (
        <div className="board-held" data-tool={tool} ref={held} aria-hidden="true">
          {tool === "pen" ? <Marker color={color} i={Math.max(0, colors.findIndex(([, c]) => c === color))} /> : tool === "eraser" ? <EraserBlock /> : <NotePad />}
        </div>
      )}
      {ink.notes.map((note) => (
        <Sticky
          key={note.id}
          note={note}
          fresh={note.id === fresh}
          onChange={(next) => setInk((now) => ({ ...now, notes: now.notes.map((o) => (o.id === next.id ? next : o)) }))}
          onRemove={() => {
            remember();
            setInk((now) => ({ ...now, notes: now.notes.filter((o) => o.id !== note.id) }));
          }}
        />
      ))}
      <div className="tray" role="toolbar" aria-label="Draw on this page">
        {tool || marked ? (
          <div className="tray__tools">
            <button className="gr-btn gr-btn--ghost" type="button" onClick={undo}>
              Undo
            </button>
            <button
              className="gr-btn gr-btn--ghost"
              type="button"
              onClick={() => {
                remember();
                setInk(empty);
                setTool(null);
              }}
            >
              Wipe
            </button>
            {tool && (
              <button className="gr-btn gr-btn--primary" type="button" onClick={() => setTool(null)}>
                Done
              </button>
            )}
          </div>
        ) : (
          <span className="tray__hint">Grab a marker. This page is a whiteboard.</span>
        )}
        <div className="tray__pens">
          {colors.map(([name, c], i) => (
            <button key={name} className="pen" type="button" aria-label={`${name} marker`} aria-pressed={tool === "pen" && color === c} onClick={() => pick("pen", c)}>
              <Marker color={c} i={i} />
            </button>
          ))}
          <button className="pen pen--eraser" type="button" aria-label="Eraser" aria-pressed={tool === "eraser"} onClick={() => pick("eraser")}>
            <EraserBlock />
          </button>
          <button className="pen pen--pad" type="button" aria-label="Sticky note" aria-pressed={tool === "note"} onClick={() => pick("note")}>
            <NotePad />
          </button>
          <Ledge />
        </div>
      </div>
    </>
  );
}
