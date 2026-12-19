import githubMilestones from "./github-milestones.json" with { type: "json" };

const curated = [
  {
    date: "2026-12-19",
    project: "almost-logical",
    title: "Interactive demos for four teams",
    summary:
      "I built demos for finance, sales, operations and support in English and Serbian. Teams can walk through an invoice check or a sales follow-up, then estimate how many hours they could save after human review.",
  },
  {
    date: "2026-12-17",
    project: "pravo",
    title: "An AI news desk for 35 sources",
    summary:
      "A single vote can generate dozens of headlines. I built a news desk that groups coverage of the same event, selects sentences from the original reports and links back to each source. Readers can compare accounts without opening every article.",
    action: ["Read the case study", "#automation"],
  },
  {
    date: "2026-12-09",
    project: "pravo",
    title: "A 3D tour of Serbia’s National Assembly",
    summary:
      "I built an interactive chamber where visitors can find a representative’s seat, take part in polls and chat with other visitors. The 3D model loads separately so it never slows down someone reading a law.",
    action: ["Explore the chamber", "https://3d.pravonadlanu.com/skupstina"],
  },
  {
    date: "2026-12-02",
    project: "relay",
    title: "Offline chat with sales records",
    summary:
      "I added a local Qwen assistant to the sales workspace. After a one-time download, salespeople can ask questions about their records offline. Client data stays on the device during inference.",
  },
  {
    date: "2026-11-25",
    project: "pravo",
    title: "A legal glossary and court directory",
    summary:
      "I added two searchable references for people navigating Serbian law. Readers can look up an unfamiliar legal term or find a court without having to know which law mentions it.",
  },
  {
    date: "2026-11-21",
    project: "publishing",
    title: "Faster access to published articles",
    summary:
      "I moved the work of assembling popular pages into the publishing process. Readers get a ready-made page, and the database handles fewer repeat requests.",
  },
  {
    date: "2026-11-13",
    project: "fuji",
    title: "Film recipe previews for Fujifilm RAW files",
    summary:
      "I built a Windows app in Rust so photographers can try different film recipes on an X-T5 photo. It decodes the file once, previews each look locally and exports the chosen version at full resolution.",
    action: ["Windows releases", "https://github.com/stefanradovanovic/fuji-recipe-studio/releases"],
  },
  {
    date: "2026-11-05",
    project: "pravo",
    title: "Daily updates from two legal registers",
    summary:
      "I automated the daily import of Serbian laws from two official registers. Each document keeps its source and version. The site checks incoming text before publishing, and readers can search for a specific article in Cyrillic or Latin script.",
  },
  {
    date: "2026-11-01",
    project: "vector",
    title: "A repeatable audit for AI search",
    summary:
      "Our team turned a review of 20 priority pages into a checklist others can reuse. It pairs technical checks with evidence of how AI answers describe a brand and which pages they cite.",
  },
  {
    date: "2026-10-03",
    project: "visibility",
    title: "Tracking discovery beyond brand searches",
    summary:
      "I separated questions that mention a brand from open-ended requests for recommendations. Teams can now see where an AI assistant brings up their product on its own.",
  },
];

export function noteId(note) {
  return "note-" + note.date + "-" + note.project;
}

// An editorial replacement keeps the original permalink and takes precedence.
export function mergeNotes(editorial, automatic) {
  const edited = new Set(editorial.map(noteId));
  return [...editorial, ...automatic.filter((item) => !edited.has(noteId(item)))]
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const notes = mergeNotes(curated, githubMilestones);
