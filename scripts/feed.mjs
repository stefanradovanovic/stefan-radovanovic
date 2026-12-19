import { projects } from "../src/content.js";
import { notes, noteId } from "../src/notes.js";

const xml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const site = "https://stefanradovanovic.com/";

export function rss(entries = notes) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    "<title>Stefan Radovanović · Changelog</title>",
    "<link>" + site + "#changelog</link>",
    "<description>Selected project features and releases.</description>",
    ...entries.map((note) => {
      const project = projects.find((item) => item.id === note.project);
      return [
        "<item>",
        '<guid isPermaLink="false">stefanradovanovic/' + xml(note.date + "-" + note.project) + "</guid>",
        "<title>" + xml(project.name + " — " + note.title) + "</title>",
        "<description>" + xml(note.summary) + "</description>",
        "<pubDate>" + new Date(note.date + "T00:00:00Z").toUTCString() + "</pubDate>",
        "<link>" + site + "#" + xml(noteId(note)) + "</link>",
        "</item>",
      ].join("");
    }),
    "</channel></rss>",
  ].join("\n");
}

export function feedPlugin() {
  return {
    name: "portfolio-rss",
    apply: (_, env) => !env.isSsrBuild,
    configureServer(server) {
      server.middlewares.use("/changelog.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(notes));
      });
      server.middlewares.use("/changelog.xml", (_req, res, next) => {
        try {
          const body = rss();
          res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
          res.end(body);
        } catch (error) {
          next(error);
        }
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "changelog.json", source: JSON.stringify(notes) });
      this.emitFile({ type: "asset", fileName: "changelog.xml", source: rss() });
    },
  };
}
