import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// AI assistants and search crawlers, welcomed by name. A crawler with its own group ignores the
// "*" group, so both get the same rules.
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Amazonbot",
  "meta-externalagent",
  "MistralAI-User",
  "DuckAssistBot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const rules = { allow: "/", disallow: "/api/" };
  return {
    rules: [
      { userAgent: "*", ...rules },
      { userAgent: aiCrawlers, ...rules },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
