import type { Chapter } from "./types";

export const blueport: Chapter[] = [
  {
    title: "What counts as a fast page",
    text: [
      "I opened my Core Web Vitals presentation with a few user stories. The customer and the retailer both wanted the page to load quickly. The developer wanted to make sure it did.",
      "In 2022, Google’s Core Web Vitals covered three things. Largest Contentful Paint (LCP) measured when the main content finished loading. First Input Delay (FID) measured how long it took the page to respond to someone’s first interaction. Cumulative Layout Shift (CLS) measured how much things moved around unexpectedly.",
      "FID was hard to measure in tests, so we worked on Total Blocking Time (TBT). That told us how long scripts kept the browser busy and unable to respond.",
    ],
    figures: [
      {
        src: "/stories/blueport/main-content.webp",
        alt: "Three views of a product page as it loads. A bed photo is half loaded, then fully loaded with a green box over it. Smaller photos appear below it in the last view.",
        width: 768,
        height: 188,
        caption: "The green box marks the main content of the page.",
      },
    ],
  },
  {
    title: "The email popup set the score",
    text: [
      "On one retailer’s site, the email signup popup was driving the LCP score. We held off on loading it until the customer first interacted with the page.",
      "LCP dropped sharply. We made a similar change for a second retailer.",
    ],
    figures: [
      {
        src: "/stories/blueport/popup.webp",
        alt: "Email signup popup headed “Like being first?” with an email field, a “SIGN UP” button and a “No thanks, continue to site >” link above a white sofa.",
        width: 748,
        height: 748,
        caption: "We changed when the signup popup loaded.",
      },
    ],
  },
  {
    title: "Loading things when people needed them",
    text: [
      "Some parts of a page could wait until someone needed them. For others, we split up the work.",
    ],
    points: [
      "Menus had large images. We waited until someone opened a menu to load its images.",
      "We waited until someone scrolled to load the footer.",
      "On one retailer’s product page, the biggest contributor to TBT was the “Looks Great With” section at the bottom. Loading it once someone scrolled brought TBT down.",
      "On search pages, we split one search call into two and delayed one of them. That’s where the 54% drop in TBT on the page with 95 results came from.",
      "We split app.js into four files so they could load at the same time. That lowered TBT, too.",
    ],
    figures: [
      {
        src: "/stories/blueport/code-splitting.webp",
        alt: "Arrows point from one tall block labeled app.js to four smaller blocks labeled zone.js, main.js, vendor.js and runtime.js.",
        width: 1060,
        height: 1054,
        caption: "The four files could load in parallel.",
      },
      {
        src: "/stories/blueport/looks-great-with.webp",
        alt: "A dining chair, a striped rug and a floor lamp under the heading “Looks Great With.”",
        width: 1400,
        height: 449,
        caption: "This section accounted for more blocking time than anything else on the product page.",
      },
    ],
  },
  {
    title: "Testing specific features by hand",
    text: [
      "To test a feature, we ran a baseline test in WebPageTest, an open-source web performance tool. We deployed the change and ran the same test again. At the time, we ran the tests and read the results by hand.",
      "This was my first co-op and my first time working in product management. I learned to use Jira and Confluence, write tickets and document our work. I also learned how to plan sprints, groom the backlog and assign story points.",
      "I picked up some basic Angular from watching the developers work on tickets.",
    ],
  },
];
