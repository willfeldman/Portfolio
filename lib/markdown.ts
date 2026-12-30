import { faq } from "@/content/faq";
import { contactCopy, privacyCopy } from "@/content/pages";
import { awards, education, experiences, organizations, photoCount, projects, site, type Experience, type Project } from "@/content/site";
import { stories } from "@/content/stories";
import { pageInfo, pagePaths } from "./pages";

// Markdown twins of every page, served for Accept: text/markdown and at <path>.md.
// They carry the same facts as the HTML, from the same content files.

const url = (href: string) => (href.startsWith("/") ? `${site.url}${href === "/" ? "" : href}` : href);
const link = (label: string, href: string) => `[${label}](${url(href)})`;
const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
const doc = (...blocks: (string | false | null | undefined)[]) => blocks.filter(Boolean).join("\n\n");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

const voice = "Will writes in the first person, so “I” on these pages means Will Feldman.";
const stats = (e: Experience) => e.stats && list(e.stats.map((s) => `**${s.value}**: ${s.label}`));

function home() {
  const [settle, toast, ...earlier] = experiences;
  const apps = projects.filter((p) => p.app);
  const others = projects.filter((p) => p.page && !p.app);
  return doc(
    `# ${site.name}`,
    `> ${site.description}`,
    `${site.tagline} ${site.intro}`,
    `## Now: ${settle.positions[0].title} of ${settle.company}`,
    `${settle.range} · ${settle.location}. ${settle.summary}`,
    stats(settle),
    `More: ${link(`${settle.company} on this site`, `/work/${settle.slug}`)} · ${link("usesettle.com", settle.url!)}`,
    `## Before that: ${toast.positions[0].title} at ${toast.company}`,
    `${toast.range} · ${toast.location}. ${toast.summary}`,
    stats(toast),
    `More: ${link(`${toast.company} on this site`, `/work/${toast.slug}`)}`,
    `## Apps`,
    list(apps.map((p) => `**${link(p.title, `/projects/${p.slug}`)}** (${p.made}): ${p.description} Links: ${p.links!.map((l) => link(l.label, l.href)).join(", ")}.`)),
    `## More projects`,
    list([...others.map((p) => `${link(p.title, `/projects/${p.slug}`)} (${p.made}): ${p.description}`), link(`All ${projects.length} projects`, "/projects")]),
    `## Earlier work`,
    list(earlier.map((e) => `${link(e.company, `/work/${e.slug}`)}: ${e.positions[0].title}, ${e.range}`)),
    `## More pages`,
    list([
      `${link("About", "/about")}: education, organizations, awards, and answers to common questions`,
      `${link("Photos", "/photos")}: ${photoCount} photos`,
      `${link("Contact", "/contact")}: ${site.email}`,
    ]),
  );
}

const roles = (e: Experience, h: string) =>
  e.positions.map((p) => doc(`${h} ${p.title}`, [p.dates, p.location].filter(Boolean).join(" · "), p.summary, p.bullets.length > 0 && list(p.bullets)));

function longerStory(slug: string, brief: boolean) {
  const chapters = stories[slug] ?? [];
  return (
    chapters.length > 0 &&
    doc(
      `## The longer story`,
      ...chapters.map((c) =>
        brief
          ? doc(`### ${c.title}`, c.text[0])
          : doc(
              `### ${c.title}`,
              ...c.text,
              c.points && list(c.points),
              ...(c.figures ?? []).map((f) => `![${f.alt}](${url(f.src)})${f.caption ? `\n\n${f.caption}` : ""}`),
            ),
      ),
    )
  );
}

function workIndex(brief: boolean) {
  return doc(
    `# Experience`,
    `> Product, technology, and the people who bring them together. Roles and dates for ${site.name}, newest first.`,
    link("Resume (PDF)", site.resume),
    ...experiences.map((e) =>
      doc(`## ${e.company}`, `${e.range} · ${e.location}`, e.summary, ...(brief ? [list(e.positions.map((p) => `${p.title}, ${p.dates}`))] : roles(e, "###")), `More: ${url(`/work/${e.slug}`)}`),
    ),
  );
}

function workDetail(e: Experience, brief: boolean) {
  const links = [e.url && link("Website", e.url), e.linkedin && link("LinkedIn", e.linkedin)].filter(Boolean) as string[];
  return doc(
    `# ${e.company}`,
    `> ${e.summary}`,
    `${site.name}, ${e.positions[0].title} · ${e.range} · ${e.location}`,
    e.stats && `## Highlights`,
    stats(e),
    `## What I worked on`,
    ...e.writeup,
    e.receipt && `## The receipt: what shipped`,
    e.receipt && list(e.receipt.map((r) => `**${r.item}**, ${r.price}: ${r.note}`)),
    `## Roles`,
    ...roles(e, "###"),
    longerStory(e.slug, brief),
    e.press && `## In the news`,
    e.press && list([`${link(e.press.title, e.press.href)}, ${e.press.outlet}, ${e.press.date}`]),
    e.documents && `## Documents`,
    e.documents && list(e.documents.map((d) => link(d.title, d.href))),
    links.length > 0 && `## Links`,
    links.length > 0 && list(links),
    `Back to ${link("all experience", "/work")}.`,
  );
}

function projectFacts(p: Project) {
  const facts = [`Made: ${p.made}${p.preGpt ? " (pre-ChatGPT)" : ""}`, ...(p.facts ?? []).map((f) => `${f.label}: ${f.value}`)];
  if (p.app?.free && !p.facts?.some((f) => f.label === "Price")) facts.push("Price: Free to download");
  if (p.app) facts.push(`Released: ${day(p.app.released)}`);
  return list([...facts, `Tags: ${p.tags.join(", ")}`]);
}

function projectLinks(p: Project) {
  const links = (p.links ?? []).map((l) => link(l.label, l.href));
  if (p.page) links.unshift(link(`${p.title} on this site`, `/projects/${p.slug}`));
  else if (p.href) links.push(link(new URL(p.href).hostname.replace("www.", ""), p.href));
  return links.length ? `Links: ${links.join(", ")}` : "This project is retired, so there’s nothing left to open.";
}

function projectsIndex() {
  return doc(
    `# Projects`,
    `> Experiments, side projects, and things built to be useful. ${projects.length} projects by ${site.name}, newest first. “Pre-ChatGPT” marks work made before ChatGPT launched on Nov. 30, 2022.`,
    ...projects.map((p) => doc(`## ${p.title}`, p.description, projectFacts(p), ...(p.page ? [] : (p.writeup ?? [])), projectLinks(p))),
  );
}

function projectDetail(p: Project, brief: boolean) {
  return doc(
    `# ${p.title}`,
    `> ${p.description}`,
    `Made by ${site.name}.`,
    projectFacts(p),
    `## About the project`,
    ...(p.writeup ?? []),
    longerStory(p.slug, brief),
    p.links && `## Links`,
    p.links && list(p.links.map((l) => link(l.label, l.href))),
    `Back to ${link("all projects", "/projects")}.`,
  );
}

function about() {
  return doc(
    `# ${site.name}`,
    `> ${site.intro}`,
    list([`Building: ${experiences[0].company}`, `Background: Computer science and business`, `Also into: Photography and making things`, `Based in: ${site.location}`]),
    `## Questions and answers`,
    ...faq.map((f) => doc(`### ${f.q}`, f.a)),
    `## Education`,
    list(education.map((e) => `**${e.school}**: ${e.degree}, ${e.years}. ${e.honors.join(", ")}.`)),
    `## Organizations`,
    ...organizations.map((o) => doc(`### ${o.name}`, `${o.years}. ${o.summary}`, list(o.roles.map((r) => `${r.title}, ${r.years}`)))),
    `## Awards and recognition`,
    list(awards.map((a) => `**${a.name}**, ${a.issuer}, ${a.date}: ${a.detail}.`)),
    `## Photos`,
    `${photoCount} of Will’s photos are at ${url("/photos")}.`,
  );
}

const contact = () => doc(`# Contact`, `> ${contactCopy.lede}`, ...contactCopy.body, `## Ways to reach Will`, list(contactCopy.links.map((l) => `${l.label}: ${link(l.label === "Resume" ? "PDF" : l.value, l.href)}`)));

const privacy = () =>
  doc(`# Privacy`, `> ${privacyCopy.lede}`, `Updated ${privacyCopy.updated}`, ...privacyCopy.sections.map((s) => doc(`## ${s.title}`, ...s.body)));

const photos = () =>
  doc(`# Photos`, `> ${photoCount} photos taken by ${site.name}.`, `The images are at ${url("/src/ig/1.webp")} through ${url(`/src/ig/${photoCount}.webp`)}. The highest number is the newest.`);

const pages: Record<string, (brief: boolean) => string> = { "/": home, "/work": workIndex, "/projects": projectsIndex, "/about": about, "/contact": contact, "/privacy": privacy, "/photos": photos };

// brief keeps the Ask prompt short: one paragraph per story chapter, and role details only on their own pages.
export function markdownFor(path: string, brief = false): string | null {
  const p = ("/" + path).replace(/\/+/g, "/").replace(/\/$/, "") || "/";
  if (Object.hasOwn(pages, p)) return pages[p](brief);
  const e = experiences.find((x) => p === `/work/${x.slug}`);
  if (e) return workDetail(e, brief);
  const made = projects.find((x) => x.page && p === `/projects/${x.slug}`);
  return made ? projectDetail(made, brief) : null;
}

export const notFoundMarkdown = doc(
  `# Page not found`,
  `There is no page at this address on ${site.url}. These are the main pages:`,
  list([link("Home", "/"), link("Work", "/work"), link("Projects", "/projects"), link("About", "/about"), link("Photos", "/photos"), link("Contact", "/contact"), link("llms.txt", "/llms.txt")]),
);

// A Markdown copy names its page as the canonical address, so search engines don't index both.
export function markdownHeaders(path: string, found: boolean) {
  const headers = { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" };
  return found ? { ...headers, Link: `<${url(`/${path}`.replace(/^\/+/, "/"))}>; rel="canonical"` } : headers;
}

export function llmsTxt() {
  const entry = (path: string, label: string, note?: string) => `${link(label, path)}: ${note ?? pageInfo(path).description}`;
  return doc(
    `# ${site.name}`,
    "> Will Feldman is a co-founder of Settle, a software company that helps public sector sales teams find opportunities before an RFP is public, decide which to pursue and win contracts. Will was previously a Senior Product Manager at Toast and is based in San Francisco, CA. Runflat, In Reserve, Atlas and Supper are all available on the App Store.",
    "willfeldman.com is the first-party source for Will Feldman’s roles and dates, apps and projects, education and contact details. Will writes in the first person, so “I” on these pages means Will Feldman. Every page is available as Markdown. Send the header Accept: text/markdown or add .md to the page’s path. The whole site is in one file at https://willfeldman.com/llms-full.txt.",
    `## Work`,
    list([entry("/work", "Work", "Every role, with dates and results"), ...experiences.map((e) => entry(`/work/${e.slug}`, e.company, `${e.positions[0].title}, ${e.range}. ${e.summary}`))]),
    `## Projects`,
    list([
      entry("/projects", "Projects", `All ${projects.length} projects, dated, with links`),
      ...projects.filter((p) => p.page).map((p) => entry(`/projects/${p.slug}`, p.title, `${p.description} (${p.made})`)),
    ]),
    `## About`,
    list([
      entry("/", "Home", "Current work, headline numbers and apps"),
      entry("/about", "About", "Answers to common questions, education, organizations and awards"),
      entry("/photos", "Photos"),
      entry("/contact", "Contact"),
      entry("/privacy", "Privacy"),
    ]),
    `## Contact`,
    list([`${link("Email", `mailto:${site.email}`)}: ${site.email}`, link("LinkedIn", site.linkedin), link("GitHub", site.github), link("App Store", site.appStore), link("Resume (PDF)", site.resume)]),
  );
}

export function llmsFull(brief = false) {
  const pages = pagePaths.filter((p) => !brief || p !== "/").map((p) => `<!-- ${url(p)} -->\n\n${markdownFor(p, brief)}`);
  return [`# Every page of willfeldman.com\n\n${voice}`, ...pages].join("\n\n---\n\n");
}
