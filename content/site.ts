// Everything the site says about Will lives here. Pages, the Markdown twins, llms.txt and the
// Ask about Will prompt all read from this file, so a fact changes in one place.

export const site = {
  name: "Will Feldman",
  url: "https://willfeldman.com",
  email: "will@willfeldman.com",
  github: "https://github.com/willfeldman",
  linkedin: "https://www.linkedin.com/in/feldmanwill/",
  resume: "/will-feldman-resume.pdf",
  appStore: "https://apps.apple.com/us/developer/will-feldman/id1467432627",
  tagline: "A product person and builder at heart.",
  intro:
    "I co-founded Settle to help sales teams win public sector deals. I also build apps on the side, and four are on the App Store.",
  description:
    "Will Feldman co-founded Settle and was a Senior Product Manager at Toast. Will built Runflat, In Reserve, Atlas and Supper, all on the App Store.",
  location: "San Francisco, CA",
  portrait: "/src/profile.jpg",
};

export type Position = {
  title: string;
  dates: string;
  location?: string;
  summary?: string;
  bullets: string[];
};

export type Stat = { value: string; label: string };

export type Experience = {
  slug: string;
  company: string;
  range: string;
  location: string;
  logo: string;
  url?: string;
  linkedin?: string;
  summary: string;
  positions: Position[];
  stats?: Stat[];
  writeup: string[];
  documents?: { title: string; href: string }[];
  press?: { outlet: string; date: string; title: string; quote: string; href: string };
  receipt?: { item: string; price: string; note: string }[];
};

// Newest first. Titles and dates follow Will's LinkedIn profile.
export const experiences: Experience[] = [
  {
    slug: "settle",
    company: "Settle",
    range: "Oct. 2024 – Present",
    location: "San Francisco, CA",
    logo: "/src/settle_logo.png",
    url: "https://www.usesettle.com",
    linkedin: "https://www.linkedin.com/company/usesettle/",
    summary: "Settle helps public sector sales teams spot deals before the RFP goes public, choose which ones to pursue and win them.",
    positions: [
      {
        title: "Co-Founder",
        dates: "Oct. 2024 – Present",
        bullets: [
          "Shipped the full platform, from early buying signals and RFP search to projects where AI drafts responses from a searchable knowledge library.",
          "Signed several enterprise clients in the first year as one of four founders.",
          "Talked with hundreds of sales and procurement professionals at conferences and in customer meetings to decide what to build.",
        ],
      },
    ],
    stats: [
      { value: "$5.4B", label: "Contract value pursued through Settle" },
      { value: "2,000+", label: "Teams have used Settle" },
      { value: "$5M+", label: "In contracts one customer, Crafty, won using Settle" },
      { value: "3x", label: "Crafty’s RFP capacity, with submission time down 80%" },
    ],
    writeup: [
      "Long before a public sector RFP goes out, boards discuss what they need in public. Budget approvals and upcoming contract renewals are public, too. Most sales teams first hear about the deal when the RFP goes live. The median time to respond is 22 days.",
      "Settle spots those signals and scores each one based on what the team sells. It suggests next steps while the team still has time to shape the deal. Once the RFP comes out, Settle uses the team’s own answers to draft a response. People review everything before it goes out.",
      "Settle began as a class project at Northeastern. I’m a co-founder and lead product strategy, design and growth. To figure out what to build next, I’ve talked with hundreds of people who sell to or buy for the public sector at conferences and in customer meetings.",
    ],
  },
  {
    slug: "toast",
    company: "Toast",
    range: "Jan. 2023 – May 2026",
    location: "Boston, MA and San Francisco, CA",
    logo: "/src/toast_logo.jpeg",
    url: "https://pos.toasttab.com",
    linkedin: "https://www.linkedin.com/company/toast-inc/",
    summary: "Rose from Web Strategist to Senior Product Manager in just over three years, building the tools behind Toast’s online sales.",
    positions: [
      {
        title: "Senior Product Manager",
        dates: "Apr. 2026 – May 2026",
        location: "San Francisco, CA",
        bullets: [],
      },
      {
        title: "Product Manager",
        dates: "Apr. 2025 – Apr. 2026",
        location: "Boston, MA",
        summary: "Drove the strategy and execution of internal sales tools and digital signing experiences at scale.",
        bullets: [
          "Oversaw internal tooling and digital signing experiences, including Cart Builder, an internal upsell tool that has processed over 10k deals and driven $2.7M ARR.",
          "Led Quote Builder from pilot through full rollout. It shortened the sales cycle for over 1k new business deals and was projected to generate $27M in ARR and save sales reps 7,000+ hours a month.",
        ],
      },
      {
        title: "Associate Product Manager",
        dates: "June 2023 – Apr. 2025",
        location: "Boston, MA",
        summary: "Led the eCommerce prospect flow to ensure a seamless online purchasing experience.",
        bullets: [
          "Won Toast’s company hackathon out of 64 teams with an AI version of Quote Builder that cut the time to generate a quote by over 70%.",
          "Redesigned and launched the eCommerce experience, doubling purchase conversion and setting a new monthly record for deals.",
          "Improved unit economics through a new checkout, sales automation, and add-on terminals and SaaS charges ($120,000 in ARR growth). Contributed to 4.7x ARR growth and nearly 5x more live locations.",
          "Managed the pilot and discovery of Quote Builder, aimed at automating quote creation for thousands of sales reps.",
        ],
      },
      {
        title: "Web Strategist",
        dates: "Jan. 2023 – June 2023",
        location: "Boston, MA",
        summary: "Helped scope, plan, and deliver web projects to increase eCommerce sales and go-lives.",
        bullets: [
          "Sped up the response time of 600 order modifications by nearly 70%.",
          "Implemented automation initiatives that saved approximately 40 employee hours weekly.",
        ],
      },
    ],
    stats: [
      { value: "$27M", label: "Projected ARR from Quote Builder" },
      { value: "4.7x", label: "ARR growth I contributed to" },
      { value: "1st", label: "Among 64 teams at Toast’s company hackathon" },
      { value: "2x", label: "Purchase conversion after the eCommerce redesign" },
    ],
    // The tab on the Toast page. Each line is one thing that shipped.
    receipt: [
      { item: "Quote Builder", price: "$27M ARR", note: "Projected. I led the pilot and full rollout. Used for 1k+ new deals. Projected to save sales reps 7,000+ hours a month." },
      { item: "Hackathon", price: "1st of 64", note: "Won with an AI version of Quote Builder that made building a quote take over 70% less time." },
      { item: "Cart Builder", price: "$2.7M ARR", note: "Processed over 10k deals as an internal tool for upsells." },
      { item: "eCommerce redesign", price: "2x", note: "Doubled purchase conversion and set a monthly record for deals." },
      { item: "Unit economics", price: "4.7x ARR", note: "Contributed to 4.7x ARR growth and nearly 5x more live locations." },
      { item: "Deal claiming form", price: "38 hrs/wk", note: "Replaced multiple spreadsheets with one form, saving each rep 30 minutes a day." },
      { item: "Customer chatbot", price: "+8%", note: "Answered 45 common questions and helped more customers complete their contract tasks." },
    ],
    writeup: [
      "I started at Toast as a Web Strategist. Just over three years later, I left as a Senior Product Manager. I spent most of that time building tools that helped reps put together quotes, sell add-ons, and sign up restaurants faster.",
      "My biggest project was Quote Builder. I led it from the first pilot through full rollout. It was projected to generate $27M in ARR and save sales reps more than 7,000 hours a month. An AI version cut the time to build a quote by over 70% and took first place among 64 teams at our company hackathon.",
      "Purchase conversion doubled with the eCommerce redesign I launched. That work, along with add-on terminals, SaaS charges, and sales automation, contributed to 4.7x ARR growth and nearly 5x more live locations.",
      "As deal volume grew, the team couldn’t keep up by tracking deals manually. I led the effort to automate reporting with Salesforce, Google Apps Script, JavaScript, and Zapier. The new system reduced errors and kept pace as volume grew.",
      "One of my smaller projects saved the Online Sales Team almost 38 hours a week. I replaced the spreadsheets reps used to claim deals with a single form. I also built a customer chatbot that answered 45 common questions and increased contract task completion by 8%.",
    ],
  },
  {
    slug: "blueport",
    company: "Blueport Commerce",
    range: "Jan. 2022 – July 2022",
    location: "Boston, MA",
    logo: "/src/blueport_logo.jpeg",
    url: "https://www.blueport.com",
    linkedin: "https://www.linkedin.com/company/blueport-commerce/",
    summary: "Product management co-op for an eCommerce platform serving large furniture retailers.",
    positions: [
      {
        title: "Product Manager Co-op",
        dates: "Jan. 2022 – July 2022",
        bullets: [
          "Led a 4-person web performance scrum team that cut Total Blocking Time 54% on large search pages (7.1s to 3.3s).",
          "Directed a $60,000 purchasing decision for software that speeds up building internal tools.",
        ],
      },
    ],
    writeup: [
      "Blueport Commerce builds eCommerce platforms for large furniture retailers, where online orders are high value and the experience has to work across every channel.",
      "I explored and recommended headless content management systems with drag-and-drop page building, so clients without technical expertise could build custom pages from Angular components. I also focused on internal tooling, such as a tool for editing menu nodes in Hub, our custom-built client system. That project ended with a purchase of Retool to speed up our development processes.",
      "I conducted Core Web Vitals tests on our clients’ product display and listing pages, analyzing scripts to identify and address performance issues, and helped decide on an automated testing service for continuous speed monitoring.",
      "I managed a 4-person scrum team that cut Total Blocking Time on search pages with lots of results. We split one search call into two and delayed the second. On a page with 95 results, TBT fell 54%, from 7.118s to 3.256s.",
      "I continued at Blueport as an Associate Product Manager the summer following the co-op.",
    ],
    documents: [
      { title: "Core Web Vitals project", href: "/src/documents/core-web-vitals.pdf" },
      { title: "Co-op final presentation", href: "/src/documents/coop-final-presentation.pdf" },
    ],
  },
  {
    slug: "wasserstrom",
    company: "N. Wasserstrom & Sons",
    range: "June 2021 – Aug. 2021",
    location: "Columbus, OH",
    logo: "/src/wasserstrom_logo.png",
    url: "https://www.wasserstrom.com/restaurant-supplies-equipment/n-wasserstrom-and-sons",
    linkedin: "https://www.linkedin.com/company/n-wasserstrom-sons/",
    summary: "Project intern at a food service equipment engineering and manufacturing company.",
    positions: [
      {
        title: "Project Intern",
        dates: "June 2021 – Aug. 2021",
        bullets: [
          "Improved estimate accuracy in the ERP system by conducting over 30 hours of manufacturing time studies.",
          "Coordinated the distribution of 3,000+ drawings from the engineering team to the manufacturing team.",
        ],
      },
    ],
    writeup: [
      "Wasserstrom engineers and manufactures food service equipment for clients from the largest national restaurant chains to independent restaurants, and pricing custom orders accurately is a constant challenge.",
      "My primary contribution was improving the Enterprise Resource Planning (ERP) system that generates quotes for custom orders. I spent more than 30 hours measuring the time required to construct specific parts of equipment, then organized and analyzed the observations into insights used in future project quoting.",
      "I also acted as a bridge between the engineering and manufacturing teams, ensuring both teams on site had the drawings and resources they needed to start designing and building parts.",
    ],
  },
  {
    slug: "northeastern-its",
    company: "Northeastern University ITS",
    range: "Jan. 2021 – May 2021",
    location: "Boston, MA",
    logo: "/src/its_logo.jpeg",
    url: "https://its.northeastern.edu",
    linkedin: "https://www.linkedin.com/company/northeastern-university-information-technology-services/",
    summary: "Part-time role during classes, moving the campus from landlines to VoIP.",
    positions: [
      {
        title: "Unified Communications & Technology Specialist",
        dates: "Jan. 2021 – May 2021",
        bullets: [
          "Installed and configured hundreds of touchscreen VoIP phones with integrated video conferencing across campus.",
          "Produced 10 instructional videos to guide university staff in operating new communication equipment.",
        ],
      },
    ],
    writeup: [
      "I worked part-time in Northeastern’s Information Technology Services department, while in classes, during the campus-wide transition from landlines to Voice over IP.",
      "I installed hundreds of Microsoft Teams-enabled VoIP phones across offices, classrooms, and labs, removed outdated landlines and their wiring, and produced and filmed 10 instructional guides to help the university community adopt the new system.",
      "I was mentored by a veteran telecommunications expert who had worked at Verizon for almost 30 years, and gained insight into corporate transformations and the evolution of telecommunications.",
    ],
  },
  {
    slug: "pausecircleplay",
    company: "pausecircleplay",
    range: "Aug. 2019 – Aug. 2020",
    location: "Columbus, OH",
    logo: "/src/pcp_logo.jpeg",
    linkedin: "https://www.linkedin.com/company/pausecircleplay/",
    summary: "A lifestyle and streetwear clothing brand Will started in high school.",
    press: {
      outlet: "10TV",
      date: "Oct. 17, 2019",
      title: "Central Ohio high school student starts business as way to spread message",
      quote: "I want people to know what they’re buying.",
      href: "https://www.10tv.com/article/news/local/central-ohio-high-school-student-starts-business-way-spread-message-2019-oct/530-6502c3a3-bc81-4857-bc32-58332a9191ae",
    },
    positions: [
      {
        title: "Founder",
        dates: "Aug. 2019 – Aug. 2020",
        bullets: [
          "Launched and led a clothing brand that sold $7,000 worth of hand-made merchandise.",
          "Directed related business, web development, graphic design, marketing, and social media sectors.",
        ],
      },
    ],
    writeup: [
      "pausecircleplay began with a $30 investment in screen printing materials, and I taught myself the process from videos online. The name was the philosophy: pause to take a deep breath, circle to reflect, and play to live your best life.",
      "Friends helped with the first photo shoots, and the brand spread through my high school by word of mouth. I reinvested the profits in a vinyl cutting machine to add sweatshirts and crewnecks, and handled the screen printing, website, and photography myself.",
      "A feature on a nightly special from Columbus’ local news station, 10TV, brought orders from across the country, and sales reached $7,000. 10% of all proceeds were donated to charities. When I left for college, I made the tough decision to end the brand rather than give up making each piece by hand.",
    ],
  },
  {
    slug: "freelance",
    company: "Freelance",
    range: "Apr. 2017 – Aug. 2020",
    location: "Columbus, OH",
    logo: "/src/matt_ryan_logo.jpeg",
    url: "https://mattryandj.com",
    summary: "Websites for Columbus businesses, starting in middle school.",
    positions: [
      {
        title: "Freelance Software Engineer",
        dates: "Apr. 2017 – Aug. 2020",
        bullets: [
          "Designed and programmed websites for two local DJ companies, Matt Ryan Mobile DJ Entertainment and AUDiO-PRO Mobile DJ Entertainment, as well as several smaller companies.",
          "Communicated and met frequently with clients to display progress and make adjustments.",
        ],
      },
    ],
    writeup: [
      "I taught myself to code in middle school from YouTube videos, online tutorials, and books. The owner of Matt Ryan Mobile DJ Entertainment, one of the premier event DJs in central Ohio, noticed my work and reached out about building the company’s site.",
      "That project led to a referral to AUDiO-PRO Mobile DJ Entertainment, and then to landing pages and sites for several other Columbus companies, which I maintained and updated for years.",
    ],
  },
  {
    slug: "statapile",
    company: "StataPile: AI Quality Assurance",
    range: "June 2018 – Aug. 2018",
    location: "Chicago, IL",
    logo: "/src/statapile_logo.png",
    url: "https://statapile.com/",
    summary: "An early look at applied AI, at a firm analyzing call center recordings.",
    positions: [
      {
        title: "AI Intern",
        dates: "June 2018 – Aug. 2018",
        bullets: [
          "Formulated automated spreadsheets to analyze the accuracy of custom AI models built using consumer data.",
          "Conducted and presented research on business-to-business (B2B) growth plans to senior executives.",
        ],
      },
    ],
    writeup: [
      "StataPile analyzes call center recordings with AI for quality assurance and process optimization. I built spreadsheets for a detailed analysis of how accurately the company’s models interpreted consumer data.",
      "I also revamped the backend of the company’s website for employees, and researched business-to-business growth strategies, presenting my findings to the executive team.",
    ],
  },
];

export type Project = {
  slug: string;
  title: string;
  made: string;
  preGpt?: boolean;
  portrait?: boolean;
  tags: string[];
  description: string;
  image: string;
  alt: string;
  // The project's page on this site, or an outside link. Missing when there is nothing left to open.
  href?: string;
  // Projects with their own page on this site.
  page?: boolean;
  icon?: string;
  links?: { label: string; href: string; language?: string }[];
  facts?: { label: string; value: string }[];
  // For search engines and assistants: what kind of software this is.
  app?: { os: string; category: string; free: boolean; priceUSD?: number; released: string };
  writeup?: string[];
};

// Newest first. preGpt: made before ChatGPT launched on Nov. 30, 2022.
export const projects: Project[] = [
  {
    slug: "runflat",
    title: "Runflat",
    made: "Dec. 2026",
    page: true,
    icon: "/play/icons/runflat.webp",
    tags: ["iOS", "watchOS", "JavaScript", "Open source"],
    description: "An iPhone and Apple Watch app for finding flatter runs and walks. I open sourced the routing engine so you can try it in your browser.",
    image: "/img/projects/runflat.png",
    alt: "Runflat on an iPhone showing a route from Church and Market to the Panhandle in San Francisco",
    href: "/projects/runflat",
    app: { os: "iOS", category: "HealthApplication", free: false, priceUSD: 0.99, released: "2026-12-30" },
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/runflat-low-hill-routes/id6852584254" },
      { label: "Plan a route", href: "https://willfeldman.github.io/runflat/" },
      { label: "Website", href: "https://runflat.willfeldman.com/" },
      { label: "Routing code", href: "https://github.com/willfeldman/runflat", language: "JavaScript" },
    ],
    facts: [
      { label: "App", value: "iPhone and Apple Watch" },
      { label: "US price", value: "$0.99 once" },
      { label: "Web planner", value: "Free, no account needed" },
      { label: "Routing engine", value: "JavaScript, no dependencies" },
    ],
    writeup: [
      "In San Francisco, the shortest way to get somewhere can take you straight up a hill. I wanted to know how far out of my way I’d have to go to skip it.",
      "Take the run from Union Square to Fisherman’s Wharf. Going through the Stockton Tunnel instead of up Powell Street saves about 95 feet of climbing. The detour adds just 0.04 miles.",
    ],
  },
  {
    slug: "dock-folders",
    title: "Dock Folders",
    made: "Dec. 2026",
    page: true,
    icon: "/play/icons/dock-folders.webp",
    tags: ["SwiftUI", "macOS", "Open source"],
    description: "iOS-style folders for the Mac Dock. A glass tile springs open to show a grid of apps, complete with jiggle mode.",
    image: "/img/projects/dock-folders.jpg",
    alt: "A folder called Everyday open on a Mac, showing nine apps in a glass 3 by 3 grid",
    href: "/projects/dock-folders",
    links: [{ label: "Get it on GitHub", href: "https://github.com/willfeldman/DockFolders" }],
    facts: [
      { label: "Platform", value: "macOS 27, Apple silicon" },
      { label: "Price", value: "Free and open source (MIT)" },
      { label: "Size", value: "About 2,100 lines of Swift" },
      { label: "Install", value: "One line in Terminal" },
    ],
    app: { os: "macOS 27 or later", category: "UtilitiesApplication", free: true, released: "2026-12-18" },
    writeup: [
      "The iPhone got folders in 2010. The Mac’s been waiting ever since. Dock Folders adds a glass tile to your Dock that opens into a grid of apps, just like a folder on iOS.",
      "Press and hold an app to get everything jiggling. Then drag apps to rearrange them or remove one from the folder. Click the folder’s name to change it. More than nine apps spill onto extra pages. You can do it all from the keyboard.",
      "There’s nothing to set up. The app has no menu bar icon or login item. It’s about 2,100 lines of Swift and 130 lines of Objective-C.",
    ],
  },
  {
    slug: "in-reserve",
    title: "In Reserve",
    made: "Dec. 2026",
    page: true,
    icon: "/play/icons/in-reserve.webp",
    tags: ["SwiftUI", "Metal", "iOS"],
    description: "An iPhone workout tracker that logs every lift, with 3D demos of 588 exercises you can rotate, pause and zoom in on.",
    image: "/img/projects/in-reserve.jpg",
    alt: "In Reserve: See every angle. A 3D figure does a dumbbell bench press on an iPhone, with the chest highlighted",
    href: "/projects/in-reserve",
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/in-reserve-workout-tracker/id6742689755" },
      { label: "Website", href: "https://inreserve.willfeldman.com" },
      { label: "3D viewer on GitHub", href: "https://github.com/willfeldman/in-reserve-3d" },
    ],
    facts: [
      { label: "Platform", value: "iPhone" },
      { label: "Price", value: "Free, with an optional Plus plan" },
      { label: "Exercises", value: "588, all in 3D and offline" },
      { label: "Account", value: "None needed" },
    ],
    app: { os: "iOS", category: "HealthApplication", free: true, released: "2026-12-15" },
    writeup: [
      "In Reserve shows you how an exercise went the last time you did it. Right where you log your next set, you can see how much weight you used that day and how many reps you had left.",
      "You can explore all 588 exercises in 3D, even offline. Pause a demo midway through a rep, then rotate it or zoom in for a closer look. Start with a blank workout or plan your week ahead. You can log weight, reps, timed holds and reps in reserve.",
      "Your full workout history and personal records are free. You don’t need an account. I also made the 3D viewer open source. It’s written in SwiftUI and Metal with no package dependencies.",
    ],
  },
  {
    slug: "atlas",
    title: "Atlas",
    made: "Nov. 2026",
    page: true,
    icon: "/play/icons/atlas.webp",
    tags: ["SwiftUI", "iOS"],
    description:
      "A playful geography app for iPhone and iPad that teaches flags, capitals, and where every country is on the map.",
    image: "/img/projects/atlas-social.jpg",
    alt: "Atlas website: Big world. Little habit. Trunk, a suitcase mascot, sits on a globe beside a Next stop: Japan card",
    href: "/projects/atlas",
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/atlas-learn-the-world/id6828123986" },
      { label: "Website", href: "https://atlas.willfeldman.com" },
    ],
    facts: [
      { label: "Platform", value: "iPhone and iPad" },
      { label: "Countries", value: "195" },
      { label: "Mascot", value: "Trunk, a suitcase" },
      { label: "Ads and accounts", value: "None" },
    ],
    app: { os: "iOS, iPadOS", category: "EducationalApplication", free: true, released: "2026-11-24" },
    writeup: [
      "Atlas teaches countries through three connected clues: the flag, the capital and the location on a world map. Each region is a unit on a world tour that ends with a passport stamp, and Trunk, a suitcase mascot, cheers along the way.",
      "Missed answers come back in spaced review, questions get harder with look-alike flags and nearby capitals, and every country and capital is read aloud with recorded voices. Progress syncs through iCloud, with a guest mode so someone else can practice on your phone.",
    ],
  },
  {
    slug: "needledrop",
    title: "Needledrop",
    made: "Nov. 2026",
    page: true,
    icon: "/play/icons/needledrop.webp",
    tags: ["SwiftUI", "iOS", "watchOS"],
    description: "A record player for Spotify, made for the folding iPhone Duo. Drop the needle on any song, or turn the record by hand.",
    image: "/img/projects/needledrop.jpg",
    alt: "Needledrop open on an iPhone Duo: the track list for Low Tide on the left page and a record on the turntable on the right",
    href: "/projects/needledrop",
    facts: [
      { label: "Made for", value: "iPhone Duo and Apple Watch" },
      { label: "Plays", value: "Your Spotify, with Premium" },
      { label: "Deck sounds", value: "Made in code, no audio files" },
      { label: "Status", value: "A personal build, not on the App Store" },
    ],
    writeup: [
      "Needledrop puts your Spotify albums in a crate and plays them on a turntable. Drag the tonearm onto the record and the song under the needle starts. Pull it off and the music pauses. One full turn of the record by hand moves 12 seconds.",
      "The thump of the needle, the crackle and the lift are all generated in code, and they mix with Spotify instead of stopping it.",
      "It keeps going outside the app, too. There are widgets, a Live Activity with the record in the Dynamic Island, and an Apple Watch app that shows it spinning.",
    ],
  },
  {
    slug: "supper",
    title: "Supper",
    made: "Sept. 2026",
    page: true,
    icon: "/play/icons/supper.webp",
    tags: ["SwiftUI", "iOS", "Artificial Intelligence"],
    description:
      "A cooking companion for iPhone that turns grocery receipts into a pantry, and what you already have into something good to cook.",
    image: "/img/projects/supper-social.jpg",
    alt: "Supper on iPhone suggesting lemon and spinach orzo, then asking whether you have parmesan",
    href: "/projects/supper",
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/supper-pantry-recipes/id6810555381" },
      { label: "Website", href: "https://meetsupper.com" },
    ],
    facts: [
      { label: "Platform", value: "iPhone" },
      { label: "Starts with", value: "Three recipes, no account" },
      { label: "Pantry", value: "Synced privately with iCloud" },
      { label: "AI", value: "Your choice, or off" },
    ],
    app: { os: "iOS", category: "LifestyleApplication", free: true, released: "2026-09-17" },
    writeup: [
      "Supper scans grocery receipts into a pantry, suggests recipes from what is already in the kitchen, and answers follow-up questions while you cook, with a Live Activity for the recipe in progress.",
      "I built Supper in SwiftUI, with private iCloud sync. Version 1.1 (December 2026) is free. You can leave AI off, run Apple Intelligence on a supported phone, or use an OpenAI model with your own API key. If Apple Intelligence is unavailable, Supper never switches to OpenAI on its own.",
    ],
  },
  {
    slug: "readu",
    title: "ReadU",
    made: "Oct. 2023",
    tags: ["Artificial Intelligence", "Hackathon", "Personal project"],
    description:
      "An AI reading comprehension tool for middle schoolers based on individual skills and interests.",
    image: "/img/projects/readu.jpg",
    alt: "ReadU practice review: a Main Idea question with the correct answer in green and the chosen wrong answer in red",
    href: "https://github.com/tedai-hackathon/groundbreakinglabs",
    writeup: [
      "ReadU was built for the TED AI For Good Hackathon to improve the reading comprehension of middle school students. A baseline reading measures each student's level, then ReadU writes passages that match both their skill and their interests.",
      "As students work, it adjusts the difficulty of the text and focuses questions on the skills that need practice. ReadU was a finalist in the hackathon.",
    ],
  },
  {
    slug: "classmate",
    title: "Classmate",
    made: "2023",
    portrait: true,
    page: true,
    tags: ["iOS", "Xcode", "Personal project"],
    icon: "/img/projects/classmate-icon.png",
    description: "Keep track of college classes and assignments on your iPhone without clutter or paywalls.",
    image: "/img/projects/classmate-phone-1.png",
    alt: "Classmate Home screen with the next class and upcoming assignments",
    href: "/projects/classmate",
    links: [{ label: "Watch the demo", href: "https://drive.google.com/file/d/1b05NkqELtTbR-YZE8eeH2Ap7Cl-CHLhb/view?usp=sharing" }],
    facts: [
      { label: "Platform", value: "iPhone" },
      { label: "Built with", value: "Xcode" },
      { label: "Type", value: "Personal project" },
    ],
    writeup: [
      "Over four years of college, I fine-tuned my own way of tracking classes and assignments. The apps I tried were either cluttered or charged for the parts I needed, so I built an app around my system.",
      "Open Classmate and you’ll see your next class and what’s due soon. Each assignment has a due date and a status. Classes are grouped by day so you can scan the week at a glance.",
      "I built the first prototype in a few weeks and kept refining it as I used it.",
    ],
  },
  {
    slug: "bike-traffic-visualizer",
    title: "Bike Traffic Visualizer",
    made: "Jan. 2023",
    tags: ["Python", "Jupyter", "Altair", "Class project"],
    description: "A website with interactive data visualizations of bike traffic in Boston.",
    image: "/img/projects/bike.jpg",
    alt: "Map of Boston bike lanes by type, with circles sized by average daily bike traffic at each intersection",
    href: "https://github.com/willfeldman/Bike-Traffic-Visulization",
  },
  {
    slug: "mentis",
    title: "Mentis",
    made: "Fall 2022",
    portrait: true,
    tags: ["Final Cut Pro", "Class project"],
    description: "A concept mental health check-in and therapy app.",
    image: "/img/projects/mentis.jpg",
    alt: "Mentis daily check-in: a How do you feel? mood picker, activity tags and Meditate, Journal and Therapy buttons",
    href: "https://drive.google.com/file/d/1Pd7SpvMnEzfzILYKXJCBWZpP_pPxt6VD/view",
  },
  {
    slug: "portfolio-website",
    title: "Portfolio Website",
    made: "July 2022",
    preGpt: true,
    tags: ["React", "Adobe XD", "Personal project"],
    description:
      "A portfolio website built in React containing experiences, accomplishments, and contact information.",
    image: "/img/projects/portfolio.jpg",
    alt: "Earlier portfolio homepage with a profile header and experience cards",
    href: "https://github.com/willfeldman/Portfolio",
  },
  {
    slug: "chrome-commands",
    title: "Chrome Commands",
    made: "Mar. 2022",
    preGpt: true,
    tags: ["React", "Personal project"],
    description: "A curated list of the best Chrome URL commands, built in React.",
    image: "/img/projects/chrome.jpg",
    alt: "Chrome Commands homepage: a grid of colored tiles linking to chrome:// pages",
    href: "https://github.com/willfeldman/Chrome-Commands",
  },
  {
    slug: "food-reviews",
    title: "Food Reviews",
    made: "Dec. 2021",
    preGpt: true,
    tags: ["PHP", "SQL", "Database", "Class project"],
    description:
      "A website meant for altering data from a database for a restaurant review app for college students.",
    image: "/img/projects/food.jpg",
    alt: "Edit Review form in the restaurant review database app, with a Delete review button",
    href: "https://github.com/willfeldman/FoodReviews",
  },
  {
    slug: "photo-filtering-application",
    title: "Photo Filtering Application",
    made: "June 2021",
    preGpt: true,
    tags: ["Java", "Class project"],
    description:
      "Photo filtering app with multiple layers and effects, including Sepia, Blur, Downscale, and Mosaic.",
    image: "/img/projects/photofilter.jpg",
    alt: "Java photo processor with a portrait loaded, layer controls and filter buttons",
    href: "https://drive.google.com/drive/folders/1Q0BESK_FBM1WfRHPC_vFe9fKuK7bXGbd?usp=sharing",
  },
  {
    slug: "grade-calculator",
    title: "Grade Calculator",
    made: "High school",
    preGpt: true,
    tags: ["JavaScript", "Personal project"],
    description: "Simple high school semester-based grade calculator made in JavaScript.",
    image: "/img/projects/grade.jpg",
    alt: "High School Grade Calculator with quarter and exam grade inputs and a semester grade result",
    href: "https://github.com/willfeldman/GradeCalculator",
  },
  {
    slug: "youtube-vlogs",
    title: "YouTube Vlogs",
    made: "2019–2022",
    preGpt: true,
    tags: ["Final Cut Pro"],
    description: "Fun, light-hearted original adventure videos edited on Final Cut Pro.",
    image: "/img/projects/vlogs.jpg",
    alt: "YouTube player showing Day in the Life of a Northeastern Student, Last Day of Classes",
    href: "https://www.youtube.com/channel/UCQOig6CGyGK7sli6MuEaf_g/videos",
  },
  {
    slug: "succulent-emojis",
    title: "Succulent Emojis",
    made: "2018",
    preGpt: true,
    portrait: true,
    tags: ["Xcode", "iOS", "Personal project"],
    description: "I drew succulent stickers by hand for iMessage. My first App Store app, now retired.",
    image: "/img/projects/succulent.jpg",
    alt: "iMessage chat using hand-drawn succulent stickers, with the sticker drawer open",
  },
];

// Tag color by kind: blue = language or framework, amber = kind of project, green = tool or platform.
const languageTags = ["React", "JavaScript", "Java", "PHP", "SQL", "Python", "SwiftUI", "Metal", "Markdown"];
const kindTags = ["Personal project", "Class project", "Hackathon", "Open source"];
export function tagClass(tag: string) {
  if (languageTags.includes(tag)) return "gr-badge--info";
  if (kindTags.includes(tag)) return "gr-badge--warning";
  return "gr-badge--success";
}

export const education = [
  {
    school: "Northeastern University",
    logo: "/src/northeastern_logo.jpg",
    degree: "BS in Computer Science and Business Administration",
    years: "Sept. 2020 – May 2024",
    honors: ["Summa Cum Laude", "Honors Program"],
  },
  {
    school: "Bexley High School",
    logo: "/src/bexley_high_school_logo.jpg",
    degree: "High School Diploma with Honors",
    years: "Aug. 2016 – May 2020",
    honors: ["Summa Cum Laude"],
  },
];

export const organizations = [
  {
    name: "Entrepreneurs Club",
    years: "Sept. 2020 – May 2024",
    logo: "/src/eclub_logo.png",
    summary: "Educating, inspiring, and empowering the world’s future entrepreneurs, innovators, and leaders.",
    roles: [
      { title: "Director of Technology", years: "May 2023 – May 2024" },
      { title: "Associate Director of Technology", years: "Dec. 2022 – May 2023" },
      { title: "Photographer", years: "May 2022 – Dec. 2022" },
    ],
  },
  {
    name: "Bexleo Student Yearbook",
    years: "Aug. 2017 – July 2020",
    logo: "/src/bexleo_logo.png",
    summary: "Bexley High School’s top-rated yearbook program.",
    roles: [
      { title: "Co-Executive Editor", years: "Aug. 2019 – July 2020" },
      { title: "Website Editor", years: "Aug. 2017 – May 2019" },
    ],
  },
  {
    name: "Key Club",
    years: "Aug. 2016 – May 2020",
    logo: "/src/key_club_logo.png",
    summary: "International, student-led organization that provides its members with opportunities to provide service.",
    roles: [
      { title: "President", years: "Aug. 2018 – May 2020" },
      { title: "Vice President", years: "Aug. 2017 – May 2018" },
    ],
  },
  {
    name: "CISV Columbus",
    years: "Jan. 2016 – June 2020",
    logo: "/src/cisv_logo.png",
    summary: "Educates and inspires action for a more just and peaceful world.",
    roles: [
      { title: "Social Media Marketing", years: "Aug. 2018 – May 2020" },
      { title: "Vice President", years: "Aug. 2017 – May 2018" },
    ],
  },
  {
    name: "Student Council",
    years: "Aug. 2017 – May 2020",
    logo: "/src/student_council_logo.jpeg",
    summary: "Elected to represent students to school administration.",
    roles: [{ title: "Junior Class Vice President", years: "Aug. 2018 – May 2019" }],
  },
];

export const awards = [
  {
    name: "National AP Scholar",
    issuer: "College Board",
    date: "July 2020",
    detail: "Average score of at least 4 on all AP Exams taken, with 4 or higher on eight or more",
  },
  {
    name: "AP Scholar with Distinction",
    issuer: "College Board",
    date: "July 2019, July 2020",
    detail: "Average score of at least 3.5 on all AP Exams taken, with 3 or higher on five or more",
  },
  {
    name: "Faculty Award",
    issuer: "Bexley High School",
    date: "May 2020",
    detail: "Given annually by the school staff to the two most well-rounded students in the graduating class",
  },
  {
    name: "Sara Pfaff Photojournalism Cup",
    issuer: "Bexley High School",
    date: "May 2020",
    detail: "Presented to the senior executive editors in charge of the Bexleo yearbook publication",
  },
];

// Will's photos, numbered 1–142 in public/src/ig.
export const photoCount = 142;
export const photo = (n: number) => `/src/ig/${n}.webp`;
export const featuredPhotos = [142, 138, 134, 130, 126, 122, 120, 116, 110, 104, 100, 96, 90, 84, 80, 76];
