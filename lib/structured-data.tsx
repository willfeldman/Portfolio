import { faq } from "@/content/faq";
import { awards, education, experiences, photo, featuredPhotos, projects, site, type Experience, type Project } from "@/content/site";
import { pageInfo, privacyUpdated } from "./pages";

// Structured data for every page, as one graph: nodes point at each other by @id. The layout
// prints the site-wide nodes (Will, the website, Settle) and each page adds its own.

const abs = (href: string) => (href.startsWith("/") ? `${site.url}${href === "/" ? "" : href}` : href);
const id = (path: string, name: string) => `${site.url}${path}#${name}`;
const ref = (id: string) => ({ "@id": id });
const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

const will = { "@type": "Person", ...ref(id("/", "will")), name: site.name, url: site.url };
const website = ref(id("/", "website"));
const settle = experiences[0];
const mit = "https://opensource.org/license/mit";

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// "Sept. 2020" → 2020-09 and "Fall 2022" → 2022. Anything without one clear year has no date.
function isoDate(text: string) {
  const [, word, year] = text.match(/^(?:([A-Za-z]+)\.? )?(\d{4})$/) ?? [];
  const month = months.indexOf((word ?? "").slice(0, 3).toLowerCase()) + 1;
  return month ? `${year}-${String(month).padStart(2, "0")}` : year;
}

const span = (range: string) => {
  const [startDate, endDate] = range.split(" – ").map(isoDate);
  return { startDate, endDate };
};

const organizationId = (e: Experience) => id(`/work/${e.slug}`, "organization");

// "Freelance" is a kind of work, not a company.
function organization(e: Experience) {
  if (e.slug === "freelance") return null;
  const founded = e.positions.some((p) => /founder/i.test(p.title));
  return {
    "@type": "Organization",
    "@id": organizationId(e),
    name: e.company.split(":")[0],
    url: e.url,
    logo: abs(e.logo),
    sameAs: e.linkedin,
    ...(founded ? { founder: will } : { alumni: will }),
  };
}

function person() {
  const [givenName, familyName] = site.name.split(" ");
  const [addressLocality, addressRegion] = site.location.split(", ");
  return {
    ...will,
    givenName,
    familyName,
    description: site.description,
    image: { "@type": "ImageObject", "@id": id("/", "portrait"), url: abs(site.portrait), contentUrl: abs(site.portrait), caption: `Portrait of ${site.name}` },
    email: `mailto:${site.email}`,
    jobTitle: settle.positions[0].title,
    worksFor: ref(organizationId(settle)),
    // Schema.org puts a past job's dates on a Role around the Occupation. A role with no end is current.
    hasOccupation: experiences.flatMap((e) =>
      e.positions.map((p) => ({
        "@type": "Role",
        roleName: e.slug === "freelance" ? p.title : `${p.title}, ${e.company.split(":")[0]}`,
        ...span(p.dates),
        hasOccupation: { "@type": "Occupation", name: p.title, occupationLocation: { "@type": "City", name: p.location ?? e.location } },
      })),
    ),
    alumniOf: education.map((e) => ({ "@type": /high school/i.test(e.school) ? "HighSchool" : "CollegeOrUniversity", name: e.school })),
    award: awards.map((a) => `${a.name}, ${a.issuer}`),
    knowsAbout: ["Product management", "Product strategy", "Product design", "Public sector sales", "Requests for proposals (RFPs)", "eCommerce", "iOS app development", "SwiftUI", "Photography"],
    address: { "@type": "PostalAddress", addressLocality, addressRegion, addressCountry: "US" },
    sameAs: [site.linkedin, site.github, site.appStore],
  };
}

// Site-wide nodes, printed by the layout on every page.
export function personLd() {
  return graph(
    person(),
    { "@type": "WebSite", ...website, url: site.url, name: site.name, description: site.description, inLanguage: "en-US", publisher: will, author: will },
    { ...organization(settle), description: settle.summary },
  );
}

const sections: Record<string, string> = { work: "Work", projects: "Projects" };

function page(path: string, type = "WebPage", extra: object = {}) {
  const { title, description, image } = pageInfo(path);
  const [section, slug] = path.split("/").slice(1);
  const name = slug ? (experiences.find((e) => e.slug === slug)?.company ?? projects.find((p) => p.slug === slug)!.title) : title;
  const trail = [
    { name: "Home", item: site.url },
    ...(slug ? [{ name: sections[section], item: abs(`/${section}`) }] : []),
    { name, item: abs(path) },
  ];
  const isHome = path === "/";
  return [
    {
      "@type": type,
      "@id": id(path, "webpage"),
      url: abs(path),
      name: title,
      description,
      inLanguage: "en-US",
      isPartOf: website,
      author: will,
      primaryImageOfPage: { "@type": "ImageObject", url: abs(image.url) },
      ...(!isHome && { breadcrumb: ref(id(path, "breadcrumbs")) }),
      ...extra,
    },
    ...(isHome
      ? []
      : [
          {
            "@type": "BreadcrumbList",
            "@id": id(path, "breadcrumbs"),
            itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })),
          },
        ]),
  ];
}

const projectId = (p: Project) => id(p.page ? `/projects/${p.slug}` : "/projects", p.page ? "project" : p.slug);

function projectNode(p: Project) {
  const elsewhere = (p.links ?? []).map((l) => l.href).filter((h) => !/github\.com|drive\.google\.com/.test(h));
  const common = {
    "@id": projectId(p),
    name: p.title,
    description: p.description,
    url: p.page ? abs(`/projects/${p.slug}`) : p.href,
    image: abs(p.image),
    keywords: p.tags.join(", "),
    dateCreated: isoDate(p.made),
    author: will,
    ...(elsewhere.length > 0 && { sameAs: elsewhere }),
    license: p.facts?.some((f) => f.value.includes("MIT")) ? mit : undefined,
  };
  if (p.app) {
    const store = p.links!.find((l) => l.label === "App Store") ?? p.links![0];
    return {
      "@type": p.app.os === "iOS" ? "MobileApplication" : "SoftwareApplication",
      ...common,
      operatingSystem: p.app.os,
      applicationCategory: p.app.category,
      datePublished: p.app.released,
      installUrl: store.href,
      isAccessibleForFree: p.app.free,
      offers: { "@type": "Offer", price: p.app.free ? 0 : p.app.priceUSD, priceCurrency: "USD", url: store.href },
    };
  }
  if (p.href?.includes("github.com")) return { "@type": "SoftwareSourceCode", ...common, codeRepository: p.href };
  return { "@type": "CreativeWork", ...common, creativeWorkStatus: p.facts?.find((f) => f.label === "Status")?.value };
}

// The public code behind an app, when its links include a GitHub repository.
function sourceCode(p: Project) {
  return (p.links ?? [])
    .filter((l) => l.href.includes("github.com"))
    .map((l) => ({
      "@type": "SoftwareSourceCode",
      "@id": id(`/projects/${p.slug}`, "source"),
      name: l.href.split("/").pop(),
      codeRepository: l.href,
      programmingLanguage: l.language ?? "Swift",
      license: projectNode(p).license,
      author: will,
      targetProduct: ref(projectId(p)),
    }));
}

export function projectsLd() {
  const list = id("/projects", "list");
  return graph(...page("/projects", "CollectionPage", { mainEntity: ref(list) }), {
    "@type": "ItemList",
    "@id": list,
    name: `Projects by ${site.name}`,
    numberOfItems: projects.length,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: projectNode(p) })),
  });
}

function homeLd() {
  return graph(...page("/", "ProfilePage", { mainEntity: will }));
}

function workLd(slug?: string) {
  if (!slug) return graph(...page("/work", "CollectionPage", { about: will }));
  const e = experiences.find((x) => x.slug === slug)!;
  const org = organization(e);
  return graph(
    ...page(`/work/${slug}`, "WebPage", {
      about: org ? [will, ref(org["@id"])] : will,
      hasPart: e.documents?.map((d) => ({ "@type": "DigitalDocument", name: d.title, url: abs(d.href), encodingFormat: "application/pdf", author: will })),
    }),
    ...(org ? [org] : []),
  );
}

function projectLd(slug: string) {
  const p = projects.find((x) => x.slug === slug)!;
  return graph(...page(`/projects/${slug}`, "WebPage", { mainEntity: ref(projectId(p)) }), projectNode(p), ...sourceCode(p));
}

function aboutLd() {
  return graph(...page("/about", "AboutPage", { mainEntity: will, hasPart: ref(id("/about", "faq")) }), {
    "@type": "FAQPage",
    "@id": id("/about", "faq"),
    name: `Questions about ${site.name}`,
    isPartOf: ref(id("/about", "webpage")),
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  });
}

function photosLd() {
  const images = featuredPhotos.map((n) => ({ "@type": "ImageObject", contentUrl: abs(photo(n)), creator: will, creditText: site.name }));
  return graph(...page("/photos", "ImageGallery", { about: will, image: images }));
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be raw JSON; escape "<" so content can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const HomeLd = () => <JsonLd data={homeLd()} />;
export const WorkIndexLd = () => <JsonLd data={workLd()} />;
export const WorkLd = ({ slug }: { slug: string }) => <JsonLd data={workLd(slug)} />;
export const ProjectLd = ({ slug }: { slug: string }) => <JsonLd data={projectLd(slug)} />;
export const AboutLd = () => <JsonLd data={aboutLd()} />;
export const PhotosLd = () => <JsonLd data={photosLd()} />;
export const ContactLd = () => <JsonLd data={graph(...page("/contact", "ContactPage", { about: will }))} />;
export const PrivacyLd = () => <JsonLd data={graph(...page("/privacy", "WebPage", { dateModified: privacyUpdated }))} />;
