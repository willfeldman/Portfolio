import { experiences, projects, site } from "@/content/site";

export type Source = { label: string; href: string; icon: string };
export type CannedAnswer = { question: string; chip: string; chunks: string[]; sources: Source[] };

const settle = experiences[0];
const me = "/icons/favicon.svg";

// Answers to the suggested questions are written ahead of time from the site's own data,
// so the first impression never spends AI credits. Only typed questions call the model.
export const cannedAnswers: CannedAnswer[] = [
  {
    question: "What is Will working on?",
    chip: "What’s Will working on?",
    chunks: [
      "Will Feldman is a co-founder of Settle, a software company that helps public sector sales teams find opportunities before an RFP goes public and win contracts. ",
      "Before that, Will worked at Toast, most recently as a Senior Product Manager.",
    ],
    sources: [
      { label: "usesettle.com", icon: settle.logo, href: settle.url! },
      { label: "willfeldman.com/work", icon: me, href: "/work" },
    ],
  },
  {
    question: "What has Will built?",
    chip: "What has Will built?",
    chunks: [
      "Will Feldman has three apps on the App Store: In Reserve for tracking workouts, Atlas for learning geography and Supper for cooking with what’s on hand. ",
      "He made Runflat for finding flatter runs and walks and open sourced its routing engine. ",
      "Will also built Dock Folders, which brings iPhone-style folders to the Mac Dock. ",
      `The site covers ${projects.length} projects going back to high school.`,
    ],
    sources: [
      { label: "willfeldman.com/projects", icon: me, href: "/projects" },
      { label: "App Store", icon: projects.find((p) => p.slug === "in-reserve")!.icon!, href: site.appStore },
    ],
  },
  {
    question: "How can I reach Will?",
    chip: "How do I reach Will?",
    chunks: [
      `Email Will Feldman at ${site.email}. `,
      "You can also find Will on LinkedIn at linkedin.com/in/feldmanwill and GitHub at github.com/willfeldman.",
    ],
    sources: [{ label: "willfeldman.com/contact", icon: me, href: "/contact" }],
  },
];

// When the model leaves out its [[sources: …]] line, pick pages from what the question and
// answer mention: a company or project by name, or the topic of a page.
export function guessSources(text: string): Source[] {
  const t = text.toLowerCase();
  const paths: string[] = [];
  for (const e of experiences) if (t.includes(e.company.split(":")[0].toLowerCase())) paths.push(`/work/${e.slug}`);
  for (const p of projects) if (t.includes(p.title.toLowerCase())) paths.push(p.page ? `/projects/${p.slug}` : "/projects");
  if (/college|university|northeastern|school|graduat|degree|award|club|organization/.test(t)) paths.push("/about");
  if (/email|contact|reach|linkedin|github/.test(t)) paths.push("/contact");
  if (/project|built|made|apps?\b/.test(t)) paths.push("/projects");
  if (/job|role|work|career|experience/.test(t)) paths.push("/work");
  return [...new Set(paths)].slice(0, 3).map((p) => sourceFor(p)!).filter(Boolean);
}

// Pages the model may cite, and how their chips look.
export function sourceFor(path: string): Source | null {
  const clean = path.trim().replace(/^https?:\/\/(www\.)?willfeldman\.com/, "").replace(/\.md$/, "") || "/";
  if (!clean.startsWith("/")) return null;
  const known = ["/", "/work", "/projects", "/about", "/contact", "/photos", "/privacy"];
  const ok =
    known.includes(clean) ||
    experiences.some((e) => clean === `/work/${e.slug}`) ||
    projects.some((p) => p.page && clean === p.href);
  if (!ok) return null;
  return { label: `willfeldman.com${clean === "/" ? "" : clean}`, href: clean, icon: me };
}
