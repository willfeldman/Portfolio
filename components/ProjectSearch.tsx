"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { noise } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import { Doodle } from "./ink/doodles";
import { Icon } from "./Icon";
import { kinds } from "./indexes/kinds";
import { type CardProject, ProjectCard } from "./ProjectCard";

// Twelfths of the wall each project takes.
const spans: Record<string, number> = { runflat: 6.5, "dock-folders": 5.5, "in-reserve": 5.5, atlas: 6.5, needledrop: 6.25, supper: 5.75, readu: 5.6, classmate: 6.4, "portfolio-website": 4, "chrome-commands": 4, "food-reviews": 4 };
const tilts = [-1.6, 1.4, 2, -1.2, -2.2, 2.6, 1.2, -3, 2.4];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let top = 1;

function Sticker({ project, index, onMoved }: { project: CardProject; index: number; onMoved: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const from = useRef({ x: 0, y: 0 });
  const at = (k: string) => parseFloat(ref.current!.style.getPropertyValue(k)) || 0;
  const drag = useDrag({
    onStart: () => (from.current = { x: at("--x"), y: at("--y") }),
    onMove: ({ dx, dy }) => {
      const el = ref.current!;
      if (!el.classList.contains("is-held")) {
        el.classList.add("is-held");
        el.style.zIndex = String(++top);
        noise({ length: 0.09, gain: 0.05, from: 2600 });
      }
      el.style.setProperty("--x", `${from.current.x + dx}px`);
      el.style.setProperty("--y", `${from.current.y + dy}px`);
    },
    onEnd: ({ moved }) => {
      if (!moved) return;
      ref.current!.classList.remove("is-held");
      noise({ length: 0.05, gain: 0.12, from: 500, type: "lowpass" });
      onMoved();
    },
  });
  return (
    <li ref={ref} data-slug={project.slug} className={`wall__item ${project.page ? "wall__item--star" : ""}`} style={{ "--span": spans[project.slug] ?? 3, "--tilt": `${tilts[index % 9]}deg` } as React.CSSProperties} {...drag}>
      <ProjectCard project={project} />
    </li>
  );
}

// The wall of projects. Pick a kind or type to filter: what doesn't match drops off, and the rest
// slides into place. Every project can be dragged around, or the whole wall shaken.
export function ProjectSearch({ projects }: { projects: CardProject[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState(0);
  const [messy, setMessy] = useState(false);
  const wall = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);

  const matches = (p: CardProject, q: string, k: number) =>
    kinds[k].match(p) && [p.title, p.description, p.made, ...p.tags, ...(p.writeup ?? [])].join(" ").toLowerCase().includes(q.trim().toLowerCase());
  const shown = projects.filter((p) => matches(p, query, kind));
  const items = () => [...wall.current!.querySelectorAll<HTMLElement>(".wall__item")];

  const change = (q: string, k: number) => {
    if (!calm()) {
      before.current = new Map(items().map((el) => [el.dataset.slug!, el.getBoundingClientRect()]));
      for (const el of items()) {
        const r = before.current.get(el.dataset.slug!)!;
        if (matches(projects.find((p) => p.slug === el.dataset.slug)!, q, k) || r.bottom < 0 || r.top > innerHeight) continue;
        const ghost = el.cloneNode(true) as HTMLElement;
        ghost.inert = true;
        ghost.className += " is-falling";
        Object.assign(ghost.style, { left: `${r.left + r.width / 2 - el.offsetWidth / 2}px`, top: `${r.top + r.height / 2 - el.offsetHeight / 2}px`, width: `${el.offsetWidth}px` });
        ghost.style.setProperty("--spin", `${(Math.random() - 0.5) * 60}deg`);
        ghost.addEventListener("animationend", () => ghost.remove());
        wall.current!.parentElement!.append(ghost);
      }
    }
    setQuery(q);
    setKind(k);
  };

  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old) return;
    items().forEach((el, i) => {
      const a = old.get(el.dataset.slug!), b = el.getBoundingClientRect();
      if (a && Math.abs(a.left - b.left) + Math.abs(a.top - b.top) < 1) return;
      el.animate(a ? [{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: "0px 0px" }] : [{ scale: 0.4, rotate: "-14deg", opacity: 0 }, { scale: 1, rotate: "0deg", opacity: 1 }], {
        duration: 560,
        delay: Math.min(i, 10) * 22,
        easing: "cubic-bezier(0.3, 1.25, 0.45, 1)",
        fill: "backwards",
      });
    });
  }, [query, kind]);

  const shake = () => {
    const s = messy ? 0 : innerWidth < 700 ? 0.35 : 1;
    for (const el of items()) {
      el.style.setProperty("--x", `${(Math.random() - 0.5) * 90 * s}px`);
      el.style.setProperty("--y", `${(Math.random() - 0.2) * 100 * s}px`);
      el.style.setProperty("--turn", `${(Math.random() - 0.5) * 26 * s}deg`);
    }
    for (let i = 0; i < 6; i++) noise({ at: i * 0.045, length: 0.06, gain: 0.07, from: 700 + i * 160, type: "lowpass" });
    setMessy(!messy);
  };

  return (
    <>
      <div className="wall-tools">
        <div className="wall-chips" role="group" aria-label="Filter by kind">
          {kinds.map((k, i) => (
            <button key={k.label} type="button" className="chip" aria-pressed={kind === i} onClick={() => change(query, kind === i ? 0 : i)}>
              <svg viewBox="0 0 42 42" width={38} height={38} aria-hidden="true">
                {k.art}
              </svg>
              <span>{k.label}</span>
              <small>{projects.filter(k.match).length}</small>
            </button>
          ))}
        </div>
        <div className="row-wrap wall-tools__row">
          <label className="search">
            <Icon name="search" size={18} />
            <span className="sr-only">Search projects</span>
            <input type="search" placeholder="Search projects" value={query} onChange={(e) => change(e.target.value, kind)} />
          </label>
          <button type="button" className="gr-btn gr-btn--outline wall-tools__shake" onClick={shake}>
            {messy ? "Tidy it up" : "Shake the wall"}
          </button>
          <p className="caption" role="status">
            {shown.length === projects.length ? "Or drag things around." : `${shown.length} of ${projects.length} projects`}
          </p>
        </div>
      </div>
      <ul className="wall" ref={wall}>
        {shown.map((p) => (
          <Sticker key={p.slug} project={p} index={projects.indexOf(p)} onMoved={() => setMessy(true)} />
        ))}
      </ul>
      {shown.length === 0 && (
        <div className="wall-empty">
          <Doodle name="succulent-emojis" size={170} />
          <p className="title">Just this plant</p>
          <p>Nothing on the wall matches. Try a tool, like React or Python.</p>
          <button type="button" className="gr-btn gr-btn--outline" onClick={() => change("", 0)}>
            Show everything
          </button>
        </div>
      )}
    </>
  );
}
