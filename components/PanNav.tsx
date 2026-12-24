"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Points the page transition (motion in board.css) from the old page's spot to the new one's.
export function PanNav({ places }: { places: Record<string, [number, number]> }) {
  const pathname = usePathname() ?? "/";
  const current = useRef(pathname);
  useEffect(() => {
    current.current = pathname;
  }, [pathname]);
  useEffect(() => {
    const aim = (to: string) => {
      const [x1, y1] = places[current.current] ?? [0, 2], [x2, y2] = places[to] ?? [0, 2];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      document.documentElement.style.setProperty("--pan-x", String((x2 - x1) / len));
      document.documentElement.style.setProperty("--pan-y", String((y2 - y1) / len));
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.origin === location.origin) aim(a.pathname);
    };
    const onPop = () => aim(location.pathname);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop, true);
    };
  }, [places]);
  return null;
}
