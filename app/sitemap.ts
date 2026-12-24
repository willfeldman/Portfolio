import type { MetadataRoute } from "next";
import { photo, photoCount, projects, site } from "@/content/site";
import { pagePaths, privacyUpdated } from "@/lib/pages";

const images: Record<string, string[]> = {
  "/about": [site.portrait],
  "/photos": Array.from({ length: photoCount }, (_, i) => photo(photoCount - i)),
  ...Object.fromEntries(projects.filter((p) => p.page).map((p) => [`/projects/${p.slug}`, [p.image]])),
};

// lastModified only where the content itself carries a date; a guessed one teaches crawlers to ignore them all.
export default function sitemap(): MetadataRoute.Sitemap {
  return pagePaths.map((path) => ({
    url: `${site.url}${path === "/" ? "" : path}`,
    ...(path === "/privacy" && { lastModified: privacyUpdated }),
    ...(images[path] && { images: images[path].map((src) => `${site.url}${src}`) }),
  }));
}
