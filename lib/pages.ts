import type { Metadata } from "next";
import { privacyCopy } from "@/content/pages";
import { experiences, photoCount, projects, site } from "@/content/site";

export const work = (slug: string) => experiences.find((e) => e.slug === slug)!;
export const project = (slug: string) => projects.find((p) => p.slug === slug)!;

// Every page on the site, in reading order. The sitemap and llms-full.txt use it.
export const pagePaths = [
  "/",
  "/work",
  ...experiences.map((e) => `/work/${e.slug}`),
  "/projects",
  ...projects.filter((p) => p.page).map((p) => `/projects/${p.slug}`),
  "/about",
  "/photos",
  "/contact",
  "/privacy",
];

// "Nov. 1, 2026" → 2026-11-01
export const privacyUpdated = new Date(`${privacyCopy.updated} UTC`).toISOString().slice(0, 10);

// Titles and descriptions for search results and link previews. Descriptions run to about 150 characters.
const info: Record<string, { title: string; description: string }> = {
  "/": {
    title: `${site.name}, co-founder of Settle and app maker`,
    description: "Will Feldman is a co-founder of Settle and a former Senior Product Manager at Toast. Explore Will’s work, apps and photography.",
  },
  "/work": {
    title: "Work and experience",
    description: "Will Feldman’s work history, with dates for every role, from freelance web development in Columbus to co-founding Settle in San Francisco.",
  },
  "/work/settle": {
    title: "Co-Founder of Settle",
    description: "Will Feldman co-founded Settle, a software company that helps public sector sales teams spot opportunities before an RFP goes public.",
  },
  "/work/toast": {
    title: "Senior Product Manager at Toast",
    description: "Will Feldman went from Web Strategist to Senior Product Manager at Toast, leading Quote Builder and an eCommerce redesign that doubled conversion.",
  },
  "/work/blueport": {
    title: "Product Manager Co-op at Blueport Commerce",
    description: "At Blueport Commerce, Will Feldman led a four-person team that sped up search pages on eCommerce sites for large furniture retailers.",
  },
  "/work/wasserstrom": {
    title: "Project Intern at N. Wasserstrom & Sons",
    description: "At N. Wasserstrom & Sons, Will Feldman spent over 30 hours timing how equipment parts were made to improve estimates for custom orders.",
  },
  "/work/northeastern-its": {
    title: "Communications Specialist at Northeastern ITS",
    description: "Will Feldman helped Northeastern University switch from landlines to VoIP, installing hundreds of phones and filming 10 instructional videos.",
  },
  "/work/pausecircleplay": {
    title: "Founder of pausecircleplay",
    description: "Will Feldman started pausecircleplay in high school with $30 in screen printing supplies and sold $7,000 worth of handmade clothing.",
  },
  "/work/freelance": {
    title: "Freelance Software Engineer",
    description: "Will Feldman designed and coded websites for two local DJ companies and several smaller businesses as a freelance software engineer in Columbus, OH.",
  },
  "/work/statapile": {
    title: "AI Intern at StataPile",
    description: "As an AI intern at StataPile in Chicago, Will Feldman built spreadsheets to check the accuracy of AI models that analyze call center recordings.",
  },
  "/projects": {
    title: "Projects and apps",
    description: `Explore all ${projects.length} projects by Will Feldman, from a high school grade calculator to iPhone apps for tracking workouts, learning geography and cooking.`,
  },
  "/projects/runflat": {
    title: "Runflat, a flatter way to run or walk",
    description: "Compare distance, climbing and steepness with Runflat, Will Feldman’s iPhone and Apple Watch app. Try the open source route planner in your browser.",
  },
  "/projects/dock-folders": {
    title: "Dock Folders, iOS-style folders for the Mac Dock",
    description: "Dock Folders is a free, open source app by Will Feldman that adds iPhone-style folders to the Mac Dock, complete with jiggle mode.",
  },
  "/projects/in-reserve": {
    title: "In Reserve, a workout tracker for iPhone",
    description: "In Reserve is a free iPhone workout tracker by Will Feldman with a history of every lift and 588 interactive 3D exercises that work offline.",
  },
  "/projects/atlas": {
    title: "Atlas, a geography app for iPhone and iPad",
    description: "Atlas is a geography app by Will Feldman for iPhone and iPad. Learn the flags, capitals and map locations of 195 countries.",
  },
  "/projects/needledrop": {
    title: "Needledrop, a record player for Spotify",
    description: "Needledrop is an iPhone Duo app by Will Feldman that plays Spotify on a turntable. Drop the needle on a song or turn the record by hand.",
  },
  "/projects/supper": {
    title: "Supper, a cooking companion for iPhone",
    description: "Supper is an iPhone app by Will Feldman that scans grocery receipts into a pantry and suggests recipes based on what’s already in the kitchen.",
  },
  "/projects/classmate": {
    title: "Classmate, an iPhone app for college classes",
    description: "Classmate is an iPhone app Will Feldman built in college to track classes and assignments. It opens to the next class and what’s due soon.",
  },
  "/about": {
    title: "About",
    description: "Get to know Will Feldman through short questions and answers, with details on education at Northeastern University, organizations and awards.",
  },
  "/photos": {
    title: "Photos",
    description: `Browse ${photoCount} photos taken by Will Feldman, starting with the newest.`,
  },
  "/contact": {
    title: "Contact",
    description: `Email Will Feldman at ${site.email} or find Will on LinkedIn and GitHub.`,
  },
  "/privacy": {
    title: "Privacy",
    description: "Will Feldman’s privacy policy explains what willfeldman.com collects during visits and how the site handles questions and email.",
  },
};

const fallbackImage = { url: "/src/share.jpg", width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` };

export function pageInfo(path: string) {
  const p = projects.find((x) => x.page && path === `/projects/${x.slug}`);
  return { ...info[path], image: p && !p.portrait ? { url: p.image, alt: p.alt } : fallbackImage };
}

// Next.js replaces a parent's openGraph and twitter objects whole, image included, so every page
// gets the full set here.
export function pageMeta(path: string): Metadata {
  const { title, description, image } = pageInfo(path);
  const absolute = path === "/" ? title : `${title} — ${site.name}`;
  return {
    title: { absolute },
    description,
    alternates: { canonical: path, types: { "text/markdown": path === "/" ? "/index.md" : `${path}.md` } },
    openGraph: { type: "website", siteName: site.name, locale: "en_US", url: path, title: absolute, description, images: [image] },
    twitter: { card: "summary_large_image", title: absolute, description, images: [image] },
  };
}

export const workMeta = (slug: string) => pageMeta(`/work/${slug}`);
export const projectMeta = (slug: string) => pageMeta(`/projects/${slug}`);
