"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Doodle } from "@/components/ink/doodles";
import { hachure, type Pt, rect, rectPoints } from "@/lib/rough";
import { useDrag } from "@/lib/use-drag";
import { appStore, arrowPath, band, type Box, edges, elbow, type Id, type LayoutName, layouts, route, span, still } from "./diagram-layout";
import { WillBadge } from "./WillPhoto";
import "./diagram.css";

export type Node = { id: Id; href: string; name: string; kind: string; note: string; color: string };
type Body = Box & { vx: number; vy: number; tilt: number; held: boolean };

const names = Object.keys(layouts) as LayoutName[];
const drawn = names.map((name) => ({ name, ...layouts[name], arrows: still(layouts[name]), band: band(appStore.map((id) => layouts[name].boxes[id]), 24) }));
const ids = Object.keys(layouts.wide.boxes) as Id[];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Every spot carries its place in all three layouts and CSS picks one, so the still drawing
// needs no script.
function spots(at: (d: (typeof drawn)[number]) => number[]) {
  const style: Record<string, number> = {};
  for (const d of drawn) at(d).forEach((v, i) => (style[`--${d.name}-${"xywh"[i]}`] = Math.round(v * 10) / 10));
  return style as React.CSSProperties;
}
const boxSpot = (id: Id) => spots(({ boxes: { [id]: { x, y, w, h } } }) => [x, y, w, h]);

// A box with marker shading for a shadow, a little off the line.
function Card({ id, color }: { id: Id; color: string }) {
  const { w, h } = layouts.wide.boxes[id], seed = id.length * 7;
  return (
    <svg className="frame" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" fill="none" strokeLinecap="round">
      <path d={hachure(rectPoints(10, 10, w - 1, h - 1), { seed, gap: 9 })} stroke={color} strokeWidth="4" />
      <rect width={w} height={h} rx="16" fill="var(--paper)" />
      <path d={rect(0, 0, w, h, { r: 16, seed, rough: 1.2 })} stroke="var(--ink)" strokeWidth="2.8" />
    </svg>
  );
}

type SpotProps = { id: Id; href: string; className: string; children: React.ReactNode; sim: React.RefObject<Sim> };

function Spot({ id, href, className, children, sim }: SpotProps) {
  const from = useRef<Pt>([0, 0]);
  const drag = useDrag({
    onMove: ({ dx, dy }) => {
      const b = sim.current.grab(id);
      if (!b.held) {
        b.held = true;
        from.current = [b.x, b.y];
      }
      sim.current.place(id, from.current[0] + dx / sim.current.scale, from.current[1] + dy / sim.current.scale);
    },
    onEnd: ({ moved, vx, vy }) => moved && sim.current.drop(id, (vx * 16) / sim.current.scale, (vy * 16) / sim.current.scale),
  });
  const onKeyDown = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!by || !e.shiftKey) return;
    e.preventDefault();
    const { x, y } = sim.current.grab(id);
    sim.current.place(id, x + by[0] * 40, y + by[1] * 40);
    sim.current.drop(id, 0, 0);
  };
  return (
    <Link href={href} className={`map__spot ${className}`} style={boxSpot(id)} data-id={id} aria-describedby="map-hint" onKeyDown={onKeyDown} {...drag}>
      {children}
    </Link>
  );
}

// Moves the boxes: they follow the hand, slide and bump when thrown, and spring home when tidied.
// Arrows are re-routed on every frame, and each one's bend trails behind like a loose string.
class Sim {
  scale = 1;
  bodies = {} as Record<Id, Body>;
  private layout = drawn[0];
  private bends: { x: number; y: number; vx: number; vy: number }[] = [];
  private tidying = false;
  private frame = 0;
  private last = 0;
  private top = 2;

  constructor(private stage: HTMLElement, private onMess: () => void) {
    this.fit();
  }

  fit() {
    const width = this.stage.clientWidth;
    const layout = drawn[width > 900 ? 0 : width > 560 ? 1 : 2];
    this.scale = width / layout.w;
    if (layout !== this.layout || !this.bends.length) {
      this.layout = layout;
      for (const id of ids) this.bodies[id] = { ...layout.boxes[id], vx: 0, vy: 0, tilt: 0, held: false };
      this.bends = edges.map((e) => ({ ...this.aim(e), vx: 0, vy: 0 }));
      this.draw(true);
    } else this.draw();
  }

  private aim({ from, to, bend }: (typeof edges)[number]) {
    const a = this.bodies[from], b = this.bodies[to];
    const [x, y] = elbow([a.x, a.y], [b.x, b.y], bend);
    return { x, y };
  }

  grab(id: Id) {
    this.tidying = false;
    this.onMess();
    this.el(id).style.zIndex = String(++this.top);
    return this.bodies[id];
  }

  place(id: Id, x: number, y: number) {
    const b = this.bodies[id];
    const nx = clamp(x, b.w / 2, this.layout.w - b.w / 2), ny = clamp(y, b.h / 2, this.layout.h - b.h / 2);
    b.vx = nx - b.x;
    b.vy = ny - b.y;
    b.x = nx;
    b.y = ny;
    this.wake();
  }

  drop(id: Id, vx: number, vy: number) {
    const b = this.bodies[id];
    b.held = false;
    b.vx = reduced() ? 0 : clamp(vx, -34, 34);
    b.vy = reduced() ? 0 : clamp(vy, -34, 34);
    this.wake();
  }

  mess() {
    this.tidying = false;
    for (const id of ids) {
      const b = this.bodies[id], turn = Math.random() * Math.PI * 2, speed = 12 + Math.random() * 14;
      if (reduced()) [b.x, b.y] = [b.w / 2 + Math.random() * (this.layout.w - b.w), b.h / 2 + Math.random() * (this.layout.h - b.h)];
      else [b.vx, b.vy] = [Math.cos(turn) * speed, Math.sin(turn) * speed];
    }
    this.wake();
  }

  tidy() {
    this.tidying = true;
    if (reduced()) for (const id of ids) Object.assign(this.bodies[id], this.layout.boxes[id]);
    this.wake();
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  private wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.step);
  }

  private step = (now: number) => {
    const f = Math.min(2.5, (now - this.last) / 16.7);
    this.last = now;
    let busy = false;
    for (const id of ids) {
      const b = this.bodies[id], home = this.layout.boxes[id];
      if (b.held) {
        busy = true;
      } else {
        if (this.tidying) {
          b.vx = (b.vx + (home.x - b.x) * 0.06 * f) * 0.78 ** f;
          b.vy = (b.vy + (home.y - b.y) * 0.06 * f) * 0.78 ** f;
        } else {
          b.vx *= 0.93 ** f;
          b.vy *= 0.93 ** f;
        }
        b.x += b.vx * f;
        b.y += b.vy * f;
        for (const [at, v, size, max] of [["x", "vx", b.w, this.layout.w], ["y", "vy", b.h, this.layout.h]] as const) {
          const held = clamp(b[at], size / 2, max - size / 2);
          if (held !== b[at]) [b[at], b[v]] = [held, b[v] * -0.55];
        }
      }
      const lean = clamp(b.vx * 0.5, -9, 9);
      b.tilt += (lean - b.tilt) * 0.2 * f;
      if (b.held) [b.vx, b.vy] = [b.vx * 0.7, b.vy * 0.7];
      if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.tilt) > 0.08) busy = true;
    }
    if (!this.tidying) busy = this.bump() || busy;
    this.bends.forEach((bend, i) => {
      const to = this.aim(edges[i]);
      bend.vx = (bend.vx + (to.x - bend.x) * 0.16 * f) * 0.82 ** f;
      bend.vy = (bend.vy + (to.y - bend.y) * 0.16 * f) * 0.82 ** f;
      if (reduced()) Object.assign(bend, to, { vx: 0, vy: 0 });
      bend.x += bend.vx * f;
      bend.y += bend.vy * f;
      if (Math.abs(bend.vx) + Math.abs(bend.vy) + Math.hypot(to.x - bend.x, to.y - bend.y) > 0.1) busy = true;
    });
    this.draw();
    this.frame = busy ? requestAnimationFrame(this.step) : 0;
  };

  // Two boxes that meet push each other apart along the shorter way out.
  private bump() {
    let hit = false;
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const a = this.bodies[ids[i]], b = this.bodies[ids[j]];
        const ox = (a.w + b.w) / 2 + 6 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 6 - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        const [at, v, by] = ox < oy ? (["x", "vx", ox] as const) : (["y", "vy", oy] as const);
        const way = a[at] < b[at] ? 1 : -1, share = a.held ? 0 : b.held ? 1 : 0.5;
        a[at] -= way * by * share * 0.4;
        b[at] += way * by * (1 - share) * 0.4;
        const swap = a[v];
        if (!a.held) a[v] = b[v] * 0.8;
        if (!b.held) b[v] = swap * 0.8;
        hit = by > 0.5 || hit;
      }
    return hit;
  }

  private el = (id: string) => this.stage.querySelector<HTMLElement>(`[data-id="${id}"]`)!;

  private draw(clear = false) {
    const { boxes, labels, name } = this.layout, s = this.scale;
    const shift = (el: HTMLElement | null, dx: number, dy: number, turn = 0) => {
      if (el) el.style.transform = clear ? "" : `translate(${(dx * s).toFixed(1)}px, ${(dy * s).toFixed(1)}px)${turn ? ` rotate(${turn.toFixed(2)}deg)` : ""}`;
    };
    for (const id of ids) shift(this.el(id), this.bodies[id].x - boxes[id].x, this.bodies[id].y - boxes[id].y, this.bodies[id].tilt);
    const paths = this.stage.querySelectorAll<SVGPathElement>(`.map__ink--${name} path`);
    edges.forEach((e, i) => {
      const pts = route(this.bodies[e.from], this.bodies[e.to], [this.bends[i].x, this.bends[i].y]);
      paths[i + 1].setAttribute("d", arrowPath(pts, i + 3));
      const label = this.stage.querySelector<HTMLElement>(`[data-label="${e.from}-${e.to}"]`), { label: at, length } = this.layout.arrows[i], off = labels[`${e.from}-${e.to}`] ?? [0, 0];
      if (!label) return;
      // A label steps aside while its arrow is squeezed too short to carry it.
      label.style.visibility = span(pts) > length * 0.7 ? "" : "hidden";
      if (pts) shift(label, pts[2][0] + off[0] - at[0], pts[2][1] + off[1] - at[1]);
    });
    const loop = band(appStore.map((id) => this.bodies[id]), 24);
    paths[0].setAttribute("d", loop.d);
    shift(this.stage.querySelector(".map__band"), clamp(loop.low[0], 150, this.layout.w - 150) - this.layout.band.low[0], loop.low[1] - this.layout.band.low[1]);
  }
}

export function Diagram({ nodes, me, badge }: { nodes: Node[]; me: string; badge: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const sim = useRef<Sim>(null!);
  const [messy, setMessy] = useState(false);

  useEffect(() => {
    const s = (sim.current = new Sim(stage.current!, () => setMessy(true)));
    const watch = new ResizeObserver(() => s.fit());
    watch.observe(stage.current!);
    return () => {
      watch.disconnect();
      s.stop();
    };
  }, []);

  const label = (from: Id, to: Id, text: string, color: string) => {
    const i = edges.findIndex((e) => e.from === from && e.to === to);
    return (
      <span className="map__label" data-label={`${from}-${to}`} style={{ ...spots((d) => d.arrows[i].label), color }}>
        {text}
      </span>
    );
  };

  return (
    <div className="map">
      <div className="map__bar">
        <p id="map-hint" className="note">
          Drag the boxes.<span className="sr-only"> On a keyboard, press Shift and an arrow key to nudge a box.</span>
        </p>
        <button
          className="gr-btn gr-btn--outline"
          type="button"
          onClick={() => {
            if (messy) sim.current.tidy();
            else sim.current.mess();
            setMessy(!messy);
          }}
        >
          <span>{messy ? "Tidy up" : "Make a mess"}</span>
        </button>
      </div>
      <div ref={stage} className="map__stage">
        {drawn.map((d) => (
          <svg key={d.name} className={`map__ink map__ink--${d.name}`} viewBox={`0 0 ${d.w} ${d.h}`} aria-hidden="true">
            <path className="map__loop" d={d.band.d} />
            {d.arrows.map((a, i) => (
              <path key={i} d={a.d} pathLength={1} style={{ stroke: nodes.find((n) => n.id === edges[i].to)?.color }} />
            ))}
          </svg>
        ))}
        <Spot id="will" href={me} className="map__me" sim={sim}>
          <WillBadge />
          <span className="map__name">me</span>
        </Spot>
        <ul>
          {nodes.map((n) => (
            <li key={n.id}>
              <Spot id={n.id} href={n.href} className="map__box" sim={sim}>
                <Card id={n.id} color={n.color} />
                <Doodle name={n.id} />
                <span className="map__name">{n.name}</span>
                <span className="map__kind">{n.kind}</span>
              </Spot>
              {label("will", n.id, n.note, n.color)}
            </li>
          ))}
        </ul>
        <span className="map__band note" style={spots((d) => d.band.low)}>
          {badge}
        </span>
      </div>
    </div>
  );
}
