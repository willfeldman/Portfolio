import type { Chapter } from "./types";
import { settle } from "./settle";
import { toast } from "./toast";
import { blueport } from "./blueport";
import { wasserstrom } from "./wasserstrom";
import { northeasternIts } from "./northeastern-its";
import { pausecircleplay } from "./pausecircleplay";
import { freelance } from "./freelance";
import { statapile } from "./statapile";
import { runflat } from "./runflat";
import { dockFolders } from "./dock-folders";
import { inReserve } from "./in-reserve";
import { atlas } from "./atlas";
import { supper } from "./supper";
import { classmate } from "./classmate";

// The longer stories, by job or project slug. Shown by components/Chapters.tsx and in the Markdown copies.
export const stories: Record<string, Chapter[]> = {
  settle,
  toast,
  blueport,
  wasserstrom,
  "northeastern-its": northeasternIts,
  pausecircleplay,
  freelance,
  statapile,
  runflat,
  "dock-folders": dockFolders,
  "in-reserve": inReserve,
  atlas,
  supper,
  classmate,
};
