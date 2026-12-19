import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./App.jsx";
import { Guide, guides } from "./Guide.jsx";
import { Archive } from "./Archive.jsx";
import { Lab } from "./Lab.jsx";
import { github, studio, labPath } from "./content.js";
import portrait from "./assets/stefan.webp";

export const origin = "https://stefanradovanovic.com";
const name = "Stefan Radovanović";
const home = {
  path: "/",
  title: "Stefan Radovanović | Forward Deployed Engineer & AI Engineer",
  description: "I’m Stefan Radovanović, a forward-deployed engineer and AI engineer in Belgrade. Explore my work on Pravo na dlanu, local AI and workflow automation.",
};
const lab = {
  path: labPath,
  title: "Interactive Lab | Stefan Radovanović",
  description: "Try Stefan Radovanović’s interactive experiments with generative line drawings, halftone printing and Serbian search across Cyrillic and Latin scripts.",
};
export const pages = [home, ...guides, lab];

function structuredData(page) {
  const url = origin + page.path;
  const person = {
    "@type": "Person",
    "@id": origin + "/#stefan",
    name,
    alternateName: ["Stefan Radovanovic", "Стефан Радовановић"],
    url: origin + "/",
    image: origin + portrait,
    sameAs: [github],
    jobTitle: ["Forward Deployed Engineer", "AI Engineer"],
    worksFor: { "@type": "Organization", name: "Almost Logical", url: studio },
    knowsAbout: ["AI automation", "Forward-deployed engineering", "Local language models", "Search"],
  };
  const site = {
    "@type": "WebSite", "@id": origin + "/#site", url: origin + "/", name,
    alternateName: "Stefan Radovanovic", publisher: { "@id": person["@id"] },
  };
  const document = {
    "@type": page === home ? "ProfilePage" : "WebPage",
    "@id": url + "#page", url, name: page.title, description: page.description,
    inLanguage: "en", isPartOf: { "@id": site["@id"] },
    author: { "@id": person["@id"] },
    mainEntity: { "@id": person["@id"] },
  };
  if (page === lab) {
    document.mainEntity = { "@type": "CreativeWork", name: "Interactive Lab", creator: { "@id": person["@id"] } };
  } else if (page !== home) {
    document.mainEntity = {
      "@type": "Service", name: page.service, url, provider: { "@id": person["@id"] },
      description: page.description,
    };
    document.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name, item: origin + "/" },
        { "@type": "ListItem", position: 2, name: page.service, item: url },
      ],
    };
  }
  return { "@context": "https://schema.org", "@graph": [person, site, document] };
}

function Metadata({ page }) {
  const url = origin + page.path;
  const card = origin + "/stefan-radovanovic.jpg";
  const alt = "Stefan Radovanović, forward-deployed engineer and AI engineer, in a blue halftone portrait";
  const data = JSON.stringify(structuredData(page)).replaceAll("<", "\\u003c");
  return (
    <>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <meta name="author" content={name} />
      {page === home && <meta name="google-site-verification" content="nveX_RB4Q1WTgv44CMCU_NI89letLo5I0jie7PeCCD4" />}
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <link rel="canonical" href={url} />
      <meta property="og:type" content={page === home ? "profile" : "website"} />
      <meta property="og:site_name" content={name} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:image" content={card} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={page.title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={card} />
      <meta name="twitter:image:alt" content={alt} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />
    </>
  );
}

export function renderPage(template, path) {
  const page = pages.find((item) => item.path === path || item.path === path + "/") ?? home;
  const head = renderToStaticMarkup(<Metadata page={page} />);
  const Page = page === home ? App : page === lab ? Lab : Guide;
  const body = renderToString(<Archive Page={Page} page={page} />);
  return template.replace("<!-- page-head -->", () => head).replace("<!-- page-body -->", () => body);
}
