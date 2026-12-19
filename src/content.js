export const origin = "https://stefanradovanovic.com";
export const github = "https://github.com/stefanradovanovic";
export const pnd = "https://pravonadlanu.com";
export const studio = "https://almostlogical.rs";
export const email = "stefanradovanovic.ff@gmail.com";
export const forwardPath = "/forward-deployed-engineer/";
export const aiPath = "/ai-engineer/";
export const themes = ["light", "dark", "green"];
export const contact = (topic) => "mailto:" + email + "?subject=" + encodeURIComponent(topic);
const code = github + "/pravo-na-dlanu";
const source = code + "/blob/master/";
const fuji = github + "/fuji-recipe-studio";

export const navigation = [
  ["P", "Projects", "#projects"],
  ["C", "Consulting", "#consulting"],
  ["A", "AI automation", "#automation"],
  ["L", "Changelog", "#changelog"],
  ["G", "GitHub", github],
  ["W", "Work with me", "#contact"],
];

export const projects = [
  {
    id: "pravo",
    name: "Pravo na dlanu",
    type: "Platform",
    summary:
      "A guide to Serbian law and public life. I built the document import, search, lessons and a news desk that groups coverage of the same event. Each reader can go back to the source.",
    stack: ["Next.js", "TypeScript", "Pagefind", "Workers AI", "GitHub Actions"],
    topics: ["AI", "Automation", "Search", "Web"],
    links: [
      ["Read the case study", "#automation"],
      ["Visit site", pnd],
      ["Source code", code],
    ],
  },
  {
    id: "almost-logical",
    name: "Almost Logical",
    type: "Studio",
    summary:
      "Almost Logical is my AI automation consultancy. I built interactive demos in English and Serbian so teams can walk through an invoice check, a sales follow-up or a support request. A calculator estimates monthly hours saved after human review, with the figures kept in the browser.",
    stack: ["Next.js", "React", "TypeScript", "Playwright"],
    topics: ["AI", "Automation", "Sales", "Web"],
    links: [
      ["Visit Almost Logical", studio],
      ["Request an assessment", studio + "/contact"],
    ],
  },
  {
    id: "relay",
    name: "Relay CRM",
    type: "Desktop",
    summary:
      "A sales team can ask questions about the clients in its workspace, even offline. I wired the assistant to a local Qwen model so the desktop app can answer on the device. A Node.js service keeps the shared records in PostgreSQL.",
    stack: ["Tauri", "Rust", "React", "Qwen", "Node.js", "Neon"],
    topics: ["AI", "Automation", "Local AI", "Sales"],
    links: [["Discuss a private AI assistant", contact("Local AI for my team")]],
  },
  {
    id: "assembly",
    name: "Serbian National Assembly in 3D",
    type: "Platform",
    summary:
      "I built an interactive model of the Assembly for Pravo na dlanu. Visitors can explore the chamber, find representatives, vote in polls and chat. The 3D experience ships separately so reading a law doesn’t require loading a scene.",
    stack: ["Three.js", "Next.js", "TypeScript", "Cloudflare"],
    topics: ["3D", "Web"],
    links: [
      ["Explore the chamber", "https://3d.pravonadlanu.com/skupstina"],
      ["View code", code + "/tree/master/apps/3d"],
    ],
  },
  {
    id: "fuji",
    name: "Fuji Recipe Studio",
    type: "Desktop",
    summary:
      "A Windows app for trying film recipes on X-T5 RAW photos. I cache the decoded image and process smaller previews on background threads. Photographers can compare a look, adjust it and export the full-resolution image without uploading a photo.",
    stack: ["Rust", "egui", "wgpu", "Rayon", "rawler"],
    topics: ["Imaging", "Performance"],
    links: [
      ["Source code", fuji],
      ["Windows releases", fuji + "/releases"],
    ],
  },
  {
    id: "visibility",
    name: "AI search visibility dashboard",
    type: "Platform",
    summary:
      "I built a dashboard for tracking how brands appear in AI answers. Teams can inspect the evidence behind a result. A separate demo workspace lets them explore the product without paying for live model calls.",
    stack: ["Next.js", "Payload CMS", "Neon", "Gemini"],
    topics: ["AI", "Search", "Web"],
  },
  {
    id: "vector",
    name: "VECTOR framework",
    type: "Research",
    summary:
      "I helped build VECTOR, a framework for auditing AI search visibility. It covers how a brand is identified, how topics fit together, whether pages are accessible to crawlers, what other sites say and which sources answer engines retrieve.",
    stack: ["GEO", "Technical SEO", "Retrieval"],
    topics: ["AI", "Search"],
  },
  {
    id: "publishing",
    name: "Editorial publishing platform",
    type: "Platform",
    summary:
      "I connected a content editor, image storage and a public site. The build exports published content and pre-renders frequently visited detail pages to avoid repeated database reads.",
    stack: ["Next.js", "Payload CMS", "PostgreSQL", "Cloudinary"],
    topics: ["Automation", "CMS", "Performance"],
  },
  {
    id: "admin",
    name: "Chat administration dashboard",
    type: "Platform",
    summary:
      "A workspace for managing accounts and reviewing chat activity. I combined a live data layer with tables, charts and a map so operators can explore activity in one interface.",
    stack: ["Convex", "Next.js", "MapLibre", "Recharts"],
    topics: ["Data", "Web"],
  },
  {
    id: "tracker",
    name: "Reddit tracker",
    type: "Platform",
    summary:
      "I built a web app for tracking Reddit discussions, with a relational store for the records and a typed schema for database changes.",
    stack: ["Next.js", "Drizzle", "Neon", "Zod"],
    topics: ["Data", "Web"],
  },
  {
    id: "catalogs",
    name: "Travel and rental catalogs",
    type: "Studio",
    summary:
      "I built content-managed websites for travel packages and rental properties. Editors can change listings in Payload and publish them through a Next.js frontend.",
    stack: ["Next.js", "Payload CMS", "TypeScript"],
    topics: ["CMS", "Web"],
  },
  {
    id: "education",
    name: "Driving school website",
    type: "Studio",
    summary:
      "I built a site that walks students through getting a driving licence, with scripts to sync Cloudinary media and import the steps into the CMS.",
    stack: ["Next.js", "Payload CMS", "Cloudinary"],
    topics: ["Automation", "CMS", "Web"],
  },
  {
    id: "websites",
    name: "Small business websites and storefronts",
    type: "Studio",
    summary:
      "I designed reusable sites for independent studios, salons, a clinic and a fitness instructor. I also built a demo storefront to explore product browsing and checkout.",
    stack: ["Web design", "E-commerce", "Prototyping"],
    topics: ["Web", "Sales"],
  },
];

export const services = [
  {
    name: "Workflow assessment",
    lead: "Show me a recent job.",
    body: " I’ll trace each handoff with your team and work out where automation would save time.",
    questions: [
      "Which task takes the most time?",
      "What does a missed handoff cost?",
      "Where should we start?",
    ],
    action: "Request an assessment",
    url: studio + "/contact",
  },
  {
    name: "AI automation",
    lead: "Turn an email into a draft quote.",
    body: " I connect your inbox, price list and CRM so a salesperson can check the details and send it.",
    questions: [
      "Can AI read our order requests?",
      "Which quotes need a follow-up?",
      "What if a price is missing?",
    ],
    action: "Discuss a workflow",
    url: contact("AI workflow automation"),
  },
  {
    name: "Forward-deployed engineering",
    guide: ["How I run an automation pilot", forwardPath],
    lead: "I build alongside your team.",
    body: " We test a pilot on real examples, review mistakes together and roll it out inside the tools you use.",
    questions: [
      "Can this run inside our CRM?",
      "Which steps still need approval?",
      "How will we know it works?",
    ],
    action: "Plan a pilot",
    url: contact("Planning an automation pilot"),
  },
  {
    name: "AI systems review",
    guide: ["How I check AI outputs", aiPath],
    lead: "Bring a model that gets things wrong.",
    body: " I trace what it saw, test where it fails and add checks before its output reaches a customer.",
    questions: [
      "Where did that answer come from?",
      "Can we run this locally?",
      "How do we limit model costs?",
    ],
    action: "Request a review",
    url: contact("Reviewing an AI system"),
  },
];

export const chapters = [
  {
    title: "Keeping 847 documents in sync",
    body: "I built Pravo na dlanu to help people find and understand Serbian law. A daily GitHub Action pulls two official PIS registers. The 18 December 2026 snapshot contains 847 full-text documents. Each is stored as one Markdown file with its source, version and checksum. The job audits and builds the site before saving changes.",
    action: ["Explore the site", pnd],
    links: [
      ["Daily refresh", source + ".github/workflows/refresh-laws.yml"],
      ["Document registry", source + "content/registry.json"],
      ["Source checks", source + "scripts/audit-laws.ts"],
    ],
  },
  {
    title: "One search across two scripts",
    body: "The same query can arrive as “скупштина”, “skupština” or “skupstina”. I normalize those variants for Pagefind and keep the original wording in the reader. A result opens the matching article. If a source changes, the site holds linked lessons for editorial review.",
    action: ["Browse lessons", pnd + "/ucenje"],
    links: [
      ["Index builder", source + "scripts/index-search.ts"],
      ["Search normalization", source + "src/lib/search.ts"],
      ["Source policy", source + "docs/sources.md"],
    ],
  },
  {
    title: "Grouping reports by event",
    body: "Several outlets can describe the same vote in different words. On Cloudflare Workers AI, Llama 3.3 compares the people, action, timing and outcome. I require a confidence score of at least 95 out of 100 before accepting an AI match. Readers can follow the original reports from one story.",
    action: ["See the news desk", pnd + "/vesti"],
    links: [
      ["Feed definitions", source + "scripts/news-sources.ts"],
      ["Model instructions", source + "scripts/news-worker.mjs"],
      ["Event matching", source + "scripts/news-events.ts"],
    ],
  },
  {
    title: "Summaries built from source sentences",
    body: "I give IBM Granite a numbered list of sentences and ask for two to five numbers. TypeScript checks the selection for repeats, length and relevance, then reconstructs the excerpt in source order. If a selection fails, the pipeline can fall back to an existing excerpt. The legal text stays untouched.",
    action: ["Inspect the checks", source + "scripts/news-summaries.ts"],
    links: [
      ["Sentence selection", source + "scripts/news-summaries.ts"],
      ["Editorial checks", source + "scripts/news-editor.ts"],
      ["Publication logic", source + "scripts/news-publisher.ts"],
    ],
  },
  {
    title: "Running the desk on a budget",
    body: "Before a model call, a Cloudflare Durable Object reserves part of the day’s allowance. I keep a separate reserve for urgent reports. A scheduled Worker coordinates the hourly edition with GitHub Actions and notifies open news tabs when the edition is ready.",
    action: ["View the repository", code],
    links: [
      ["Usage limits", source + "scripts/news-budget.mjs"],
      ["Hourly edition", source + ".github/workflows/hourly-news.yml"],
      ["Live notifications", source + "scripts/news-notifications.mjs"],
    ],
  },
];
