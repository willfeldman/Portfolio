import { type Experience, experiences, type Project, projects } from "@/content/site";
import { Diagram, type Node } from "./Diagram";

const job = (slug: string) => experiences.find((e) => e.slug === slug)!;
const made = (slug: string) => projects.find((p) => p.slug === slug)!;
const fact = (p: Project, label: string) => p.facts!.find((f) => f.label === label)!.value;
const role = (e: Experience) => e.positions[0].title;
const settle = job("settle"), toast = job("toast"), blueport = job("blueport");
const lift = made("in-reserve"), atlas = made("atlas"), supper = made("supper"), dock = made("dock-folders");

const nodes: Node[] = [
  { id: "settle", href: "/work/settle", name: settle.company, kind: role(settle), color: "var(--blue)", note: `since ${settle.range.split(" – ")[0]}` },
  { id: "toast", href: "/work/toast", name: toast.company, kind: role(toast), color: "var(--orange)", note: `${toast.positions.length} roles in just over 3 years` },
  { id: "blueport", href: "/work/blueport", name: blueport.company.split(" ")[0], kind: role(blueport), color: "var(--violet)", note: `in ${blueport.range.slice(-4)}` },
  { id: "in-reserve", href: `/projects/${lift.slug}`, name: lift.title, kind: "Workout tracker", color: "var(--red)", note: `${fact(lift, "Exercises").split(",")[0]} exercises in 3D` },
  { id: "atlas", href: `/projects/${atlas.slug}`, name: atlas.title, kind: "Geography app", color: "var(--teal)", note: `${fact(atlas, "Countries")} countries` },
  { id: "supper", href: `/projects/${supper.slug}`, name: supper.title, kind: "Cooking companion", color: "var(--green)", note: "receipts in, recipes out" },
  { id: "dock-folders", href: `/projects/${dock.slug}`, name: dock.title, kind: "For the Mac Dock", color: "var(--yellow)", note: fact(dock, "Price").split(" (")[0].toLowerCase() },
];

export function BigPicture() {
  return (
    <section className="home__part" aria-labelledby="map-title">
      <h2 id="map-title" className="display-md">
        How it all connects
      </h2>
      <Diagram nodes={nodes} me="/about" badge="All three on the App Store" />
    </section>
  );
}
