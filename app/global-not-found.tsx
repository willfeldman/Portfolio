import type { Metadata } from "next";
import SiteLayout, { metadata as siteMetadata } from "./(site)/layout";
import { Lost } from "@/components/indexes/Lost";
import { site } from "@/content/site";

export { viewport } from "./(site)/layout";

// The site has several root layouts, so an address no route claims gets its whole page from here.
export const metadata: Metadata = { ...siteMetadata, title: { absolute: `Page not found — ${site.name}` } };

export default function NotFound() {
  return (
    <SiteLayout>
      <Lost />
    </SiteLayout>
  );
}
