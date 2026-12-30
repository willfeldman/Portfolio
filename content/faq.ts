import { projects, site } from "@/content/site";

// Questions people and AI assistants ask about Will. The About page, its Markdown copy, the
// FAQPage structured data and the Ask prompt all read this list. Check it when site.ts changes.
export const faq: { q: string; a: string }[] = [
  {
    q: "Who is Will Feldman?",
    a: "Will Feldman is a co-founder of Settle and was previously a Senior Product Manager at Toast. Runflat, In Reserve, Atlas and Supper are all available on the App Store.",
  },
  {
    q: "What is Settle?",
    a: "Settle is a software company that helps public sector sales teams find opportunities before an RFP is public, decide which to pursue and win contracts. Will Feldman is a co-founder. The company’s website is usesettle.com.",
  },
  {
    q: "What did Will Feldman do at Toast?",
    a: "Will Feldman joined Toast as a Web Strategist in January 2023 and left as a Senior Product Manager in May 2026. Will took Quote Builder from pilot to full rollout and launched an eCommerce redesign that doubled purchase conversion.",
  },
  {
    q: "What apps has Will Feldman made?",
    a: `Will Feldman has four apps on the App Store. Runflat finds flatter runs and walks, In Reserve tracks workouts, Atlas teaches geography and Supper helps you cook with groceries already on hand. Will also built Dock Folders for the Mac, available on GitHub. The site lists ${projects.length} projects in all.`,
  },
  {
    q: "What is In Reserve?",
    a: "In Reserve is an iPhone workout tracker by Will Feldman that remembers past lifts and shows 588 exercises in 3D, even offline. It’s free with an optional Plus plan. No account is needed.",
  },
  {
    q: "Where did Will Feldman study?",
    a: "Will Feldman studied at Northeastern University from 2020 to 2024 and earned a BS in Computer Science and Business Administration, graduating summa cum laude as part of the Honors Program. Will attended Bexley High School from 2016 to 2020 and graduated summa cum laude with a High School Diploma with Honors.",
  },
  {
    q: "Where is Will Feldman based?",
    a: "Will Feldman is based in San Francisco, CA.",
  },
  {
    q: "How do I get in touch with Will Feldman?",
    a: `Email Will Feldman at ${site.email}. Will is also on LinkedIn at linkedin.com/in/feldmanwill and GitHub at github.com/willfeldman.`,
  },
];
