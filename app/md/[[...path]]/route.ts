import { markdownFor, markdownHeaders, notFoundMarkdown } from "@/lib/markdown";

// Markdown twins of every page. Reached at /<path>.md, or at /<path> with Accept: text/markdown
// (see proxy.ts).
export const dynamic = "force-static";

export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const path = ((await params).path ?? []).join("/");
  const md = markdownFor(path);
  return new Response((md ?? notFoundMarkdown) + "\n", { status: md ? 200 : 404, headers: markdownHeaders(path, !!md) });
}
