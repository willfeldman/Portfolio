import { Architects_Daughter, Permanent_Marker, Shantell_Sans, Special_Elite } from "next/font/google";

// The site's handwriting. BNCE makes letters bounce off the line; INFM makes them looser.
const shantell = Shantell_Sans({ subsets: ["latin"], axes: ["BNCE", "INFM"], variable: "--font-hand", display: "swap" });

// Other pens, for single pages. Not preloaded, so a page only downloads the one it uses.
const drafting = Architects_Daughter({ subsets: ["latin"], weight: "400", variable: "--font-drafting", preload: false });
const marker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-marker", preload: false });
const typewriter = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--font-typewriter", preload: false });

export const fontVariables = [shantell, drafting, marker, typewriter].map((f) => f.variable).join(" ");
