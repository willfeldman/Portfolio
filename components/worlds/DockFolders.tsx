"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Frame, RCurve, REllipse, RLine, RPoly, RRect } from "@/components/ink/Rough";
import { site } from "@/content/site";
import { noise, tone } from "@/lib/sound";
import { useDrag } from "@/lib/use-drag";
import "./dock-folders.css";

const Tile = ({ fill, seed, children }: { fill: string; seed: number; children: React.ReactNode }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <rect x="4" y="4" width="92" height="92" rx="24" fill={fill} />
    {children}
    <RRect x={4} y={4} w={92} h={92} r={24} seed={seed} sw={4.4} rough={1.2} />
  </svg>
);
const Photo = ({ src, seed }: { src: string; seed: number }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <clipPath id={`df-clip-${seed}`}><rect x="4" y="4" width="92" height="92" rx="24" /></clipPath>
    <image href={src} x="4" y="4" width="92" height="92" clipPath={`url(#df-clip-${seed})`} />
    <RRect x={4} y={4} w={92} h={92} r={24} seed={seed} sw={4.4} rough={1.2} />
  </svg>
);

type App = { id: string; name: string; href: string; icon: React.ReactNode };
const apps: App[] = [
  { id: "in-reserve", name: "In Reserve", href: "/projects/in-reserve", icon: <Photo src="/play/icons/in-reserve.webp" seed={2} /> },
  { id: "atlas", name: "Atlas", href: "/projects/atlas", icon: <Photo src="/play/icons/atlas.webp" seed={3} /> },
  { id: "supper", name: "Supper", href: "/projects/supper", icon: <Photo src="/play/icons/supper.webp" seed={4} /> },
  { id: "classmate", name: "Classmate", href: "/projects/classmate", icon: <Photo src="/img/projects/classmate-icon.png" seed={5} /> },
  {
    id: "photos", name: "Photos", href: "/photos",
    icon: (
      <Tile fill="var(--yellow-fill)" seed={6}>
        <g transform="rotate(-8 50 50)">
          <RRect x={22} y={18} w={56} h={64} r={3} fill="var(--paper)" fillStyle="solid" seed={7} sw={3} />
          <RRect x={28} y={24} w={44} h={41} fill="var(--blue-fill)" fillStyle="solid" seed={8} sw={2.4} />
          <circle cx="60" cy="35" r="5.5" fill="var(--red)" />
          <RPoly points={[[29, 64], [42, 43], [52, 56], [58, 49], [71, 64]]} fill="var(--green)" fillStyle="solid" seed={9} sw={2.4} />
        </g>
      </Tile>
    ),
  },
  {
    id: "resume", name: "Resume", href: site.resume,
    icon: (
      <Tile fill="var(--red-fill)" seed={10}>
        <RPoly points={[[26, 16], [62, 16], [76, 30], [76, 85], [26, 85]]} fill="var(--paper)" fillStyle="solid" seed={11} sw={3} />
        <circle cx="40" cy="32" r="7" fill="var(--ink)" />
        {[[34, 50, 67], [34, 60, 62], [34, 70, 67]].map(([a, y, b]) => <RLine key={y} x1={a} y1={y} x2={b} y2={y} seed={y} sw={3.4} rough={0.7} />)}
      </Tile>
    ),
  },
  {
    id: "github", name: "GitHub", href: site.github,
    icon: (
      <Tile fill="var(--ink)" seed={12}>
        <g transform="translate(19 19)" color="var(--paper)"><Icon name="github" size={62} /></g>
      </Tile>
    ),
  },
  {
    id: "linkedin", name: "LinkedIn", href: site.linkedin,
    icon: <Tile fill="var(--blue)" seed={13}><text x="50" y="71" textAnchor="middle" style={{ fontSize: 60, fontWeight: 800, fill: "var(--paper)", fontFamily: "var(--hand)" }}>in</text></Tile>,
  },
  {
    id: "mail", name: "Mail", href: `mailto:${site.email}`,
    icon: (
      <Tile fill="var(--blue-fill)" seed={14}>
        <RRect x={18} y={29} w={64} h={44} r={5} fill="var(--paper)" fillStyle="solid" seed={15} sw={3.4} />
        <RPoly open points={[[19, 32], [50, 56], [81, 32]]} seed={16} sw={3.4} />
      </Tile>
    ),
  },
];

const places: App[] = [
  { id: "home", name: "Home", href: "/", icon: <Tile fill="var(--yellow-fill)" seed={21}><RPoly points={[[27, 48], [73, 48], [72, 80], [28, 80]]} fill="var(--paper)" fillStyle="solid" seed={22} sw={3.4} /><RPoly points={[[18, 50], [50, 20], [82, 50]]} fill="var(--red)" fillStyle="solid" seed={23} sw={3.4} /><RRect x={43} y={58} w={14} h={22} fill="var(--ink)" fillStyle="solid" seed={24} sw={2} /></Tile> },
  { id: "work", name: "Work", href: "/work", icon: <Tile fill="var(--orange-fill)" seed={25}><RCurve points={[[38, 38], [39, 24], [61, 24], [62, 38]]} seed={26} sw={4} /><RRect x={17} y={37} w={66} h={42} r={6} fill="var(--hair)" fillStyle="solid" seed={27} sw={3.4} /><RLine x1={18} y1={56} x2={82} y2={56} seed={28} sw={3} /><RRect x={43} y={51} w={14} h={11} fill="var(--yellow-fill)" fillStyle="solid" seed={29} sw={2.6} /></Tile> },
  { id: "projects", name: "Projects", href: "/projects", icon: <Tile fill="var(--green-fill)" seed={30}><g transform="rotate(45 50 50)"><RRect x={40} y={16} w={20} h={48} fill="var(--orange)" fillStyle="solid" seed={31} sw={3.2} /><RPoly points={[[40, 64], [60, 64], [50, 86]]} fill="var(--skin)" fillStyle="solid" seed={32} sw={3.2} /><RRect x={40} y={10} w={20} h={9} fill="var(--red)" fillStyle="solid" seed={33} sw={3} /></g></Tile> },
  { id: "about", name: "About me", href: "/about", icon: <Tile fill="var(--violet-fill)" seed={34}><text x="50" y="70" textAnchor="middle" style={{ fontSize: 56, fontWeight: 800, fill: "#1e1e1e", fontFamily: "var(--hand)" }}>Hi</text></Tile> },
];

const TrashCan = ({ full }: { full: boolean }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    {full && <RPoly points={[[30, 26], [38, 10], [50, 18], [62, 8], [74, 26]]} fill="var(--yellow-fill)" fillStyle="solid" seed={41} sw={3.4} />}
    <RPoly points={[[16, 26], [84, 26], [75, 94], [25, 94]]} fill="var(--gray-fill)" fillStyle="solid" seed={42} sw={4} />
    {[[34, 38, 37, 84], [50, 38, 50, 84], [66, 38, 63, 84]].map(([a, b, c, d]) => <RLine key={a} x1={a} y1={b} x2={c} y2={d} seed={a} sw={3} />)}
    <RLine x1={11} y1={26} x2={89} y2={26} seed={43} sw={6} />
  </svg>
);

// The app opens with .spring(response: 0.38, dampingFraction: 0.8). This is the same spring.
const stiff = (2 * Math.PI / 0.38) ** 2, damp = 2 * 0.8 * Math.sqrt(stiff);
type Spring = { x: number; v: number; to: number };
const spring = (x: number): Spring => ({ x, v: 0, to: x });
function advance(s: Spring, dt: number) {
  s.v += (stiff * (s.to - s.x) - damp * s.v) * dt;
  s.x += s.v * dt;
  if (Math.abs(s.v) + Math.abs(s.to - s.x) > 0.002) return true;
  s.x = s.to;
  s.v = 0;
  return false;
}
const cell = (i: number) => [i % 3, Math.floor(i / 3)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function DockDesk({ wallpaper, children }: { wallpaper: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const [edit, setEdit] = useState(false);
  const [order, setOrder] = useState(apps.map((a) => a.id));
  const [name, setName] = useState("Will’s stuff");
  const [drag, setDrag] = useState("");
  const [news, setNews] = useState("");
  const folder = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const tile = useRef<HTMLButtonElement>(null);
  const dock = useRef<HTMLUListElement>(null);
  const sim = useRef({ frame: 0, open: spring(1), at: new Map(apps.map((a, i) => [a.id, { x: spring(cell(i)[0]), y: spring(cell(i)[1]) }])), sizes: Array(places.length + 2).fill(1).map(spring), held: "", from: { dx: 0, dy: 0, s: 0.16 } }).current;
  const live = useRef({ order, edit });
  live.current = { order, edit };
  const gone = apps.filter((a) => !order.includes(a.id));

  const draw = () => {
    for (const li of grid.current!.children as unknown as HTMLElement[]) {
      const p = sim.at.get(li.dataset.app!)!;
      li.style.transform = `translate(${p.x.x * 100}%, ${p.y.x * 100}%)`;
    }
    const o = sim.open.x, { dx, dy, s } = sim.from;
    glass.current!.style.transform = o === 1 ? "" : `translate(${dx * (1 - o)}px, ${dy * (1 - o)}px) scale(${s + (1 - s) * o})`;
    folder.current!.style.opacity = String(clamp(o * 5, 0, 1));
    (folder.current!.firstElementChild as HTMLElement).style.opacity = String(clamp(o * 2 - 1, 0, 1));
    [...dock.current!.children].forEach((li, i) => (li.firstElementChild as HTMLElement).style.setProperty("--m", String(sim.sizes[i].x)));
  };
  const run = () => {
    if (sim.frame) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - prev) / 1000) / 6;
      prev = now;
      let busy = false;
      const all = [sim.open, ...sim.sizes, ...[...sim.at].filter(([id]) => id !== sim.held).flatMap(([, p]) => [p.x, p.y])];
      for (const s of all) {
        if (calm) Object.assign(s, { x: s.to, v: 0 });
        else for (let i = 0; i < 6; i++) busy = advance(s, dt) || busy;
      }
      draw();
      sim.frame = busy ? requestAnimationFrame(step) : 0;
    };
    sim.frame = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(sim.frame), [sim]);

  const arrange = (next: string[]) => {
    next.forEach((id, i) => {
      const p = sim.at.get(id)!;
      [p.x.to, p.y.to] = cell(i);
    });
    live.current.order = next;
    setOrder(next);
    run();
  };
  const toggle = (to = !open) => {
    const t = tile.current!.getBoundingClientRect(), f = folder.current!.getBoundingClientRect(), g = glass.current!;
    const top = f.bottom - g.offsetHeight / 2;
    sim.from = { dx: t.x + t.width / 2 - (f.x + f.width / 2), dy: t.y + t.height / 2 - top, s: t.width / g.offsetWidth };
    sim.open.to = to ? 1 : 0;
    g.style.animation = "none";
    setOpen(to);
    if (!to) setEdit(false);
    run();
  };
  const move = (id: string, to: number) => {
    const next = order.filter((o) => o !== id);
    next.splice(clamp(to, 0, next.length), 0, id);
    arrange(next);
    setNews(`${apps.find((a) => a.id === id)!.name} is now number ${next.indexOf(id) + 1} of ${next.length}`);
  };
  const remove = (id: string) => {
    noise({ length: 0.22, gain: 0.07, from: 1400, type: "bandpass" });
    arrange(order.filter((o) => o !== id));
    setNews(`${apps.find((a) => a.id === id)!.name} went in the Trash`);
  };
  const restore = () => {
    tone([660, 880], { length: 0.12, gain: 0.04 });
    arrange([...order, ...gone.map((a) => a.id)]);
    setNews("It’s all back in the folder");
  };

  const magnify = (x: number | null) => {
    const list = dock.current!, r = list.getBoundingClientRect(), size = parseFloat(getComputedStyle(list).height) - 22, pitch = size + 11;
    sim.sizes.forEach((s, i) => {
      const center = r.x + r.width / 2 + (i - (sim.sizes.length - 1) / 2) * pitch;
      s.to = x === null ? 1 : 1 + 0.72 * Math.exp(-(((x - center) / 74) ** 2));
    });
    run();
  };
  const focusTile = (e: React.FocusEvent) => {
    if (!e.target.matches(":focus-visible")) return;
    const b = e.target.getBoundingClientRect();
    magnify(b.x + b.width / 2);
  };
  const keys = (e: React.KeyboardEvent, id: string) => {
    const i = order.indexOf(id), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
    if (step) {
      e.preventDefault();
      if (edit) move(id, i + step);
      else grid.current!.querySelector<HTMLElement>(`[data-app="${order[clamp(i + step, 0, order.length - 1)]}"] .df-app`)!.focus();
    } else if (edit && (e.key === "Backspace" || e.key === "Delete")) {
      const next = order[i + 1] ?? order[i - 1];
      remove(id);
      grid.current!.querySelector<HTMLElement>(`[data-app="${next}"] .df-app`)?.focus();
    }
  };

  return (
    <div className="df-mac">
      <div className="df-screen">
        <div className="df-view">
          <div className="df-wall" onClick={() => open && toggle(false)}>
            {wallpaper}
          </div>
          {children}

          <div className="df-folder" ref={folder} data-closed={!open || undefined} inert={!open} onKeyDown={(e) => e.key === "Escape" && (edit ? setEdit(false) : (toggle(false), tile.current!.focus()))}>
            <div className="df-folder__head">
              <input className="df-name" aria-label="Folder name" value={name} maxLength={18} spellCheck={false} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
              <button type="button" className="gr-btn gr-btn--secondary df-edit" aria-pressed={edit} onClick={() => setEdit(!edit)}>
                {edit ? "Done" : "Edit"}
              </button>
            </div>
            <div className="df-glass" ref={glass} data-edit={edit || undefined}>
              {shine}
              <ul ref={grid}>
                {apps.map((a, i) => (
                  <Cell
                    key={a.id}
                    app={a}
                    home={i}
                    edit={edit}
                    gone={!order.includes(a.id)}
                    dragging={drag === a.id}
                    onHold={() => setEdit(true)}
                    onKey={(e) => keys(e, a.id)}
                    onRemove={() => remove(a.id)}
                    live={live}
                    onGrab={() => {
                      const p = sim.at.get(a.id)!;
                      setDrag((sim.held = a.id));
                      return { x: p.x.x, y: p.y.x };
                    }}
                    onDrag={(x, y) => {
                      const p = sim.at.get(a.id)!, now = live.current.order;
                      p.x.x = x;
                      p.y.x = y;
                      const over = clamp(Math.round(clamp(y, 0, 2)) * 3 + Math.round(clamp(x, 0, 2)), 0, now.length - 1);
                      if (now.indexOf(a.id) !== over) {
                        const next = now.filter((o) => o !== a.id);
                        next.splice(over, 0, a.id);
                        arrange(next);
                      }
                      run();
                    }}
                    onDrop={(vx, vy) => {
                      const p = sim.at.get(a.id)!;
                      p.x.v = vx;
                      p.y.v = vy;
                      sim.held = "";
                      setDrag("");
                      run();
                    }}
                  />
                ))}
              </ul>
            </div>
          </div>
          <p className="df-hint note sticky">{edit ? "Drag them around or tap a minus. They’ll be fine." : "Press and hold an app. Or click the Dock folder."}</p>
          <p className="df-hint df-hint--phone note sticky">{edit ? "Drag them around or tap a minus. They’ll be fine." : "Press and hold an app. Or tap the Dock folder."}</p>

          <nav className="df-dock" aria-label="The Dock" onPointerMove={(e) => e.pointerType === "mouse" && magnify(e.clientX)} onPointerLeave={() => magnify(null)} onFocus={focusTile} onBlur={() => magnify(null)}>
            <ul ref={dock}>
              {places.map((p) => (
                <li key={p.id}>
                  <Link className="df-item" href={p.href}>
                    {p.icon}
                    <span className="df-tip">{p.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" className="df-item" ref={tile} aria-expanded={open} onClick={() => toggle()}>
                  <MiniFolder order={order} />
                  <span className="df-tip">{name || "Untitled folder"}</span>
                </button>
              </li>
              <li>
                <button type="button" className="df-item" onClick={gone.length ? restore : () => setNews("The Trash is empty")}>
                  <TrashCan full={gone.length > 0} />
                  <span className="df-tip">{gone.length ? `Put back ${gone.length}` : "Trash (empty)"}</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
      <p className="sr-only" role="status">{news}</p>
      {base}
    </div>
  );
}

type CellProps = { app: App; home: number; edit: boolean; gone: boolean; dragging: boolean; live: React.RefObject<{ edit: boolean }>; onHold: () => void; onKey: (e: React.KeyboardEvent) => void; onRemove: () => void; onGrab: () => { x: number; y: number }; onDrag: (x: number, y: number) => void; onDrop: (vx: number, vy: number) => void };

function Cell({ app, home, edit, gone, dragging, live, onHold, onKey, onRemove, onGrab, onDrag, onDrop }: CellProps) {
  const li = useRef<HTMLLIElement>(null);
  const hold = useRef(0);
  const from = useRef<{ x: number; y: number } | null>(null);
  // Once the icons jiggle, a finger moves them instead of scrolling the page.
  useEffect(() => {
    const el = li.current!, stop = (e: TouchEvent) => live.current.edit && e.cancelable && e.preventDefault();
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, [live]);
  const size = () => ({ w: li.current!.offsetWidth, h: li.current!.offsetHeight });
  const drag = useDrag({
    onStart: () => {
      from.current = null;
      clearTimeout(hold.current);
      hold.current = window.setTimeout(onHold, 480);
    },
    onMove: ({ dx, dy }) => {
      clearTimeout(hold.current);
      if (!live.current.edit) return;
      from.current ??= onGrab();
      onDrag(from.current.x + dx / size().w, from.current.y + dy / size().h);
    },
    onEnd: ({ vx, vy }) => {
      clearTimeout(hold.current);
      if (from.current) onDrop((vx * 1000) / size().w, (vy * 1000) / size().h);
      from.current = null;
    },
  });
  const inside = (
    <>
      <span className="df-icon">{app.icon}</span>
      <span>{app.name}</span>
    </>
  );
  const link = { className: "df-app", onKeyDown: onKey, onContextMenu: (e: React.MouseEvent) => (e.nativeEvent as PointerEvent).pointerType === "touch" && e.preventDefault(), onClick: (e: React.MouseEvent) => live.current.edit && e.preventDefault() };
  const [x, y] = cell(home);
  return (
    <li ref={li} data-app={app.id} data-drag={dragging || undefined} data-gone={gone || undefined} inert={gone} style={{ transform: `translate(${x * 100}%, ${y * 100}%)` }}>
      <span className="df-in" style={{ animationDelay: `${home * -61}ms` }}>
        {edit && <button type="button" className="df-minus" aria-label={`Remove ${app.name}`} onClick={onRemove} />}
        <span {...drag} style={{ display: "block" }}>
          {app.href.startsWith("/") && !app.href.endsWith(".pdf") ? <Link {...link} href={app.href}>{inside}</Link> : <a {...link} href={app.href}>{inside}</a>}
        </span>
      </span>
    </li>
  );
}

function MiniFolder({ order }: { order: string[] }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="24" fill="color-mix(in srgb, var(--paper) 55%, transparent)" />
      {order.map((id, i) => {
        const [x, y] = cell(i);
        return <rect key={id} x={17 + x * 24} y={17 + y * 24} width="18" height="18" rx="5" fill={mini[id]} stroke="var(--ink)" strokeWidth="1.6" />;
      })}
      <RRect x={4} y={4} w={92} h={92} r={24} seed={50} sw={4.4} rough={1.2} />
    </svg>
  );
}
const mini: Record<string, string> = { "in-reserve": "var(--ink)", atlas: "var(--green)", supper: "var(--blue)", classmate: "var(--orange)", photos: "var(--yellow-fill)", resume: "var(--red-fill)", github: "var(--ink)", linkedin: "var(--blue)", mail: "var(--blue-fill)" };

const shine = (
  <svg viewBox="0 0 384 396" preserveAspectRatio="none" aria-hidden="true">
    <RRect x={0} y={0} w={384} h={396} r={62} seed={3} sw={3.4} rough={1.5} />
    <RCurve points={[[20, 96], [24, 58], [58, 24], [104, 18]]} stroke="var(--paper)" seed={4} sw={6} />
    <RCurve points={[[364, 300], [360, 342], [326, 372], [286, 378]]} stroke="var(--paper)" seed={5} sw={5} />
  </svg>
);
const base = (
  <svg className="df-base" viewBox="0 0 1320 34" preserveAspectRatio="none" aria-hidden="true">
    <RPoly points={[[2, 2], [1318, 2], [1306, 20], [1250, 32], [70, 32], [14, 20]]} fill="var(--gray-fill)" fillStyle="solid" seed={4} sw={3} />
    <RPoly open points={[[580, 2], [590, 13], [730, 13], [740, 2]]} seed={5} sw={2.4} />
  </svg>
);
