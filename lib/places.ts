import { experiences, projects } from "@/content/site";

// Where each page sits on the big whiteboard, in screens from the middle (see PanNav).
export const places: Record<string, [number, number]> = {
  "/": [0, 0], "/work": [-1, 0], "/projects": [1, 0], "/about": [0, -1], "/photos": [1, -1], "/contact": [0, 1], "/privacy": [-1, 1],
  ...Object.fromEntries(experiences.map((e, i) => [`/work/${e.slug}`, [-2 - (i >> 2), (i % 4) - 1.5]])),
  ...Object.fromEntries(projects.filter((p) => p.page).map((p, i) => [`/projects/${p.slug}`, [2 + (i >> 2), (i % 4) - 1.5]])),
};
