import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Board } from "@/components/Board";
import { PanNav } from "@/components/PanNav";
import { InkFilters } from "@/components/ink/InkFilters";
import { JsonLd, personLd } from "@/lib/structured-data";
import { site } from "@/content/site";
import { places } from "@/lib/places";
import { fontVariables } from "../fonts";
import "../styles/tokens.css";
import "../styles/graphite.css";
import "../styles/motion.css";
import "../styles/site.css";
import "../styles/board.css";
import "../styles/worlds.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Product and builder`, template: `%s — ${site.name}` },
  description: site.description,
  icons: {
    icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }, { url: "/icons/favicon-32x32.png", sizes: "32x32" }],
    apple: "/icons/apple-touch-icon.png",
  },
  manifest: "/icons/site.webmanifest",
  other: { "is-agentic-site-type": "content" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#161718" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        {children}
        <Footer />
        <Board />
        <PanNav places={places} />
        <InkFilters />
        <JsonLd data={personLd()} />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
